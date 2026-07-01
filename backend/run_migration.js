require("dotenv").config();
const mysql = require("mysql2/promise");

(async () => {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
  });

  // Check which columns already exist
  const [cols] = await conn.query("DESCRIBE ai_insights");
  const existingCols = new Set(cols.map(c => c.Field));

  const columnsToAdd = [
    { name: "summary", def: "TEXT AFTER insight_text" },
    { name: "recommendations", def: "JSON AFTER summary" },
    { name: "risks", def: "JSON AFTER recommendations" },
    { name: "budget_advice", def: "TEXT AFTER risks" },
    { name: "saving_opportunities", def: "TEXT AFTER budget_advice" },
    { name: "goal_suggestion", def: "TEXT AFTER saving_opportunities" },
    { name: "is_latest", def: "TINYINT(1) NOT NULL DEFAULT 0 AFTER goal_suggestion" }
  ];

  for (const col of columnsToAdd) {
    if (existingCols.has(col.name)) {
      console.log("SKIP (exists):", col.name);
    } else {
      const stmt = "ALTER TABLE ai_insights ADD COLUMN " + col.name + " " + col.def;
      await conn.query(stmt);
      console.log("ADDED:", col.name);
    }
  }

  console.log("\nMigration complete! Current columns:");
  const [finalCols] = await conn.query("DESCRIBE ai_insights");
  finalCols.forEach(c => console.log("  ", c.Field, "-", c.Type, c.Default !== null ? "(default: " + c.Default + ")" : ""));

  await conn.end();
})();
