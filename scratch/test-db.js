const { Pool } = require('pg');

const pool = new Pool({
  connectionString: 'postgresql://postgres:Mfazil65570@db.xukepglludlyjdctzchi.supabase.co:5432/postgres',
  ssl: { rejectUnauthorized: false }
});

async function test() {
  try {
    const client = await pool.connect();
    console.log("Successfully connected to Supabase!");
    const res = await client.query('SELECT NOW()');
    console.log("Current DB time:", res.rows[0]);
    client.release();
    process.exit(0);
  } catch (err) {
    console.error("Connection failed:", err.message);
    process.exit(1);
  }
}

test();
