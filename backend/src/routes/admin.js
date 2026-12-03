const express = require("express");
const { getPool, sql } = require("../config/db");

const adminRouter = express.Router();
const skillsRouter = express.Router();
const servicesRouter = express.Router();

adminRouter.patch("/users/:id/status", async (req, res, next) => {
  const userId = Number(req.params.id);
  const { AccountStatus } = req.body;

  if (!Number.isInteger(userId) || userId <= 0) {
    return res.status(400).json({ error: "Invalid user ID." });
  }
  if (AccountStatus !== "Active" && AccountStatus !== "Suspended") {
    return res.status(400).json({ error: "AccountStatus must be 'Active' or 'Suspended'." });
  }

  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input("UserID", sql.Int, userId)
      .input("AccountStatus", sql.NVarChar(20), AccountStatus)
      .query(`
        UPDATE dbo.Users
        SET AccountStatus = @AccountStatus
        OUTPUT INSERTED.UserID, INSERTED.FullName, INSERTED.Email, INSERTED.Phone, INSERTED.AccountStatus, INSERTED.CreatedAt
        WHERE UserID = @UserID;
      `);

    if (result.recordset.length === 0) {
      return res.status(404).json({ error: "User not found." });
    }

    return res.json(result.recordset[0]);
  } catch (err) {
    return next(err);
  }
});

skillsRouter.get("/", async (_req, res, next) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT SkillID, SkillName, DomainCategory, Description
      FROM dbo.AI_Skill
      ORDER BY DomainCategory ASC, SkillName ASC;
    `);
    return res.json(result.recordset);
  } catch (err) {
    return next(err);
  }
});

skillsRouter.post("/", async (req, res, next) => {
  const { SkillName, DomainCategory, Description } = req.body;
  if (!SkillName || !SkillName.trim() || !DomainCategory || !DomainCategory.trim()) {
    return res.status(400).json({ error: "SkillName and DomainCategory are required." });
  }

  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input("SkillName", sql.NVarChar(100), SkillName.trim())
      .input("DomainCategory", sql.NVarChar(60), DomainCategory.trim())
      .input("Description", sql.NVarChar(500), Description ? Description.trim() : null)
      .query(`
        INSERT INTO dbo.AI_Skill (SkillName, DomainCategory, Description)
        OUTPUT INSERTED.*
        VALUES (@SkillName, @DomainCategory, @Description);
      `);
    return res.status(201).json(result.recordset[0]);
  } catch (err) {
    if (err.number === 2627 || err.number === 2601) {
      return res.status(409).json({ error: "An AI skill with this name already exists." });
    }
    return next(err);
  }
});

skillsRouter.put("/:id", async (req, res, next) => {
  const skillId = Number(req.params.id);
  const { SkillName, DomainCategory, Description } = req.body;

  if (!Number.isInteger(skillId) || skillId <= 0) {
    return res.status(400).json({ error: "Invalid skill ID." });
  }
  if (!SkillName || !SkillName.trim() || !DomainCategory || !DomainCategory.trim()) {
    return res.status(400).json({ error: "SkillName and DomainCategory are required." });
  }

  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input("SkillID", sql.Int, skillId)
      .input("SkillName", sql.NVarChar(100), SkillName.trim())
      .input("DomainCategory", sql.NVarChar(60), DomainCategory.trim())
      .input("Description", sql.NVarChar(500), Description ? Description.trim() : null)
      .query(`
        UPDATE dbo.AI_Skill
        SET SkillName = @SkillName,
            DomainCategory = @DomainCategory,
            Description = @Description
        OUTPUT INSERTED.*
        WHERE SkillID = @SkillID;
      `);

    if (result.recordset.length === 0) {
      return res.status(404).json({ error: "AI skill not found." });
    }
    return res.json(result.recordset[0]);
  } catch (err) {
    if (err.number === 2627 || err.number === 2601) {
      return res.status(409).json({ error: "An AI skill with this name already exists." });
    }
    return next(err);
  }
});

skillsRouter.delete("/:id", async (req, res, next) => {
  const skillId = Number(req.params.id);
  if (!Number.isInteger(skillId) || skillId <= 0) {
    return res.status(400).json({ error: "Invalid skill ID." });
  }

  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input("SkillID", sql.Int, skillId)
      .query(`DELETE FROM dbo.AI_Skill WHERE SkillID = @SkillID;`);

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: "AI skill not found." });
    }
    return res.json({ deleted: true, SkillID: skillId });
  } catch (err) {
    if (err.number === 547) {
      return res.status(409).json({
        error: "This AI skill is currently referenced by existing projects or freelancers and cannot be deleted.",
      });
    }
    return next(err);
  }
});

servicesRouter.get("/", async (_req, res, next) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT ServiceID, ServiceName, ServiceCategory, Description
      FROM dbo.AI_Service
      ORDER BY ServiceCategory ASC, ServiceName ASC;
    `);
    return res.json(result.recordset);
  } catch (err) {
    return next(err);
  }
});

