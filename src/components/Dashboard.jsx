import React, { useState, useEffect, useMemo } from 'react';

const Dashboard = () => {
    const [trips, setTrips] = useState([]);
    const [activeTripId, setActiveTripId] = useState(null);
    const API_BASE = 'http://localhost:5000/api';

    // Fetch all trips on load
    useEffect(() => {
        fetch(`${API_BASE}/trips`)
            .then(res => res.json())
            .then(data => {
                // Backend returns array of trips. 
                // Ensure they have participants/expenses arrays if missing, though backend schema suggests they might be missing in summary view.
                // We will init them as empty.
                const hydrated = data.map(t => ({ ...t, participants: t.participants || [], expenses: t.expenses || [] }));
                setTrips(hydrated);
            })
            .catch(err => console.error("Error fetching trips:", err));
    }, []);

    // Fetch full trip details when activeTripId changes
    useEffect(() => {
        if (!activeTripId) return;

        fetch(`${API_BASE}/trips/${activeTripId}`)
            .then(res => res.json())
            .then(detailedTrip => {
                setTrips(prevTrips => prevTrips.map(t =>
                    t.id === activeTripId ? detailedTrip : t
                ));
            })
            .catch(err => console.error("Error fetching trip details:", err));
    }, [activeTripId]);

    // Create Trip Form State
    const [newTripName, setNewTripName] = useState('');
    const [newTripCurrency, setNewTripCurrency] = useState('USD');

    // Participant Form State
    const [participantName, setParticipantName] = useState('');

    // Expense Form State
    const [expenseDescription, setExpenseDescription] = useState('');
    const [expenseAmount, setExpenseAmount] = useState('');
    const [expensePaidBy, setExpensePaidBy] = useState('');
    const [expenseCategory, setExpenseCategory] = useState('');

    const activeTrip = useMemo(() => {
        return trips.find(t => t.id === activeTripId) || null;
    }, [trips, activeTripId]);

    // Helpers
    const formatMoney = (value, currencyProp) => {
        const currency = currencyProp || (activeTrip ? activeTrip.currency : 'USD');
        const num = Number(value) || 0;
        return num.toFixed(2) + ' ' + currency;
    };

    const computeBalances = () => {
        if (!activeTrip) {
            return { peopleCount: 0, totalSpent: 0, perPerson: 0, rows: [] };
        }
        const trip = activeTrip;
        const peopleCount = trip.participants.length;
        const totalSpent = trip.expenses.reduce((sum, e) => sum + e.amount, 0);
        const perPerson = peopleCount > 0 ? totalSpent / peopleCount : 0;

        const rows = trip.participants.map(p => {
            const paidTotal = trip.expenses
                .filter(e => e.paidBy === p.id)
                .reduce((sum, e) => sum + e.amount, 0);
            const shouldPay = perPerson;
            const balance = paidTotal - shouldPay;
            return { id: p.id, name: p.name, paidTotal, shouldPay, balance };
        });

        return { peopleCount, totalSpent, perPerson, rows };
    };

    const balanceData = useMemo(() => computeBalances(), [activeTrip]);

    // Handlers
    const handleCreateTrip = (e) => {
        e.preventDefault();
        if (!newTripName.trim()) return;

        const payload = {
            name: newTripName.trim(),
            currency: newTripCurrency.trim() || 'USD'
        };

        fetch(`${API_BASE}/trips`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        })
            .then(res => res.json())
            .then(newTrip => {
                // New trip comes back with id.
                const tripWithFields = { ...newTrip, participants: [], expenses: [] };
                setTrips([...trips, tripWithFields]);
                setActiveTripId(newTrip.id);
                setNewTripName('');
            })
            .catch(err => console.error("Error creating trip:", err));
    };

    const handleUpdateCurrency = (e) => {
        const val = e.target.value;
        if (!activeTrip) return;

        const updatedTrips = trips.map(t => {
            if (t.id === activeTripId) {
                return { ...t, currency: val };
            }
            return t;
        });
        setTrips(updatedTrips);
    };

    const handleAddParticipant = (e) => {
        e.preventDefault();
        if (!activeTrip || !participantName.trim()) return;

        const payload = {
            trip_id: activeTrip.id,
            name: participantName.trim()
        };

        fetch(`${API_BASE}/participants`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        })
            .then(res => res.json())
            .then(newP => {
                // Backend returns { id, trip_id, name }
                const updatedTrips = trips.map(t => {
                    if (t.id === activeTripId) {
                        return { ...t, participants: [...t.participants, newP] };
                    }
                    return t;
                });
                setTrips(updatedTrips);
                setParticipantName('');
            })
            .catch(err => console.error("Error adding participant:", err));
    };

    const handleRemoveParticipant = (participantId) => {
        if (!activeTrip) return;
        const updatedTrips = trips.map(t => {
            if (t.id === activeTripId) {
                // Remove expenses paid by this person
                const filteredExpenses = t.expenses.filter(e => e.paidBy !== participantId);
                const filteredParticipants = t.participants.filter(p => p.id !== participantId);
                return { ...t, expenses: filteredExpenses, participants: filteredParticipants };
            }
            return t;
        });
        setTrips(updatedTrips);
    };

    const handleAddExpense = (e) => {
        e.preventDefault();
        if (!activeTrip || !expenseDescription.trim() || !expenseAmount || !expensePaidBy) return;

        const payload = {
            trip_id: activeTrip.id,
            description: expenseDescription.trim(),
            amount: Number(expenseAmount),
            paid_by: expensePaidBy, // Backend expects paid_by
            category: expenseCategory.trim()
        };

        fetch(`${API_BASE}/expenses`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        })
            .then(res => res.json())
            .then(newE => {
                // Normalize backend response to frontend prop names if needed
                // Frontend uses paidBy, backend returns paid_by.
                // We should map it or update frontend to use paid_by consistently.
                // Let's map it here to match existing frontend code structure.
                const mappedExpense = {
                    id: newE.id,
                    description: newE.description,
                    amount: Number(newE.amount),
                    paidBy: newE.paid_by,
                    category: newE.category
                };

                const updatedTrips = trips.map(t => {
                    if (t.id === activeTripId) {
                        return { ...t, expenses: [...t.expenses, mappedExpense] };
                    }
                    return t;
                });
                setTrips(updatedTrips);
                setExpenseDescription('');
                setExpenseAmount('');
                setExpenseCategory('');
            })
            .catch(err => console.error("Error adding expense:", err));
    };

    const handleRemoveExpense = (expenseId) => {
        if (!activeTrip) return;
        const updatedTrips = trips.map(t => {
            if (t.id === activeTripId) {
                return { ...t, expenses: t.expenses.filter(e => e.id !== expenseId) };
            }
            return t;
        });
        setTrips(updatedTrips);
    };

    const nowTime = new Date().toLocaleTimeString();

    return (
        <section id="app">
            <div className="container py-4 py-md-5">
                {/* HEADER */}
                <div className="text-center mb-4">
                    <h1 className="fw-bold text-light mb-1">
                        <span className="logo-accent">TravelFund</span>
                    </h1>
                    <p className="text-secondary mb-1">
                        Group Travel Budget & Expense Manager
                    </p>
                    <span className="badge badge-soft rounded-pill small">
                        React • Bootstrap • JavaScript
                    </span>
                </div>

                <div className="row g-4">
                    {/* LEFT: Trip Management & Summary */}
                    <div className="col-lg-4">
                        {/* Create Trip */}
                        <div className="card mb-4">
                            <div className="card-header">
                                <span className="fw-semibold text-light">Create Trip</span>
                            </div>
                            <div className="card-body">
                                <form id="tripCreateForm" className="mb-3" onSubmit={handleCreateTrip}>
                                    <div className="mb-2">
                                        <label className="form-label">Trip Name</label>
                                        <input
                                            type="text"
                                            className="form-control form-control-sm"
                                            placeholder="Dubai Squad Getaway"
                                            required
                                            value={newTripName}
                                            onChange={(e) => setNewTripName(e.target.value)}
                                        />
                                    </div>
                                    <div className="mb-2">
                                        <label className="form-label">Currency</label>
                                        <input
                                            type="text"
                                            className="form-control form-control-sm"
                                            required
                                            value={newTripCurrency}
                                            onChange={(e) => setNewTripCurrency(e.target.value)}
                                        />
                                    </div>
                                    <button type="submit" className="btn btn-primary btn-sm w-100">
                                        + Create Trip
                                    </button>
                                </form>

                                {/* Trip List */}
                                <h6 className="text-secondary text-uppercase small mb-2">
                                    Your Trips
                                </h6>
                                <ul id="tripList" className="list-group list-group-flush small">
                                    {trips.length === 0 ? (
                                        <li className="list-group-item bg-transparent text-secondary border-0 p-0">
                                            No trips yet – create one above.
                                        </li>
                                    ) : (
                                        trips.map(trip => {
                                            const tSpent = trip.expenses.reduce((sum, e) => sum + e.amount, 0);
                                            return (
                                                <li
                                                    key={trip.id}
                                                    className={`list-group-item list-group-item-action bg-transparent text-light border-secondary small d-flex justify-content-between align-items-center ${trip.id === activeTripId ? 'active-trip' : ''}`}
                                                    style={{ cursor: 'pointer' }}
                                                    onClick={() => setActiveTripId(trip.id)}
                                                >
                                                    <span>{trip.name}</span>
                                                    <span className="text-secondary">{tSpent.toFixed(2)} {trip.currency}</span>
                                                </li>
                                            );
                                        })
                                    )}
                                </ul>
                            </div>
                        </div>

                        {/* Active Trip Summary */}
                        <div className="card">
                            <div className="card-header d-flex justify-content-between align-items-center">
                                <div>
                                    <span className="fw-semibold text-light d-block">Active Trip</span>
                                    <small id="activeTripName" className="text-secondary">
                                        {activeTrip ? activeTrip.name : 'None selected'}
                                    </small>
                                </div>
                                <button
                                    id="openSettlementBtn"
                                    type="button"
                                    className="btn btn-outline-light btn-sm"
                                    disabled={!activeTrip}
                                    data-bs-toggle="modal"
                                    data-bs-target="#settlementModal"
                                >
                                    View Summary
                                </button>
                            </div>
                            <div className="card-body">
                                {/* Trip Settings */}
                                <form className="mb-3">
                                    <div className="mb-2">
                                        <label className="form-label">Currency</label>
                                        <input
                                            type="text"
                                            className="form-control form-control-sm"
                                            disabled={!activeTrip}
                                            value={activeTrip ? activeTrip.currency : ''}
                                            onChange={handleUpdateCurrency}
                                        />
                                    </div>
                                </form>

                                {/* Trip Expense Overview */}
                                <div className="mb-3">
                                    <div className="d-flex justify-content-between small mb-1">
                                        <span>Total Trip Expense</span>
                                        <span>{formatMoney(balanceData.totalSpent)}</span>
                                    </div>
                                    <div className="d-flex justify-content-between small">
                                        <span>Number of Expense Entries</span>
                                        <span>{activeTrip ? activeTrip.expenses.length : 0}</span>
                                    </div>
                                </div>

                                {/* Per Person Stats */}
                                <div>
                                    <h6 className="text-secondary text-uppercase small mb-2">
                                        Per Person (Equal Split)
                                    </h6>
                                    <ul className="list-unstyled small mb-0">
                                        <li className="d-flex justify-content-between">
                                            <span>People in trip:</span>
                                            <span>{balanceData.peopleCount}</span>
                                        </li>
                                        <li className="d-flex justify-content-between">
                                            <span>Per person share:</span>
                                            <span>{formatMoney(balanceData.perPerson)}</span>
                                        </li>
                                        <li className="d-flex justify-content-between">
                                            <span>Last updated:</span>
                                            <span>{activeTrip ? nowTime : '–'}</span>
                                        </li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* RIGHT: Participants & Expenses */}
                    <div className="col-lg-8">
                        {/* Participants */}
                        <div className="card mb-4">
                            <div className="card-header d-flex justify-content-between align-items-center">
                                <span className="fw-semibold text-light">Participants</span>
                                <small className="text-secondary">
                                    Add your friends / group members (per active trip)
                                </small>
                            </div>
                            <div className="card-body">
                                <form id="participantForm" className="row g-2 align-items-end mb-3" onSubmit={handleAddParticipant}>
                                    <div className="col-sm-8 col-md-9">
                                        <label className="form-label">Name</label>
                                        <input
                                            type="text"
                                            className="form-control form-control-sm"
                                            placeholder="Ali, Sara, John..."
                                            disabled={!activeTrip}
                                            required
                                            value={participantName}
                                            onChange={(e) => setParticipantName(e.target.value)}
                                        />
                                    </div>
                                    <div className="col-sm-4 col-md-3">
                                        <button type="submit" className="btn btn-primary btn-sm w-100" disabled={!activeTrip}>
                                            + Add
                                        </button>
                                    </div>
                                </form>

                                {/* Participants List */}
                                <div className="table-responsive">
                                    <table className="table table-sm table-dark align-middle mb-0">
                                        <thead>
                                            <tr>
                                                <th style={{ width: '40%' }}>Name</th>
                                                <th className="text-end">Paid Total</th>
                                                <th className="text-end">Balance</th>
                                                <th className="text-end">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {!activeTrip ? (
                                                <tr>
                                                    <td colSpan="4" className="text-center text-secondary small">
                                                        Create and select a trip to add participants.
                                                    </td>
                                                </tr>
                                            ) : activeTrip.participants.length === 0 ? (
                                                <tr>
                                                    <td colSpan="4" className="text-center text-secondary small">
                                                        No participants yet – add your first traveler above.
                                                    </td>
                                                </tr>
                                            ) : (
                                                balanceData.rows.map(row => (
                                                    <tr key={row.id}>
                                                        <td>{row.name}</td>
                                                        <td className="text-end">{formatMoney(row.paidTotal)}</td>
                                                        <td className={`text-end ${row.balance >= 0 ? 'text-money-positive' : 'text-money-negative'}`}>
                                                            {row.balance >= 0 ? '+' : ''}{formatMoney(row.balance)}
                                                        </td>
                                                        <td className="text-end">
                                                            <button
                                                                className="btn btn-outline-danger btn-sm"
                                                                onClick={() => handleRemoveParticipant(row.id)}
                                                            >
                                                                Remove
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>

                        {/* Expenses */}
                        <div className="card">
                            <div className="card-header d-flex justify-content-between align-items-center">
                                <span className="fw-semibold text-light">Expenses</span>
                                <small className="text-secondary">
                                    Track who paid for what (per active trip)
                                </small>
                            </div>
                            <div className="card-body">
                                <form id="expenseForm" className="row g-2 align-items-end mb-3" onSubmit={handleAddExpense}>
                                    <div className="col-md-4">
                                        <label className="form-label">Description</label>
                                        <input
                                            type="text"
                                            className="form-control form-control-sm"
                                            placeholder="Hotel, Food, Fuel..."
                                            disabled={!activeTrip}
                                            required
                                            value={expenseDescription}
                                            onChange={(e) => setExpenseDescription(e.target.value)}
                                        />
                                    </div>
                                    <div className="col-md-2">
                                        <label className="form-label">Amount</label>
                                        <input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            className="form-control form-control-sm"
                                            placeholder="0"
                                            disabled={!activeTrip}
                                            required
                                            value={expenseAmount}
                                            onChange={(e) => setExpenseAmount(e.target.value)}
                                        />
                                    </div>
                                    <div className="col-md-3">
                                        <label className="form-label">Paid by</label>
                                        <select
                                            className="form-select form-select-sm"
                                            disabled={!activeTrip}
                                            required
                                            value={expensePaidBy}
                                            onChange={(e) => setExpensePaidBy(e.target.value)}
                                        >
                                            <option value="">Select person…</option>
                                            {activeTrip && activeTrip.participants.map(p => (
                                                <option key={p.id} value={p.id}>{p.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="col-md-3">
                                        <label className="form-label">Category</label>
                                        <input
                                            type="text"
                                            className="form-control form-control-sm"
                                            placeholder="Transport, Food..."
                                            disabled={!activeTrip}
                                            value={expenseCategory}
                                            onChange={(e) => setExpenseCategory(e.target.value)}
                                        />
                                    </div>
                                    <div className="col-12 mt-2 d-flex justify-content-end">
                                        <button type="submit" className="btn btn-success btn-sm" disabled={!activeTrip}>
                                            + Add Expense
                                        </button>
                                    </div>
                                </form>

                                {/* Expenses Table */}
                                <div className="table-responsive">
                                    <table className="table table-sm table-dark align-middle mb-0">
                                        <thead>
                                            <tr>
                                                <th>Description</th>
                                                <th className="text-end">Amount</th>
                                                <th>Paid By</th>
                                                <th>Category</th>
                                                <th className="text-end">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {!activeTrip ? (
                                                <tr>
                                                    <td colSpan="5" className="text-center text-secondary small">
                                                        Create and select a trip to add expenses.
                                                    </td>
                                                </tr>
                                            ) : activeTrip.expenses.length === 0 ? (
                                                <tr>
                                                    <td colSpan="5" className="text-center text-secondary small">
                                                        No expenses yet – add your first expense above.
                                                    </td>
                                                </tr>
                                            ) : (
                                                activeTrip.expenses.map(e => {
                                                    const payer = activeTrip.participants.find(p => p.id === e.paidBy);
                                                    return (
                                                        <tr key={e.id}>
                                                            <td>{e.description}</td>
                                                            <td className="text-end">{formatMoney(e.amount)}</td>
                                                            <td>{payer ? payer.name : 'Unknown'}</td>
                                                            <td>{e.category || '-'}</td>
                                                            <td className="text-end">
                                                                <button
                                                                    className="btn btn-outline-danger btn-sm"
                                                                    onClick={() => handleRemoveExpense(e.id)}
                                                                >
                                                                    Delete
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    );
                                                })
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* POPUP: Settlement / Summary Modal */}
            <div className="modal fade" id="settlementModal" tabIndex="-1" aria-labelledby="settlementModalLabel" aria-hidden="true">
                <div className="modal-dialog modal-lg modal-dialog-centered">
                    <div className="modal-content bg-dark text-light">
                        <div className="modal-header">
                            <h5 className="modal-title" id="settlementModalLabel">
                                Trip Settlement Summary
                            </h5>
                            <button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
                        </div>
                        <div className="modal-body">
                            <p className="small text-secondary mb-2">
                                Each person's fair share is calculated as: <code>total trip cost ÷ number of participants</code>.
                            </p>
                            <div className="table-responsive mb-2">
                                <table className="table table-sm table-dark align-middle mb-0">
                                    <thead>
                                        <tr>
                                            <th>Name</th>
                                            <th className="text-end">Paid</th>
                                            <th className="text-end">Should Pay</th>
                                            <th className="text-end">Balance</th>
                                        </tr>
                                    </thead>
                                    <tbody id="settlementTableBody">
                                        {!activeTrip || activeTrip.participants.length === 0 ? (
                                            <tr>
                                                <td colSpan="4" className="text-center text-secondary small">
                                                    No data yet – add participants and expenses first.
                                                </td>
                                            </tr>
                                        ) : (
                                            balanceData.rows.map(row => (
                                                <tr key={row.id}>
                                                    <td>{row.name}</td>
                                                    <td className="text-end">{formatMoney(row.paidTotal)}</td>
                                                    <td className="text-end">{formatMoney(row.shouldPay)}</td>
                                                    <td className={`text-end ${row.balance >= 0 ? 'text-money-positive' : 'text-money-negative'}`}>
                                                        {row.balance >= 0 ? '+' : ''}{formatMoney(row.balance)}
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                            <p className="small mb-0">
                                <span className="text-money-positive">Positive balance</span> = this person should receive money. <br />
                                <span className="text-money-negative">Negative balance</span> = this person should pay into the group.
                            </p>
                        </div>
                        <div className="modal-footer">
                            <button type="button" className="btn btn-outline-light btn-sm" data-bs-dismiss="modal">
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Dashboard;
