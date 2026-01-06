const http = require('http');

function makeRequest(path, method, data) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 5000,
            path: path,
            method: method,
            headers: {
                'Content-Type': 'application/json'
            }
        };

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', chunk => body += chunk);
            res.on('end', () => {
                try {
                    const parsed = JSON.parse(body);
                    if (res.statusCode >= 200 && res.statusCode < 300) {
                        resolve(parsed);
                    } else {
                        reject(new Error(`Request failed with status ${res.statusCode}: ${JSON.stringify(parsed)}`));
                    }
                } catch (e) {
                    reject(e);
                }
            });
        });

        req.on('error', reject);

        if (data) {
            req.write(JSON.stringify(data));
        }
        req.end();
    });
}

async function seed() {
    try {
        console.log('Seeding database...');

        // 1. Create Trip
        console.log('Creating Trip...');
        const trip = await makeRequest('/api/trips', 'POST', {
            name: 'Paris Vacation',
            currency: 'EUR'
        });
        console.log('Trip created:', trip);

        // 2. Create Participants
        console.log('Adding Participants...');
        const p1 = await makeRequest('/api/participants', 'POST', {
            trip_id: trip.id,
            name: 'Alice'
        });
        const p2 = await makeRequest('/api/participants', 'POST', {
            trip_id: trip.id,
            name: 'Bob'
        });
        console.log('Participants added:', p1.name, p2.name);

        // 3. Create Expenses
        console.log('Adding Expenses...');
        await makeRequest('/api/expenses', 'POST', {
            trip_id: trip.id,
            description: 'Hotel',
            amount: 500,
            paid_by: p1.id,
            category: 'Accommodation'
        });

        await makeRequest('/api/expenses', 'POST', {
            trip_id: trip.id,
            description: 'Dinner',
            amount: 120,
            paid_by: p2.id,
            category: 'Food'
        });

        console.log('Expenses added.');
        console.log('Seed completed successfully!');

    } catch (err) {
        console.error('Seeding failed:', err.message);
    }
}

seed();
