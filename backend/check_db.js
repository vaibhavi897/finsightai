require('dotenv').config();
const mysql = require('mysql2/promise');

async function check() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
  });

  const [users] = await connection.execute('SELECT * FROM users');
  console.log('Users in DB:');
  console.log(users);
  
  const [columns] = await connection.execute('SHOW COLUMNS FROM users');
  console.log('Columns:');
  console.log(columns);
  
  connection.end();
}

check().catch(console.error);
