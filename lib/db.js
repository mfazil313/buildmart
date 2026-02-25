import { Pool } from 'pg';

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false // Required by some Supabase network configs
    }
});

// Promisify helper to match the existing SQLite interface
export const query = async (text, params = []) => {
    const client = await pool.connect();
    try {
        // Postgres uses $1, $2 instead of ? for params
        // We'll do a simple regex replace if ? is found
        let pgText = text;
        if (pgText.includes('?')) {
            let i = 1;
            pgText = pgText.replace(/\?/g, () => `$${i++}`);
        }

        // Convert generic queries to PostgreSQL syntax where needed
        pgText = pgText.replace(/created_at DESC/g, '"created_at" DESC');

        const res = await client.query(pgText, params);
        return res.rows;
    } finally {
        client.release();
    }
};

export const get = async (text, params = []) => {
    const rows = await query(text, params);
    return rows[0];
};

export const run = async (text, params = []) => {
    const client = await pool.connect();
    try {
        let pgText = text;
        if (pgText.includes('?')) {
            let i = 1;
            pgText = pgText.replace(/\?/g, () => `$${i++}`);
        }
        const res = await client.query(pgText, params);
        return { changes: res.rowCount };
    } finally {
        client.release();
    }
};

export default { query, get, run };
