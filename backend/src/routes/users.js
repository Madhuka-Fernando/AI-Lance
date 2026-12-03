const express = require("express");
const { getPool } = require("../config/db");

const router = express.Router();

router.get("/", async (_req, res, next) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT
        u.UserID, u.FullName, u.Email, u.Phone, u.AccountStatus, u.CreatedAt,
        f.UserID AS FreelancerID, f.Bio, f.HourlyRate, f.ExperienceYears, f.PortfolioURL, f.AvailabilityStatus,
        c.UserID AS ClientID, c.OrganizationName, c.Industry, c.CompanySize, c.Website,
        a.UserID AS AdminID, a.AdminLevel, a.Department,
        m.UserID AS ManagerID, m.ManagementTitle, m.ReportingRegion
      FROM dbo.Users AS u
      LEFT JOIN dbo.Freelancer AS f ON u.UserID = f.UserID
      LEFT JOIN dbo.Client AS c ON u.UserID = c.UserID
      LEFT JOIN dbo.Admin AS a ON u.UserID = a.UserID
      LEFT JOIN dbo.Manager AS m ON u.UserID = m.UserID
      ORDER BY u.UserID ASC;
    `);

    const users = result.recordset.map((row) => {
      let role = null;
      let roleDetails = null;

      if (row.FreelancerID !== null) {
        role = "Freelancer";
        roleDetails = {
          Bio: row.Bio,
          HourlyRate: row.HourlyRate,
          ExperienceYears: row.ExperienceYears,
          PortfolioURL: row.PortfolioURL,
          AvailabilityStatus: row.AvailabilityStatus,
        };
      } else if (row.ClientID !== null) {
        role = "Client";
        roleDetails = {
          OrganizationName: row.OrganizationName,
          Industry: row.Industry,
          CompanySize: row.CompanySize,
          Website: row.Website,
        };
      } else if (row.AdminID !== null) {
        role = "Admin";
        roleDetails = {
          AdminLevel: row.AdminLevel,
          Department: row.Department,
        };
      } else if (row.ManagerID !== null) {
        role = "Manager";
        roleDetails = {
          ManagementTitle: row.ManagementTitle,
          ReportingRegion: row.ReportingRegion,
        };
      }

      return {
        UserID: row.UserID,
        FullName: row.FullName,
        Email: row.Email,
        Phone: row.Phone,
        AccountStatus: row.AccountStatus,
        CreatedAt: row.CreatedAt,
        Role: role,
        RoleDetails: roleDetails,
      };
    });

    return res.json(users);
  } catch (err) {
    return next(err);
  }
});

module.exports = router;