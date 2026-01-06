const db = require('./db');
const util = require('util');

db.query = util.promisify(db.query);

async function inspectSchema() {
    try {
        console.log('Connecting to database...');

        // 1. List all tables
        const tables = await db.query('SHOW TABLES');
        console.log('\n--- TABLES IN DATABASE ---');
        const tableNames = tables.map(row => Object.values(row)[0]);
        console.log(tableNames);

        // 2. Describe each table
        for (const tableName of tableNames) {
            console.log(`\n--- STRUCTURE OF '${tableName}' ---`);
            const structure = await db.query(`DESCRIBE ${tableName}`);
            // Simplified log for readability
            console.table(structure.map(col => ({
                Field: col.Field,
                Type: col.Type,
                Key: col.Key,
                Extra: col.Extra
            })));
        }

        process.exit(0);
    } catch (err) {
        console.error('Error:', err);
        process.exit(1);
    }
}

inspectSchema();
