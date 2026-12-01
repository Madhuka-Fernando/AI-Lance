const express = require("express");
const { getPool, sql } = require("../config/db");

const router = express.Router();

router.get("/", async (req, res, next) => {
  const { status, clientId } = req.query;
  const parsedClientId = clientId !== undefined ? Number(clientId) : null;

  if (clientId !== undefined && (!Number.isInteger(parsedClientId) || parsedClientId <= 0)) {
    return res.status(400).json({ error: "Invalid clientId query parameter." });
  }

  try {
    const pool = await getPool();

    const projectsReq = pool.request();
    projectsReq.input("ProjectStatus", sql.NVarChar(20), status || null);
    projectsReq.input("ClientID", sql.Int, parsedClientId);

    const [projectsRes, skillsRes] = await Promise.all([
      projectsReq.query(`
        SELECT
          p.ProjectID, p.ClientID, p.Title, p.Description, p.Budget,
          p.Deadline, p.ProjectStatus, p.PostedDate,
          c.OrganizationName,
          (SELECT COUNT(*) FROM dbo.Proposal AS pr WHERE pr.ProjectID = p.ProjectID) AS ProposalCount
        FROM dbo.Project AS p
        INNER JOIN dbo.Client AS c ON p.ClientID = c.UserID
        WHERE (@ProjectStatus IS NULL OR p.ProjectStatus = @ProjectStatus)
          AND (@ClientID IS NULL OR p.ClientID = @ClientID)
        ORDER BY p.ProjectID DESC;
      `),
      pool.request().query(`
        SELECT
          ps.ProjectID, ps.SkillID, ps.RequiredLevel,
          s.SkillName, s.DomainCategory
        FROM dbo.Project_Skill AS ps
        INNER JOIN dbo.AI_Skill AS s ON ps.SkillID = s.SkillID
        ORDER BY ps.ProjectID ASC, s.SkillName ASC;
      `),
    ]);

    const skillsByProject = new Map();
    for (const row of skillsRes.recordset) {
      const list = skillsByProject.get(row.ProjectID) || [];
      list.push(row);
      skillsByProject.set(row.ProjectID, list);
    }

    const projects = projectsRes.recordset.map((project) => ({
      ...project,
      requiredSkills: skillsByProject.get(project.ProjectID) || [],
    }));

    return res.json(projects);
  } catch (err) {
    return next(err);
  }
});

router.post("/", async (req, res, next) => {
  const { ClientID, Title, Description, Budget, Deadline, requiredSkills } = req.body;
  const parsedClientId = Number(ClientID);
  const parsedBudget = Number(Budget);

  if (
    !Number.isInteger(parsedClientId) ||
    !Title ||
    !Description ||
    Number.isNaN(parsedBudget) ||
    parsedBudget <= 0 ||
    !Deadline
  ) {
    return res.status(400).json({
      error: "ClientID, Title, Description, positive Budget, and Deadline are required.",
    });
  }

  if (!Array.isArray(requiredSkills) || requiredSkills.length === 0) {
    return res.status(400).json({
      error: "At least one entry in requiredSkills is required.",
    });
  }

  const [firstSkill, ...remainingSkills] = requiredSkills;
  const firstSkillId = Number(firstSkill.SkillID);
  if (!Number.isInteger(firstSkillId) || !firstSkill.RequiredLevel) {
    return res.status(400).json({
      error: "Each required skill must include SkillID and RequiredLevel.",
    });
  }

  try {
    const pool = await getPool();

    const spResult = await pool
      .request()
      .input("ClientID", sql.Int, parsedClientId)
      .input("Title", sql.NVarChar(180), Title.trim())
      .input("Description", sql.NVarChar(sql.MAX), Description.trim())
      .input("Budget", sql.Decimal(12, 2), parsedBudget)
      .input("Deadline", sql.Date, Deadline)
      .input("SkillID", sql.Int, firstSkillId)
      .input("RequiredLevel", sql.NVarChar(20), firstSkill.RequiredLevel)
      .execute("dbo.sp_CreateProject");

    const newProjectId = spResult.recordset[0]?.ProjectID;

    for (const skill of remainingSkills) {
      const skillId = Number(skill.SkillID);
      if (!Number.isInteger(skillId) || !skill.RequiredLevel) continue;

      await pool
        .request()
        .input("ProjectID", sql.Int, newProjectId)
        .input("SkillID", sql.Int, skillId)
        .input("RequiredLevel", sql.NVarChar(20), skill.RequiredLevel)
        .query(`
          INSERT INTO dbo.Project_Skill (ProjectID, SkillID, RequiredLevel)
          VALUES (@ProjectID, @SkillID, @RequiredLevel);
        `);
    }

    const [projectRes, skillRes] = await Promise.all([
      pool
        .request()
        .input("ProjectID", sql.Int, newProjectId)
        .query(`
          SELECT
            p.ProjectID, p.ClientID, p.Title, p.Description, p.Budget,
            p.Deadline, p.ProjectStatus, p.PostedDate, c.OrganizationName
          FROM dbo.Project AS p
          INNER JOIN dbo.Client AS c ON p.ClientID = c.UserID
          WHERE p.ProjectID = @ProjectID;
        `),
      pool
        .request()
        .input("ProjectID", sql.Int, newProjectId)
        .query(`
          SELECT ps.ProjectID, ps.SkillID, ps.RequiredLevel, s.SkillName, s.DomainCategory
          FROM dbo.Project_Skill AS ps
          INNER JOIN dbo.AI_Skill AS s ON ps.SkillID = s.SkillID
          WHERE ps.ProjectID = @ProjectID;
        `),
    ]);

    return res.status(201).json({
      ...projectRes.recordset[0],
      requiredSkills: skillRes.recordset,
    });
  } catch (err) {
    if (err.number === 547) {
      return res.status(400).json({ error: "Invalid ClientID, SkillID, or RequiredLevel." });
    }
    return next(err);
  }
});

module.exports = router;
