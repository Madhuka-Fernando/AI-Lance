const express = require("express");
const { getPool, sql } = require("../config/db");

const router = express.Router();

router.get("/summary", async (req, res, next) => {
  const startDate = req.query.startDate || null;
  const endDate = req.query.endDate || null;

  try {
    const pool = await getPool();

    const revenueReq = pool.request();
    revenueReq.input("StartDate", sql.Date, startDate);
    revenueReq.input("EndDate", sql.Date, endDate);

    const [freelancerRes, projectPaymentRes, revenueRes, metaRes] = await Promise.all([
      pool.request().query(`
        SELECT * FROM dbo.vw_FreelancerProjectSummary ORDER BY FreelancerID ASC;
      `),
      pool.request().query(`
        SELECT * FROM dbo.vw_ProjectPaymentSummary ORDER BY ProjectID ASC;
      `),
      revenueReq.execute("dbo.sp_GetRevenueReport"),
      pool.request().query(`
        SELECT
          (SELECT COUNT(*) FROM dbo.Client) AS totalClients,
          (SELECT CAST(AVG(CAST(Rating AS DECIMAL(5,2))) AS DECIMAL(3,2)) FROM dbo.Review) AS avgPlatformRating;
      `),
    ]);

    const freelancerPerformance = freelancerRes.recordset;
    const projectPayments = projectPaymentRes.recordset;
    const domainRevenue = revenueRes.recordset;
    const meta = metaRes.recordset[0] || {};

    const totalGrossRevenue = Number(
      projectPayments.reduce((sum, row) => sum + Number(row.TotalPaid || 0), 0).toFixed(2)
    );
    const totalPlatformFees = Number(
      projectPayments
        .reduce((sum, row) => sum + Number(row.TotalPlatformFee || 0), 0)
        .toFixed(2)
    );

    const projectCounts = {
      total: projectPayments.length,
      open: projectPayments.filter((p) => p.ProjectStatus === "Open").length,
      inProgress: projectPayments.filter((p) => p.ProjectStatus === "In Progress").length,
      completed: projectPayments.filter((p) => p.ProjectStatus === "Completed").length,
      cancelled: projectPayments.filter((p) => p.ProjectStatus === "Cancelled").length,
    };

    return res.json({
      kpis: {
        totalGrossRevenue,
        totalPlatformFees,
        projectCounts,
        totalFreelancers: freelancerPerformance.length,
        totalClients: Number(meta.totalClients || 0),
        avgPlatformRating: meta.avgPlatformRating !== null ? Number(meta.avgPlatformRating) : 0,
      },
      domainRevenue,
      projectPayments,
      freelancerPerformance,
    });
  } catch (err) {
    return next(err);
  }
});

router.get("/freelancers-by-skill", async (req, res, next) => {
  const skillName = req.query.skillName || null;
  const domainCategory = req.query.domainCategory || null;

  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input("SkillName", sql.NVarChar(100), skillName)
      .input("DomainCategory", sql.NVarChar(100), domainCategory)
      .execute("dbo.sp_FindFreelancersBySkill");

    return res.json(result.recordset);
  } catch (err) {
    return next(err);
  }
});

module.exports = router;