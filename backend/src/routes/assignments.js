const express = require("express");
const { getPool, sql } = require("../config/db");

const assignmentsRouter = express.Router();
const paymentsRouter = express.Router();
const reviewsRouter = express.Router();

assignmentsRouter.get("/", async (req, res, next) => {
  const { clientId, freelancerId } = req.query;
  const parsedClientId = clientId !== undefined ? Number(clientId) : null;
  const parsedFreelancerId = freelancerId !== undefined ? Number(freelancerId) : null;

  if (clientId !== undefined && (!Number.isInteger(parsedClientId) || parsedClientId <= 0)) {
    return res.status(400).json({ error: "Invalid clientId query parameter." });
  }
  if (
    freelancerId !== undefined &&
    (!Number.isInteger(parsedFreelancerId) || parsedFreelancerId <= 0)
  ) {
    return res.status(400).json({ error: "Invalid freelancerId query parameter." });
  }

  try {
    const pool = await getPool();

    const assignmentsReq = pool.request();
    assignmentsReq.input("ClientID", sql.Int, parsedClientId);
    assignmentsReq.input("FreelancerID", sql.Int, parsedFreelancerId);

    const [assignmentsRes, paymentsRes, reviewsRes] = await Promise.all([
      assignmentsReq.query(`
        SELECT
          a.AssignmentID, a.ProjectID, a.FreelancerID, a.StartDate, a.EndDate,
          a.AgreedAmount, a.AssignmentStatus,
          p.Title AS ProjectTitle, p.ClientID, p.ProjectStatus,
          c.OrganizationName,
          u.FullName AS FreelancerName
        FROM dbo.Assignment AS a
        INNER JOIN dbo.Project AS p ON a.ProjectID = p.ProjectID
        INNER JOIN dbo.Client AS c ON p.ClientID = c.UserID
        INNER JOIN dbo.Users AS u ON a.FreelancerID = u.UserID
        WHERE (@ClientID IS NULL OR p.ClientID = @ClientID)
          AND (@FreelancerID IS NULL OR a.FreelancerID = @FreelancerID)
        ORDER BY a.AssignmentID DESC;
      `),
      pool.request().query(`
        SELECT PaymentID, AssignmentID, Amount, PlatformFee, PaymentDate, PaymentMethod, PaymentStatus
        FROM dbo.Payment
        ORDER BY PaymentID DESC;
      `),
      pool.request().query(`
        SELECT ReviewID, AssignmentID, ReviewerID, Rating, Comment, ReviewDate, ReviewerRole
        FROM dbo.Review
        ORDER BY ReviewID DESC;
      `),
    ]);

    const paymentsByAssignment = new Map();
    for (const pay of paymentsRes.recordset) {
      const list = paymentsByAssignment.get(pay.AssignmentID) || [];
      list.push(pay);
      paymentsByAssignment.set(pay.AssignmentID, list);
    }

    const reviewsByAssignment = new Map();
    for (const rev of reviewsRes.recordset) {
      const list = reviewsByAssignment.get(rev.AssignmentID) || [];
      list.push(rev);
      reviewsByAssignment.set(rev.AssignmentID, list);
    }

    const enriched = assignmentsRes.recordset.map((assignment) => {
      const assignmentPayments = paymentsByAssignment.get(assignment.AssignmentID) || [];
      const totalPaid = assignmentPayments
        .filter((p) => p.PaymentStatus === "Completed")
        .reduce((sum, p) => sum + Number(p.Amount), 0);
      const remainingBalance = Math.max(0, Number(assignment.AgreedAmount) - totalPaid);

      return {
        ...assignment,
        TotalPaid: Number(totalPaid.toFixed(2)),
        RemainingBalance: Number(remainingBalance.toFixed(2)),
        payments: assignmentPayments,
        reviews: reviewsByAssignment.get(assignment.AssignmentID) || [],
      };
    });

    return res.json(enriched);
  } catch (err) {
    return next(err);
  }
});

