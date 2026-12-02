const express = require("express");
const { getPool, sql } = require("../config/db");

const router = express.Router();

router.get("/", async (req, res, next) => {
  const { projectId, freelancerId } = req.query;
  const parsedProjectId = projectId !== undefined ? Number(projectId) : null;
  const parsedFreelancerId = freelancerId !== undefined ? Number(freelancerId) : null;

  if (projectId !== undefined && (!Number.isInteger(parsedProjectId) || parsedProjectId <= 0)) {
    return res.status(400).json({ error: "Invalid projectId query parameter." });
  }
  if (
    freelancerId !== undefined &&
    (!Number.isInteger(parsedFreelancerId) || parsedFreelancerId <= 0)
  ) {
    return res.status(400).json({ error: "Invalid freelancerId query parameter." });
  }

  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input("ProjectID", sql.Int, parsedProjectId)
      .input("FreelancerID", sql.Int, parsedFreelancerId)
      .query(`
        SELECT
          pr.ProposalID, pr.ProjectID, pr.FreelancerID, pr.BidAmount,
          pr.EstimatedDays, pr.CoverLetter, pr.SubmittedDate, pr.ProposalStatus,
          p.Title AS ProjectTitle,
          u.FullName AS FreelancerName
        FROM dbo.Proposal AS pr
        INNER JOIN dbo.Project AS p ON pr.ProjectID = p.ProjectID
        INNER JOIN dbo.Users AS u ON pr.FreelancerID = u.UserID
        WHERE (@ProjectID IS NULL OR pr.ProjectID = @ProjectID)
          AND (@FreelancerID IS NULL OR pr.FreelancerID = @FreelancerID)
        ORDER BY pr.ProposalID DESC;
      `);

    return res.json(result.recordset);
  } catch (err) {
    return next(err);
  }
});

router.post("/", async (req, res, next) => {
  const { ProjectID, FreelancerID, BidAmount, EstimatedDays, CoverLetter } = req.body;
  const parsedProjectId = Number(ProjectID);
  const parsedFreelancerId = Number(FreelancerID);
  const parsedBid = Number(BidAmount);
  const parsedDays = Number(EstimatedDays);

  if (
    !Number.isInteger(parsedProjectId) ||
    !Number.isInteger(parsedFreelancerId) ||
    Number.isNaN(parsedBid) ||
    parsedBid <= 0 ||
    !Number.isInteger(parsedDays) ||
    parsedDays <= 0 ||
    !CoverLetter ||
    !CoverLetter.trim()
  ) {
    return res.status(400).json({
      error: "ProjectID, FreelancerID, positive BidAmount, positive EstimatedDays, and CoverLetter are required.",
    });
  }

  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input("ProjectID", sql.Int, parsedProjectId)
      .input("FreelancerID", sql.Int, parsedFreelancerId)
      .input("BidAmount", sql.Decimal(12, 2), parsedBid)
      .input("EstimatedDays", sql.Int, parsedDays)
      .input("CoverLetter", sql.NVarChar(sql.MAX), CoverLetter.trim())
      .query(`
        INSERT INTO dbo.Proposal (ProjectID, FreelancerID, BidAmount, EstimatedDays, CoverLetter, ProposalStatus)
        OUTPUT INSERTED.*
        VALUES (@ProjectID, @FreelancerID, @BidAmount, @EstimatedDays, @CoverLetter, N'Pending');
      `);

    return res.status(201).json(result.recordset[0]);
  } catch (err) {
    if (err.number === 2627 || err.number === 2601) {
      return res.status(409).json({
        error: "This freelancer has already submitted a proposal for this project.",
      });
    }
    if (err.number === 547) {
      return res.status(400).json({ error: "Invalid ProjectID or FreelancerID." });
    }
    return next(err);
  }
});

module.exports = router;