servicesRouter.post("/", async (req, res, next) => {
  const { ServiceName, ServiceCategory, Description } = req.body;
  if (!ServiceName || !ServiceName.trim() || !ServiceCategory || !ServiceCategory.trim()) {
    return res.status(400).json({ error: "ServiceName and ServiceCategory are required." });
  }

  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input("ServiceName", sql.NVarChar(120), ServiceName.trim())
      .input("ServiceCategory", sql.NVarChar(60), ServiceCategory.trim())
      .input("Description", sql.NVarChar(500), Description ? Description.trim() : null)
      .query(`
        INSERT INTO dbo.AI_Service (ServiceName, ServiceCategory, Description)
        OUTPUT INSERTED.*
        VALUES (@ServiceName, @ServiceCategory, @Description);
      `);
    return res.status(201).json(result.recordset[0]);
  } catch (err) {
    if (err.number === 2627 || err.number === 2601) {
      return res.status(409).json({ error: "An AI service with this name already exists." });
    }
    return next(err);
  }
});

servicesRouter.put("/:id", async (req, res, next) => {
  const serviceId = Number(req.params.id);
  const { ServiceName, ServiceCategory, Description } = req.body;

  if (!Number.isInteger(serviceId) || serviceId <= 0) {
    return res.status(400).json({ error: "Invalid service ID." });
  }
  if (!ServiceName || !ServiceName.trim() || !ServiceCategory || !ServiceCategory.trim()) {
    return res.status(400).json({ error: "ServiceName and ServiceCategory are required." });
  }

  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input("ServiceID", sql.Int, serviceId)
      .input("ServiceName", sql.NVarChar(120), ServiceName.trim())
      .input("ServiceCategory", sql.NVarChar(60), ServiceCategory.trim())
      .input("Description", sql.NVarChar(500), Description ? Description.trim() : null)
      .query(`
        UPDATE dbo.AI_Service
        SET ServiceName = @ServiceName,
            ServiceCategory = @ServiceCategory,
            Description = @Description
        OUTPUT INSERTED.*
        WHERE ServiceID = @ServiceID;
      `);

    if (result.recordset.length === 0) {
      return res.status(404).json({ error: "AI service not found." });
    }
    return res.json(result.recordset[0]);
  } catch (err) {
    if (err.number === 2627 || err.number === 2601) {
      return res.status(409).json({ error: "An AI service with this name already exists." });
    }
    return next(err);
  }
});

servicesRouter.delete("/:id", async (req, res, next) => {
  const serviceId = Number(req.params.id);
  if (!Number.isInteger(serviceId) || serviceId <= 0) {
    return res.status(400).json({ error: "Invalid service ID." });
  }

  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input("ServiceID", sql.Int, serviceId)
      .query(`DELETE FROM dbo.AI_Service WHERE ServiceID = @ServiceID;`);

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: "AI service not found." });
    }
    return res.json({ deleted: true, ServiceID: serviceId });
  } catch (err) {
    if (err.number === 547) {
      return res.status(409).json({
        error: "This AI service is currently referenced by existing freelancers and cannot be deleted.",
      });
    }
    return next(err);
  }
});

module.exports = {
  adminRouter,
  skillsRouter,
  servicesRouter,
};