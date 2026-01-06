const http = require('http');
const db = require('./db');
const util = require('util');

db.query = util.promisify(db.query);

function postParticipant(tripId, name) {
    return new Promise((resolve, reject) => {
        const data = JSON.stringify({ trip_id: tripId, name: name });
        const options = {
            hostname: 'localhost',
            port: 5000,
            path: '/api/participants',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': data.length
            }
        };

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', chunk => body += chunk);
            res.on('end', () => resolve(JSON.parse(body)));
        });

        req.on('error', reject);
        req.write(data);
        req.end();
    });
}

async function debugWithVerification() {
    try {
        console.log('1. Attempting to add participant "Charlie" to Trip 3...');
        const result = await postParticipant(3, 'Charlie');
        console.log('API Response:', result);

        console.log('\n2. Verifying directly in Database (participants table)...');
        const rows = await db.query('SELECT * FROM participants WHERE name = "Charlie"');
        console.table(rows);

        if (rows.length > 0) {
            console.log('SUCCESS: "Charlie" is definitely in the participants table.');
        } else {
            console.log('FAILURE: "Charlie" was not found in the table.');
        }

        process.exit(0);
    } catch (err) {
        console.error('Error:', err);
        process.exit(1);
    }
}

debugWithVerification();
