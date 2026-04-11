require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const { Pool } = require('pg');
const pool = new Pool({
  user: process.env.DB_USER, host: process.env.DB_HOST,
  database: process.env.DB_NAME, password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT, ssl: false,
});

pool.query(`
  SELECT id, name, email, guardian_phone, student_contact
  FROM users
  WHERE role = 'student'
  ORDER BY id
`).then(r => {
  console.log('\n👨‍🎓 Students in DB:\n');
  r.rows.forEach(row => {
    console.log(`  ID: ${row.id}`);
    console.log(`  Name: ${row.name}`);
    console.log(`  Email: ${row.email}`);
    console.log(`  guardian_phone: ${row.guardian_phone || '❌ NULL (SMS will be skipped!)'}`);
    console.log(`  student_contact: ${row.student_contact || '❌ NULL'}`);
    console.log('  ─────────────────────────────');
  });
}).catch(e => console.error('Error:', e.message)).finally(() => pool.end());
