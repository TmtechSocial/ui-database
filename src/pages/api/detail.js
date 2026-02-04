// pages/api/detail.js
import { Pool } from "pg";

// Function untuk mendapatkan konfigurasi database berdasarkan ketersediaan database dan tabel
async function getDatabaseConfig(database, table) {
  // Konfigurasi untuk pool 1
  const config1 = {
    user: process.env.PG_USER,
    host: process.env.PG_HOST,
    database: database,
    password: process.env.PG_PASSWORD,
    port: process.env.PG_PORT,
  };

  // Konfigurasi untuk pool 2
  const config2 = {
    user: process.env.PG_USER,
    host: process.env.PG_HOST, 
    database: database,
    password: process.env.PG_PASSWORD1,
    port: process.env.PG_PORT1,
  };

  // Cek apakah database dan tabel ada di pool 1
  try {
    const testPool1 = new Pool(config1);
    
    // Cek koneksi database
    await testPool1.query('SELECT 1');
    
    // Cek keberadaan tabel
    const tableCheckQuery = `
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = $1
      );
    `;
    const tableResult = await testPool1.query(tableCheckQuery, [table]);
    
    await testPool1.end();
    
    // Jika tabel ditemukan, gunakan pool 1
    if (tableResult.rows[0].exists) {
      console.log(`Database ${database} dan tabel ${table} ditemukan di pool 1`);
      return config1;
    } else {
      console.log(`Database ${database} ditemukan di pool 1, tapi tabel ${table} tidak ada. Mencoba pool 2...`);
      throw new Error('Table not found in pool 1');
    }
    
  } catch (error) {
    console.log(`Database ${database} atau tabel ${table} tidak ditemukan di pool 1, mencoba pool 2...`);
    
    // Jika tidak ada di pool 1, coba pool 2
    try {
      const testPool2 = new Pool(config2);
      
      // Cek koneksi database
      await testPool2.query('SELECT 1');
      
      // Cek keberadaan tabel
      const tableCheckQuery = `
        SELECT EXISTS (
          SELECT FROM information_schema.tables 
          WHERE table_schema = 'public' 
          AND table_name = $1
        );
      `;
      const tableResult = await testPool2.query(tableCheckQuery, [table]);
      
      await testPool2.end();
      
      // Jika tabel ditemukan, gunakan pool 2
      if (tableResult.rows[0].exists) {
        console.log(`Database ${database} dan tabel ${table} ditemukan di pool 2`);
        return config2;
      } else {
        console.error(`Tabel ${table} tidak ditemukan di database ${database} pada kedua pool`);
        // Kembalikan config1 sebagai default jika tabel tidak ditemukan di kedua pool
        return config1;
      }
      
    } catch (error2) {
      console.error(`Database ${database} tidak ditemukan di kedua pool`);
      // Kembalikan config1 sebagai default jika kedua pool gagal
      return config1;
    }
  }
}

export default async function handler(req, res) {
  if (req.method === "GET") {
    const { database, table, column, value } = req.query; // Mengambil nama database dan tabel dari query parameter

    // Validasi nama tabel
    if (!table ) {
      return res.status(400).json({ error: "Parameter table tidak valid" });
    }

    const pool = new Pool(await getDatabaseConfig(database, table));

    try {
      // Query untuk mendapatkan nama kolom dari tabel
      const columnsQuery = `SELECT column_name FROM information_schema.columns WHERE table_name = $1`;
      const columnsResult = await pool.query(columnsQuery, [table]);

      // Query untuk mengambil data dari tabel
      const dataQuery = `SELECT * FROM ${table} WHERE ${column} = $1`;
      const dataResult = await pool.query(dataQuery, [value]);

      // Ambil nama kolom
      const columns = columnsResult.rows.map(row => row.column_name);

      // Kirimkan hasil data dan nama kolom sebagai respons JSON
      res.status(200).json({ columns, data: dataResult.rows });
    } catch (error) {
      // Tangani error jika query gagal
      console.error(error);
      res.status(500).json({ error: "Terjadi kesalahan pada server" });
    } finally {
      // Menutup koneksi pool
      pool.end();
    }
  } else {
    // Jika method selain GET
    res.status(405).json({ error: "Method tidak diizinkan" });
  }
}