assignmentsRouter.post("/", async (req, res, next) => {
  const { ProjectID, FreelancerID, AgreedAmount } = req.body;
  const parsedProjectId = Number(ProjectID);
  const parsedFreelancerId = Number(FreelancerID);
  const parsedAmount = Number(AgreedAmount);

  if (
    !Number.isInteger(parsedProjectId) ||
    !Number.isInteger(parsedFreelancerId) ||
    Number.isNaN(parsedAmount) ||
    parsedAmount <= 0
  ) {
    return res.status(400).json({
      error: "ProjectID, FreelancerID, and positive AgreedAmount are required.",
    });
  }

  try {
    const pool = await getPool();
    // Use SCOPE_IDENTITY() instead of bare OUTPUT because trg_AfterAssignmentInsert is enabled
    const insertRes = await pool
      .request()
      .input("ProjectID", sql.Int, parsedProjectId)
      .input("FreelancerID", sql.Int, parsedFreelancerId)
      .input("AgreedAmount", sql.Decimal(12, 2), parsedAmount)
      .query(`
        INSERT INTO dbo.Assignment (ProjectID, FreelancerID, AgreedAmount)
        VALUES (@ProjectID, @FreelancerID, @AgreedAmount);
        SELECT CAST(SCOPE_IDENTITY() AS INT) AS AssignmentID;
      `);

    const newId = insertRes.recordset[0]?.AssignmentID;
    const createdRes = await pool
      .request()
      .input("AssignmentID", sql.Int, newId)
      .query(`SELECT * FROM dbo.Assignment WHERE AssignmentID = @AssignmentID;`);

    return res.status(201).json(createdRes.recordset[0]);
  } catch (err) {
    if (err.number === 2627 || err.number === 2601) {
      return res.status(409).json({ error: "This project already has an assignment." });
    }
    if (err.number === 547) {
      return res.status(400).json({ error: "Invalid ProjectID or FreelancerID." });
    }
    return next(err);
  }
});

paymentsRouter.post("/", async (req, res, next) => {
  const { AssignmentID, Amount, PaymentMethod } = req.body;
  const parsedAssignmentId = Number(AssignmentID);
  const parsedAmount = Number(Amount);

  if (
    !Number.isInteger(parsedAssignmentId) ||
    Number.isNaN(parsedAmount) ||
    parsedAmount <= 0 ||
    !PaymentMethod ||
    !PaymentMethod.trim()
  ) {
    return res.status(400).json({
      error: "AssignmentID, positive Amount, and PaymentMethod are required.",
    });
  }

  try {
    const pool = await getPool();
    // Insert with PlatformFee = 0 so trg_AfterPaymentInsert computes the 10% fee
    const insertRes = await pool
      .request()
      .input("AssignmentID", sql.Int, parsedAssignmentId)
      .input("Amount", sql.Decimal(12, 2), parsedAmount)
      .input("PaymentMethod", sql.NVarChar(40), PaymentMethod.trim())
      .query(`
        INSERT INTO dbo.Payment (AssignmentID, Amount, PlatformFee, PaymentMethod, PaymentStatus)
        VALUES (@AssignmentID, @Amount, 0, @PaymentMethod, N'Completed');
        SELECT CAST(SCOPE_IDENTITY() AS INT) AS PaymentID;
      `);

    const newPaymentId = insertRes.recordset[0]?.PaymentID;
    const paymentRes = await pool
      .request()
      .input("PaymentID", sql.Int, newPaymentId)
      .query(`SELECT * FROM dbo.Payment WHERE PaymentID = @PaymentID;`);

    return res.status(201).json(paymentRes.recordset[0]);
  } catch (err) {
    if (err.number === 547) {
      return res.status(400).json({ error: "Invalid AssignmentID." });
    }
    return next(err);
  }
});

reviewsRouter.post("/", async (req, res, next) => {
  const { AssignmentID, ReviewerID, Rating, Comment, ReviewerRole } = req.body;
  const parsedAssignmentId = Number(AssignmentID);
  const parsedReviewerId = Number(ReviewerID);
  const parsedRating = Number(Rating);

  if (
    !Number.isInteger(parsedAssignmentId) ||
    !Number.isInteger(parsedReviewerId) ||
    !Number.isInteger(parsedRating) ||
    parsedRating < 1 ||
    parsedRating > 5 ||
    !ReviewerRole
  ) {
    return res.status(400).json({
      error: "AssignmentID, ReviewerID, Rating (1-5), and ReviewerRole are required.",
    });
  }

  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input("AssignmentID", sql.Int, parsedAssignmentId)
      .input("ReviewerID", sql.Int, parsedReviewerId)
      .input("Rating", sql.Int, parsedRating)
      .input("Comment", sql.NVarChar(1000), Comment ? Comment.trim() : null)
      .input("ReviewerRole", sql.NVarChar(20), ReviewerRole)
      .query(`
        INSERT INTO dbo.Review (AssignmentID, ReviewerID, Rating, Comment, ReviewerRole)
        OUTPUT INSERTED.*
        VALUES (@AssignmentID, @ReviewerID, @Rating, @Comment, @ReviewerRole);
      `);

    return res.status(201).json(result.recordset[0]);
  } catch (err) {
    if (err.number === 2627 || err.number === 2601) {
      return res.status(409).json({
        error: "This user has already submitted a review for this assignment.",
      });
    }
    if (err.number === 547) {
      return res.status(400).json({ error: "Invalid AssignmentID, ReviewerID, or ReviewerRole." });
    }
    return next(err);
  }
});

module.exports = {
  assignmentsRouter,
  paymentsRouter,
  reviewsRouter,
};