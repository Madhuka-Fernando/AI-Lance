const express = require("express");
const { getPool, sql } = require("../config/db");

const router = express.Router();

router.get("/", async (_req, res, next) => {
  try {
    const pool = await getPool();

    const [freelancersRes, skillsRes, servicesRes] = await Promise.all([
      pool.request().query(`
        SELECT
          u.UserID, u.FullName, u.Email, u.Phone, u.AccountStatus, u.CreatedAt,
          f.Bio, f.HourlyRate, f.ExperienceYears, f.PortfolioURL, f.AvailabilityStatus
        FROM dbo.Freelancer AS f
        INNER JOIN dbo.Users AS u ON f.UserID = u.UserID
        ORDER BY f.UserID ASC;
      `),
      pool.request().query(`
        SELECT
          fs.FreelancerID, fs.SkillID, fs.ProficiencyLevel,
          s.SkillName, s.DomainCategory, s.Description
        FROM dbo.Freelancer_Skill AS fs
        INNER JOIN dbo.AI_Skill AS s ON fs.SkillID = s.SkillID
        ORDER BY fs.FreelancerID ASC, s.SkillName ASC;
      `),
      pool.request().query(`
        SELECT
          fs.FreelancerID, fs.ServiceID, fs.ServiceRate,
          sv.ServiceName, sv.ServiceCategory, sv.Description
        FROM dbo.Freelancer_Service AS fs
        INNER JOIN dbo.AI_Service AS sv ON fs.ServiceID = sv.ServiceID
        ORDER BY fs.FreelancerID ASC, sv.ServiceName ASC;
      `),
    ]);

    const skillsByFreelancer = new Map();
    for (const row of skillsRes.recordset) {
      const list = skillsByFreelancer.get(row.FreelancerID) || [];
      list.push(row);
      skillsByFreelancer.set(row.FreelancerID, list);
    }

    const servicesByFreelancer = new Map();
    for (const row of servicesRes.recordset) {
      const list = servicesByFreelancer.get(row.FreelancerID) || [];
      list.push(row);
      servicesByFreelancer.set(row.FreelancerID, list);
    }

    const freelancers = freelancersRes.recordset.map((f) => ({
      ...f,
      skills: skillsByFreelancer.get(f.UserID) || [],
      services: servicesByFreelancer.get(f.UserID) || [],
    }));

    return res.json(freelancers);
  } catch (err) {
    return next(err);
  }
});

router.put("/:id", async (req, res, next) => {
  const freelancerId = Number(req.params.id);
  if (!Number.isInteger(freelancerId) || freelancerId <= 0) {
    return res.status(400).json({ error: "Invalid freelancer ID." });
  }

  const { Bio, HourlyRate, ExperienceYears, PortfolioURL, AvailabilityStatus } = req.body;
  const parsedRate = Number(HourlyRate);
  const parsedYears = Number(ExperienceYears);

  if (Number.isNaN(parsedRate) || parsedRate < 0) {
    return res.status(400).json({ error: "HourlyRate must be a non-negative number." });
  }
  if (Number.isNaN(parsedYears) || parsedYears < 0) {
    return res.status(400).json({ error: "ExperienceYears must be a non-negative integer." });
  }

  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input("UserID", sql.Int, freelancerId)
      .input("Bio", sql.NVarChar(1000), Bio ?? null)
      .input("HourlyRate", sql.Decimal(10, 2), parsedRate)
      .input("ExperienceYears", sql.Int, parsedYears)
      .input("PortfolioURL", sql.NVarChar(255), PortfolioURL ?? null)
      .input("AvailabilityStatus", sql.NVarChar(20), AvailabilityStatus || "Available")
      .query(`
        UPDATE dbo.Freelancer
        SET Bio = @Bio,
            HourlyRate = @HourlyRate,
            ExperienceYears = @ExperienceYears,
            PortfolioURL = @PortfolioURL,
            AvailabilityStatus = @AvailabilityStatus
        OUTPUT INSERTED.*
        WHERE UserID = @UserID;
      `);

    if (result.recordset.length === 0) {
      return res.status(404).json({ error: "Freelancer not found." });
    }

    return res.json(result.recordset[0]);
  } catch (err) {
    if (err.number === 547) {
      return res.status(400).json({ error: "Invalid AvailabilityStatus value." });
    }
    return next(err);
  }
});

