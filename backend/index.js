require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data', 'alerts.json');

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Logger Middleware
const requestLogger = (req, res, next) => {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${req.method} ${req.url}`);
    next();
};
app.use(requestLogger);

// Helper functions for data persistence
const readData = () => {
    try {
        if (!fs.existsSync(DATA_FILE)) {
            // Create file if it doesn't exist
            if (!fs.existsSync(path.dirname(DATA_FILE))) {
                fs.mkdirSync(path.dirname(DATA_FILE));
            }
            fs.writeFileSync(DATA_FILE, '[]');
            return [];
        }
        const data = fs.readFileSync(DATA_FILE, 'utf8');
        return JSON.parse(data || '[]');
    } catch (err) {
        console.error("Error reading data:", err);
        return [];
    }
};

const writeData = (data) => {
    try {
        fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
    } catch (err) {
        console.error("Error writing data:", err);
        throw new Error("Data storage error");
    }
};

// Validation Helper
const validateAlert = (data, isUpdate = false) => {
    const errors = [];
    const { country, city, visaType, status } = data;

    if (!isUpdate || country !== undefined) {
        if (!country || typeof country !== 'string' || country.trim() === '') {
            errors.push('Country must be a non-empty string');
        }
    }
    if (!isUpdate || city !== undefined) {
        if (!city || typeof city !== 'string' || city.trim() === '') {
            errors.push('City must be a non-empty string');
        }
    }
    if (!isUpdate || visaType !== undefined) {
        const validTypes = ['Tourist', 'Business', 'Student'];
        if (!validTypes.includes(visaType)) {
            errors.push(`Visa Type must be one of: ${validTypes.join(', ')}`);
        }
    }
    if (!isUpdate || status !== undefined) {
        const validStatuses = ['Active', 'Booked', 'Expired'];
        // Default status is Active if missing on create, but if present must be valid
        if (status && !validStatuses.includes(status)) {
            errors.push(`Status must be one of: ${validStatuses.join(', ')}`);
        }
    }

    return errors;
};

// Routes

// GET /alerts - Get all alerts, filter by country or status, optional pagination
app.get('/alerts', (req, res, next) => {
    try {
        let alerts = readData();
        const { country, status, page, limit } = req.query;

        // Filtering
        if (country) {
            alerts = alerts.filter(a => a.country.toLowerCase() === country.toLowerCase());
        }
        if (status) {
            alerts = alerts.filter(a => a.status.toLowerCase() === status.toLowerCase());
        }

        // Pagination Logic
        // Only paginate if page or limit is explicitly provided to maintain backward compatibility for frontend
        if (page || limit) {
            const pageNum = parseInt(page) || 1;
            const limitNum = parseInt(limit) || 5;
            const startIndex = (pageNum - 1) * limitNum;
            const endIndex = startIndex + limitNum;
            const paginatedResults = alerts.slice(startIndex, endIndex);

            return res.json({
                data: paginatedResults,
                meta: {
                    total: alerts.length,
                    page: pageNum,
                    limit: limitNum,
                    totalPages: Math.ceil(alerts.length / limitNum)
                }
            });
        }

        // Default behavior (Legacy Support): Return flat array
        res.json(alerts);
    } catch (err) {
        next(err);
    }
});

// POST /alerts - Create a new alert
app.post('/alerts', (req, res, next) => {
    try {
        const errors = validateAlert(req.body);
        if (errors.length > 0) {
            return res.status(400).json({ error: errors.join('; ') });
        }

        const { country, city, visaType, status } = req.body;
        const alerts = readData();
        const newAlert = {
            id: Date.now().toString(),
            country,
            city,
            visaType,
            status: status || 'Active',
            createdAt: new Date().toISOString()
        };

        alerts.push(newAlert);
        writeData(alerts);

        res.status(201).json(newAlert);
    } catch (err) {
        next(err);
    }
});

// PUT /alerts/:id - Update alert status
app.put('/alerts/:id', (req, res, next) => {
    try {
        const { id } = req.params;
        const errors = validateAlert(req.body, true); // true for partial update check logic if needed, though here we mostly check status
        if (errors.length > 0) {
            return res.status(400).json({ error: errors.join('; ') });
        }

        let alerts = readData();
        const index = alerts.findIndex(a => a.id === id);

        if (index === -1) {
            const err = new Error('Alert not found');
            err.statusCode = 404;
            throw err;
        }

        // Update fields if present
        if (req.body.status) alerts[index].status = req.body.status;
        if (req.body.country) alerts[index].country = req.body.country;
        if (req.body.city) alerts[index].city = req.body.city;
        if (req.body.visaType) alerts[index].visaType = req.body.visaType;

        writeData(alerts);

        res.json(alerts[index]);
    } catch (err) {
        next(err);
    }
});

// DELETE /alerts/:id - Delete an alert
app.delete('/alerts/:id', (req, res, next) => {
    try {
        const { id } = req.params;
        let alerts = readData();
        const initialLength = alerts.length;

        alerts = alerts.filter(a => a.id !== id);

        if (alerts.length === initialLength) {
            const err = new Error('Alert not found');
            err.statusCode = 404;
            throw err;
        }

        writeData(alerts);
        res.status(204).send(); // No content
    } catch (err) {
        next(err);
    }
});

// Centralized Error Handling
app.use((err, req, res, next) => {
    console.error("Server Error:", err.message);
    const statusCode = err.statusCode || 500;
    res.status(statusCode).json({
        error: statusCode === 500 ? "Internal Server Error" : err.message
    });
});

app.listen(PORT, () => {
    console.log(`Flying Panda Backend running on port ${PORT}`);
});
