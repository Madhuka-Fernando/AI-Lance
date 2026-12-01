require("dotenv/config");
const express = require("express");
const cors = require("cors");
const { getPool } = require("./config/db");
const authRoutes = require("./routes/auth");
const userRoutes = require("./routes/users");
const freelancerRoutes = require("./routes/freelancers");
const projectRoutes = require("./routes/projects");
const proposalRoutes = require("./routes/proposals");
const {
  assignmentsRouter,
  paymentsRouter,
  reviewsRouter,
} = require("./routes/assignments");
const {
  adminRouter,
  skillsRouter,
  servicesRouter,
} = require("./routes/admin");
const analyticsRoutes = require("./routes/analytics");

const app = express();
const PORT = Number(process.env.PORT || 5000);

app.use(cors({ origin: process.env.CORS_ORIGIN || "http://localhost:3000" }));
app.use(express.json());

app.get("/api/health", async (_req, res, next) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query("SELECT DB_NAME() AS databaseName;");
    return res.json({
      status: "ok",
      database: result.recordset[0]?.databaseName ?? null,
    });
  } catch (err) {
    return next(err);
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/freelancers", freelancerRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/proposals", proposalRoutes);
app.use("/api/assignments", assignmentsRouter);
app.use("/api/payments", paymentsRouter);
app.use("/api/reviews", reviewsRouter);
app.use("/api/admin", adminRouter);
app.use("/api/skills", skillsRouter);
app.use("/api/services", servicesRouter);
app.use("/api/analytics", analyticsRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error." });
});

app.listen(PORT, () => {
  console.log(`AI-Lance API running on http://localhost:${PORT}`);
});