router.post("/:id/skills", async (req, res, next) => {
  const freelancerId = Number(req.params.id);
  const skillId = Number(req.body.SkillID);
  const { ProficiencyLevel } = req.body;

  if (!Number.isInteger(freelancerId) || !Number.isInteger(skillId) || !ProficiencyLevel) {
    return res.status(400).json({
      error: "Valid FreelancerID, SkillID, and ProficiencyLevel are required.",
    });
  }

  try {
    const pool = await getPool();
    await pool
      .request()
      .input("FreelancerID", sql.Int, freelancerId)
      .input("SkillID", sql.Int, skillId)
      .input("ProficiencyLevel", sql.NVarChar(20), ProficiencyLevel)
      .query(`
        INSERT INTO dbo.Freelancer_Skill (FreelancerID, SkillID, ProficiencyLevel)
        VALUES (@FreelancerID, @SkillID, @ProficiencyLevel);
      `);

    return res.status(201).json({
      FreelancerID: freelancerId,
      SkillID: skillId,
      ProficiencyLevel,
    });
  } catch (err) {
    if (err.number === 2627 || err.number === 2601) {
      return res.status(409).json({ error: "Skill is already assigned to this freelancer." });
    }
    if (err.number === 547) {
      return res.status(400).json({ error: "Invalid FreelancerID, SkillID, or ProficiencyLevel." });
    }
    return next(err);
  }
});

router.delete("/:id/skills/:skillId", async (req, res, next) => {
  const freelancerId = Number(req.params.id);
  const skillId = Number(req.params.skillId);

  if (!Number.isInteger(freelancerId) || !Number.isInteger(skillId)) {
    return res.status(400).json({ error: "Invalid FreelancerID or SkillID." });
  }

  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input("FreelancerID", sql.Int, freelancerId)
      .input("SkillID", sql.Int, skillId)
      .query(`
        DELETE FROM dbo.Freelancer_Skill
        WHERE FreelancerID = @FreelancerID AND SkillID = @SkillID;
      `);

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: "Freelancer skill record not found." });
    }

    return res.json({ deleted: true, FreelancerID: freelancerId, SkillID: skillId });
  } catch (err) {
    return next(err);
  }
});

router.post("/:id/services", async (req, res, next) => {
  const freelancerId = Number(req.params.id);
  const serviceId = Number(req.body.ServiceID);
  const serviceRate = Number(req.body.ServiceRate);

  if (
    !Number.isInteger(freelancerId) ||
    !Number.isInteger(serviceId) ||
    Number.isNaN(serviceRate) ||
    serviceRate < 0
  ) {
    return res.status(400).json({
      error: "Valid FreelancerID, ServiceID, and non-negative ServiceRate are required.",
    });
  }

  try {
    const pool = await getPool();
    await pool
      .request()
      .input("FreelancerID", sql.Int, freelancerId)
      .input("ServiceID", sql.Int, serviceId)
      .input("ServiceRate", sql.Decimal(10, 2), serviceRate)
      .query(`
        INSERT INTO dbo.Freelancer_Service (FreelancerID, ServiceID, ServiceRate)
        VALUES (@FreelancerID, @ServiceID, @ServiceRate);
      `);

    return res.status(201).json({
      FreelancerID: freelancerId,
      ServiceID: serviceId,
      ServiceRate: serviceRate,
    });
  } catch (err) {
    if (err.number === 2627 || err.number === 2601) {
      return res.status(409).json({ error: "Service is already offered by this freelancer." });
    }
    if (err.number === 547) {
      return res.status(400).json({ error: "Invalid FreelancerID or ServiceID." });
    }
    return next(err);
  }
});

router.delete("/:id/services/:serviceId", async (req, res, next) => {
  const freelancerId = Number(req.params.id);
  const serviceId = Number(req.params.serviceId);

  if (!Number.isInteger(freelancerId) || !Number.isInteger(serviceId)) {
    return res.status(400).json({ error: "Invalid FreelancerID or ServiceID." });
  }

  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input("FreelancerID", sql.Int, freelancerId)
      .input("ServiceID", sql.Int, serviceId)
      .query(`
        DELETE FROM dbo.Freelancer_Service
        WHERE FreelancerID = @FreelancerID AND ServiceID = @ServiceID;
      `);

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: "Freelancer service record not found." });
    }

    return res.json({ deleted: true, FreelancerID: freelancerId, ServiceID: serviceId });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;