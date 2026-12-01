const express = require("express");
const bcrypt = require("bcryptjs");
const { getPool, sql } = require("../config/db");

const router = express.Router();

const VALID_ROLES = ["Freelancer", "Client", "Admin", "Manager"];

function formatUserWithRole(row) {
  let role = null;
  let roleDetails = null;

  if (row.FreelancerID !== null && row.FreelancerID !== undefined) {
    role = "Freelancer";
    roleDetails = {
      Bio: row.Bio,
      HourlyRate: row.HourlyRate,
      ExperienceYears: row.ExperienceYears,
      PortfolioURL: row.PortfolioURL,
      AvailabilityStatus: row.AvailabilityStatus,
    };
  } else if (row.ClientID !== null && row.ClientID !== undefined) {
    role = "Client";
    roleDetails = {
      OrganizationName: row.OrganizationName,
      Industry: row.Industry,
      CompanySize: row.CompanySize,
      Website: row.Website,
    };
  } else if (row.AdminID !== null && row.AdminID !== undefined) {
    role = "Admin";
    roleDetails = {
      AdminLevel: row.AdminLevel,
      Department: row.Department,
    };
  } else if (row.ManagerID !== null && row.ManagerID !== undefined) {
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
}

router.post("/register", async (req, res, next) => {
  const { FullName, Email, Password, Phone, Role } = req.body;

  if (!FullName || !Email || !Password || !Role) {
    return res.status(400).json({
      error: "FullName, Email, Password, and Role are required.",
    });
  }

  if (!VALID_ROLES.includes(Role)) {
    return res.status(400).json({
      error: "Role must be Freelancer, Client, Admin, or Manager.",
    });
  }

  if (Role === "Client" && !req.body.OrganizationName) {
    return res.status(400).json({ error: "OrganizationName is required for Client accounts." });
  }
  if (Role === "Admin" && (!req.body.AdminLevel || !req.body.Department)) {
    return res.status(400).json({ error: "AdminLevel and Department are required for Admin accounts." });
  }
  if (Role === "Manager" && (!req.body.ManagementTitle || !req.body.ReportingRegion)) {
    return res.status(400).json({ error: "ManagementTitle and ReportingRegion are required for Manager accounts." });
  }

  let transaction;
  try {
    const pool = await getPool();
    const passwordHash = await bcrypt.hash(Password, 10);

    transaction = new sql.Transaction(pool);
    await transaction.begin();

    const userReq = new sql.Request(transaction);
    const userResult = await userReq
      .input("FullName", sql.NVarChar(120), FullName.trim())
      .input("Email", sql.NVarChar(150), Email.trim().toLowerCase())
      .input("PasswordHash", sql.NVarChar(255), passwordHash)
      .input("Phone", sql.NVarChar(30), Phone ? Phone.trim() : null)
      .query(`
        INSERT INTO dbo.Users (FullName, Email, PasswordHash, Phone)
        OUTPUT INSERTED.UserID, INSERTED.FullName, INSERTED.Email, INSERTED.Phone, INSERTED.AccountStatus, INSERTED.CreatedAt
        VALUES (@FullName, @Email, @PasswordHash, @Phone);
      `);

    const createdUser = userResult.recordset[0];
    const roleReq = new sql.Request(transaction);
    let roleDetails = null;

    if (Role === "Freelancer") {
      const bio = req.body.Bio || null;
      const hourlyRate = Number(req.body.HourlyRate || 0);
      const experienceYears = Number(req.body.ExperienceYears || 0);
      const portfolioURL = req.body.PortfolioURL || null;
      const availabilityStatus = req.body.AvailabilityStatus || "Available";

      await roleReq
        .input("UserID", sql.Int, createdUser.UserID)
        .input("Bio", sql.NVarChar(1000), bio)
        .input("HourlyRate", sql.Decimal(10, 2), hourlyRate)
        .input("ExperienceYears", sql.Int, experienceYears)
        .input("PortfolioURL", sql.NVarChar(255), portfolioURL)
        .input("AvailabilityStatus", sql.NVarChar(20), availabilityStatus)
        .query(`
          INSERT INTO dbo.Freelancer (UserID, Bio, HourlyRate, ExperienceYears, PortfolioURL, AvailabilityStatus)
          VALUES (@UserID, @Bio, @HourlyRate, @ExperienceYears, @PortfolioURL, @AvailabilityStatus);
        `);

      roleDetails = {
        Bio: bio,
        HourlyRate: hourlyRate,
        ExperienceYears: experienceYears,
        PortfolioURL: portfolioURL,
        AvailabilityStatus: availabilityStatus,
      };
    } else if (Role === "Client") {
      const organizationName = req.body.OrganizationName.trim();
      const industry = req.body.Industry || null;
      const companySize = req.body.CompanySize || null;
      const website = req.body.Website || null;

      await roleReq
        .input("UserID", sql.Int, createdUser.UserID)
        .input("OrganizationName", sql.NVarChar(150), organizationName)
        .input("Industry", sql.NVarChar(100), industry)
        .input("CompanySize", sql.NVarChar(50), companySize)
        .input("Website", sql.NVarChar(255), website)
        .query(`
          INSERT INTO dbo.Client (UserID, OrganizationName, Industry, CompanySize, Website)
          VALUES (@UserID, @OrganizationName, @Industry, @CompanySize, @Website);
        `);

      roleDetails = {
        OrganizationName: organizationName,
        Industry: industry,
        CompanySize: companySize,
        Website: website,
      };
    } else if (Role === "Admin") {
      const adminLevel = req.body.AdminLevel.trim();
      const department = req.body.Department.trim();

      await roleReq
        .input("UserID", sql.Int, createdUser.UserID)
        .input("AdminLevel", sql.NVarChar(50), adminLevel)
        .input("Department", sql.NVarChar(100), department)
        .query(`
          INSERT INTO dbo.Admin (UserID, AdminLevel, Department)
          VALUES (@UserID, @AdminLevel, @Department);
        `);

      roleDetails = { AdminLevel: adminLevel, Department: department };
    } else {
      const managementTitle = req.body.ManagementTitle.trim();
      const reportingRegion = req.body.ReportingRegion.trim();

      await roleReq
        .input("UserID", sql.Int, createdUser.UserID)
        .input("ManagementTitle", sql.NVarChar(100), managementTitle)
        .input("ReportingRegion", sql.NVarChar(100), reportingRegion)
        .query(`
          INSERT INTO dbo.Manager (UserID, ManagementTitle, ReportingRegion)
          VALUES (@UserID, @ManagementTitle, @ReportingRegion);
        `);

      roleDetails = {
        ManagementTitle: managementTitle,
        ReportingRegion: reportingRegion,
      };
    }

    await transaction.commit();

    return res.status(201).json({
      ...createdUser,
      Role,
      RoleDetails: roleDetails,
    });
  } catch (err) {
    if (transaction) {
      await transaction.rollback().catch(() => {});
    }
    if (err.number === 2627 || err.number === 2601) {
      return res.status(409).json({ error: "An account with this email already exists." });
    }
    return next(err);
  }
});

router.post("/login", async (req, res, next) => {
  const { Email, Password } = req.body;

  if (!Email || !Password) {
    return res.status(400).json({ error: "Email and Password are required." });
  }

  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input("Email", sql.NVarChar(150), Email.trim().toLowerCase())
      .query(`
        SELECT
          u.UserID, u.FullName, u.Email, u.PasswordHash, u.Phone, u.AccountStatus, u.CreatedAt,
          f.UserID AS FreelancerID, f.Bio, f.HourlyRate, f.ExperienceYears, f.PortfolioURL, f.AvailabilityStatus,
          c.UserID AS ClientID, c.OrganizationName, c.Industry, c.CompanySize, c.Website,
          a.UserID AS AdminID, a.AdminLevel, a.Department,
          m.UserID AS ManagerID, m.ManagementTitle, m.ReportingRegion
        FROM dbo.Users AS u
        LEFT JOIN dbo.Freelancer AS f ON u.UserID = f.UserID
        LEFT JOIN dbo.Client AS c ON u.UserID = c.UserID
        LEFT JOIN dbo.Admin AS a ON u.UserID = a.UserID
        LEFT JOIN dbo.Manager AS m ON u.UserID = m.UserID
        WHERE LOWER(u.Email) = @Email;
      `);

    if (result.recordset.length === 0) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const row = result.recordset[0];
    if (row.AccountStatus === "Suspended") {
      return res.status(403).json({ error: "This account is suspended." });
    }

    // Allow seeded demo users to sign in while enforcing bcrypt for registered accounts
    const isSeededDemo = row.PasswordHash.startsWith("$2b$10$mockhash");
    const validPassword = isSeededDemo
      ? Boolean(String(Password).trim())
      : await bcrypt.compare(Password, row.PasswordHash);

    if (!validPassword) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    return res.json(formatUserWithRole(row));
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
