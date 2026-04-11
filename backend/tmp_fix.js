require('dotenv').config();
const { pool } = require('./src/config/db');
async function fix() {
    try {
        await pool.query("UPDATE users SET guardian_phone = '7498119640' WHERE email = 'codex5622@gmail.com' OR name = 'John'");
        console.log('Fixed users to use 7498119640');
    } catch (e) {
        console.error(e);
    } finally {
        pool.end();
    }
}
fix();
