// DB Health Check
const http = require('http');

function makeRequest(options, data) {
    return new Promise((resolve, reject) => {
        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => resolve(JSON.parse(body)));
        });
        req.on('error', (e) => reject(e));
        if (data) {
            req.write(JSON.stringify(data));
        }
        req.end();
    });
}

async function test() {
    try {
        console.log('1. Creating a new trip...');
        const newTrip = await makeRequest({
            hostname: 'localhost',
            port: 5000,
            path: '/api/trips',
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        }, { name: 'Persistence Test Trip', currency: 'EUR' });
        console.log('   Response:', newTrip);

        if (!newTrip.id) throw new Error('Failed to create trip');

        console.log('\n2. Fetching all trips to verify storage...');
        const trips = await makeRequest({
            hostname: 'localhost',
            port: 5000,
            path: '/api/trips',
            method: 'GET'
        });

        const savedTrip = trips.find(t => t.id === newTrip.id);
        if (savedTrip) {
            console.log('   SUCCESS: Found the trip in the database!');
            console.log('   Trip Details:', savedTrip);
        } else {
            console.error('   FAILURE: Trip was not found in the list.');
        }

    } catch (error) {
        console.error('Test failed:', error.message);
        console.log('Make sure the server is running (npm run dev).');
    }
}

test();
