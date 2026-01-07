// Server Configuration
const express = require('express');
const cors = require('cors');
const db = require('./db');
require('dotenv').config();

const app = express();
// Default port is 5000 if not specified in .env
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Basic route to test server
app.get('/', (req, res) => {
    res.send('TravelFund Backend is running');
});

// --- API ROUTES ---

// 1. Get all trips
app.get('/api/trips', (req, res) => {
    const query = 'SELECT * FROM trips ORDER BY created_at DESC';
    db.query(query, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// 2. Create a new trip
app.post('/api/trips', (req, res) => {
    const { name, currency } = req.body;
    const query = 'INSERT INTO trips (name, currency) VALUES (?, ?)';
    db.query(query, [name, currency], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ id: result.insertId, name, currency, participants: [], expenses: [] });
    });
});

// 3. Get text details (participants and expenses) for a specific trip
// This is a simplified endpoint; in a real app you might want separate endpoints or a join
app.get('/api/trips/:id', (req, res) => {
    const tripId = req.params.id;

    // Using promises or async/await would be cleaner, but using callbacks for simplicity with mysql2 basic
    const tripQuery = 'SELECT * FROM trips WHERE id = ?';
    const participantsQuery = 'SELECT * FROM participants WHERE trip_id = ?';
    const expensesQuery = 'SELECT * FROM expenses WHERE trip_id = ?';

    db.query(tripQuery, [tripId], (err, tripResults) => {
        if (err) return res.status(500).json({ error: err.message });
        if (tripResults.length === 0) return res.status(404).json({ message: 'Trip not found' });

        const trip = tripResults[0];

        db.query(participantsQuery, [tripId], (err, participantResults) => {
            if (err) return res.status(500).json({ error: err.message });
            trip.participants = participantResults;

            db.query(expensesQuery, [tripId], (err, expenseResults) => {
                if (err) return res.status(500).json({ error: err.message });
                trip.expenses = expenseResults;
                res.json(trip);
            });
        });
    });
});

// 4. Add Participant
app.post('/api/participants', (req, res) => {
    const { trip_id, name } = req.body;
    const query = 'INSERT INTO participants (trip_id, name) VALUES (?, ?)';
    db.query(query, [trip_id, name], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ id: result.insertId, trip_id, name });
    });
});

// 5. Add Expense
app.post('/api/expenses', (req, res) => {
    const { trip_id, description, amount, paid_by, category } = req.body;
    const query = 'INSERT INTO expenses (trip_id, description, amount, paid_by, category) VALUES (?, ?, ?, ?, ?)';
    db.query(query, [trip_id, description, amount, paid_by, category], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ id: result.insertId, trip_id, description, amount, paid_by, category });
    });
});


app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
