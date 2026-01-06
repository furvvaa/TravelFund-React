const db = require('./db');
const util = require('util');

db.query = util.promisify(db.query);

async function checkSpecificTrips() {
    try {
        console.log('Checking for trips seen in your screenshot: "haseeb", "dubai", "hello"...\n');

        const sql = 'SELECT * FROM trips WHERE name IN ("haseeb", "dubai", "hello")';
        const rows = await db.query(sql);

        if (rows.length > 0) {
            console.log('FOUND these trips in the database:');
            console.table(rows);
        } else {
            console.log('NOT FOUND. These trips are NOT in the database.');
            console.log('This means your frontend is likely not connected to this backend, or using local storage.');
        }

        // Also list ALL trips just in case
        console.log('\n--- ALL TRIPS IN DB ---');
        const allTrips = await db.query('SELECT * FROM trips');
        console.table(allTrips);

        process.exit(0);
    } catch (err) {
        console.error('Error:', err);
        process.exit(1);
    }
}

checkSpecificTrips();
