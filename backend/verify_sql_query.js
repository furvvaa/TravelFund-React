const db = require('./db');
const util = require('util');

db.query = util.promisify(db.query);

async function testQuery() {
    const sql = `
        SELECT 
            t.name AS Trip, 
            p.name AS Paid_By, 
            e.description AS Description, 
            e.amount AS Cost, 
            t.currency AS Currency
        FROM expenses e
        JOIN trips t ON e.trip_id = t.id
        JOIN participants p ON e.paid_by = p.id;
    `;

    try {
        console.log('Running Query:');
        console.log(sql);
        console.log('---------------------------------------------------');

        const results = await db.query(sql);

        console.log('Query Results:');
        console.table(results);
        process.exit(0);
    } catch (err) {
        console.error('Query Failed:', err.message);
        process.exit(1);
    }
}

testQuery();
