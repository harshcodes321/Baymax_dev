require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const { Pool } = require('pg');
const pool = new Pool({
  user: process.env.DB_USER, host: process.env.DB_HOST,
  database: process.env.DB_NAME, password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT, ssl: false,
});

pool.query(`
  SELECT conname, pg_get_constraintdef(oid) as def
  FROM pg_constraint
  WHERE conrelid = 'emergency_cases'::regclass
`).then(r => {
  console.log('\n📋 Constraints on emergency_cases:');
  r.rows.forEach(row => console.log(`  [${row.conname}]: ${row.def}`));
}).catch(e => console.error('Error:', e.message)).finally(() => pool.end());
