import pkg from 'pg';
const { Pool } = pkg;

const pool = new Pool({
  host: "db",
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD, 
  database: "postgres",   
  port: process.env.DB_PORT     
});

const checkStatus = async() => {
    try {
      await pool.query('SELECT 1');
      return true;
    } catch(error){
        console.error(error);
        return false;
    }
}

const transaction = async (callback) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

export const db = {
  query: (text, params) => pool.query(text, params),
  transaction,
  checkStatus: checkStatus()
};