const db = require('./db');
const util = require('util');

db.query = util.promisify(db.query);

async function showAllData() {
    try {
        const trips = await db.query('SELECT * FROM trips');
        console.log('\n=== TRIPS TABLE ===');
        console.table(trips);

        const participants = await db.query('SELECT * FROM participants');
        console.log('\n=== PARTICIPANTS TABLE ===');
        console.table(participants);

        const expenses = await db.query('SELECT * FROM expenses');
        console.log('\n=== EXPENSES TABLE ===');
        if (expenses.length > 0) {
            console.table(expenses);
        } else {
            console.log("No expenses found.");
        }

        process.exit(0);
    } catch (err) {
        console.error('Error:', err);
        process.exit(1);
    }
}

showAllData();
