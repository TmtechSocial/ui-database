// pages/api/database.js
import { Pool } from "pg";

// Konfigurasi untuk database pertama
const pool1 = new Pool({
  user: process.env.PG_USER,
  host: process.env.PG_HOST,
  database: "postgres",
  password: process.env.PG_PASSWORD,
  port: process.env.PG_PORT,
});

// Konfigurasi untuk database kedua
const pool2 = new Pool({
  user: process.env.PG_USER,
  host: process.env.PG_HOST,
  database: "postgres", 
  password: process.env.PG_PASSWORD1,
  port: process.env.PG_PORT1,
});

export default async function handler(req, res) {
  try {
    // Cek metode HTTP
    if (req.method !== "GET") {
      return res.status(405).json({ error: "Method not allowed" });
    }

    const allDatabases = [];
    const allTables = {};

    // Array pool untuk kedua database
    const pools = [
      { name: 'DB1', pool: pool1 },
      { name: 'DB2', pool: pool2 }
    ];

    // Loop untuk setiap pool database
    for (const { name, pool } of pools) {
      try {
        // Ambil daftar database
        const dbResult = await pool.query(  
          "SELECT datname FROM pg_database WHERE datistemplate = false;"
        );
        const databases = dbResult.rows.map((row) => `${name}_${row.datname}`);
        allDatabases.push(...databases);

        // Ambil daftar tabel dari setiap database
        for (const dbName of dbResult.rows.map(row => row.datname)) {
          const dbPool = new Pool({
            user: process.env.PG_USER,
            host: process.env.PG_HOST,
            database: dbName,
            password: name === 'DB1' ? process.env.PG_PASSWORD : process.env.PG_PASSWORD1,
            port: name === 'DB1' ? process.env.PG_PORT : process.env.PG_PORT1,
          });

          const tableResult = await dbPool.query(`
            SELECT table_schema, table_name 
            FROM information_schema.tables 
            WHERE table_schema NOT IN ('information_schema', 'pg_catalog') 
            AND table_type = 'BASE TABLE';
          `);

          // Format tabel: hilangkan "public." jika ada
          allTables[`${name}_${dbName}`] = tableResult.rows.map((row) =>
            row.table_schema === "public" ? row.table_name : `${row.table_schema}.${row.table_name}`
          );

          // Tutup koneksi database untuk menghindari kebocoran
          await dbPool.end();
        }
      } catch (error) {
        console.error(`Error fetching data from ${name}:`, error);
        // Lanjutkan ke database berikutnya jika ada error
        continue;
      }
    }

    res.status(200).json({ 
      databases: allDatabases, 
      tables: allTables 
    });
  } catch (error) {
    console.error("Error fetching database or tables:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
}
