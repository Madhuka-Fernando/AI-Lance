require("dotenv/config");

const useWindowsAuth = process.env.DB_TRUSTED_CONNECTION === "true";
const sql = useWindowsAuth ? require("mssql/msnodesqlv8") : require("mssql");

const dbConfig = useWindowsAuth
  ? {
      server: process.env.DB_SERVER || "localhost\\SQLEXPRESS",
      database: process.env.DB_NAME || "AIFreelanceDB",
      driver: "msnodesqlv8",
      options: {
        trustedConnection: true,
        trustServerCertificate: true,
      },
      pool: {
        max: 10,
        min: 0,
        idleTimeoutMillis: 30000,
      },
    }
  : {
      server: process.env.DB_SERVER || "localhost",
      port: Number(process.env.DB_PORT || 1433),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME || "AIFreelanceDB",
      options: {
        encrypt: false,
        trustServerCertificate: true,
      },
      pool: {
        max: 10,
        min: 0,
        idleTimeoutMillis: 30000,
      },
    };

let poolPromise = null;

async function getPool() {
  if (!poolPromise) {
    poolPromise = new sql.ConnectionPool(dbConfig).connect().catch((err) => {
      poolPromise = null;
      throw err;
    });
  }
  return poolPromise;
}

module.exports = { getPool, sql };
