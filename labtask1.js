const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();
const port = 3000;

// Custom middleware to log requests with timestamp
const loggerWithTimestamp = (req, res, next) => {
    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] ${req.method} ${req.url}\n`;
    
    // Log to console
    console.log(logMessage.trim());
    
    // Append to file
    const logFilePath = path.join(__dirname, 'requests.log');
    fs.appendFile(logFilePath, logMessage, (err) => {
        if (err) {
            console.error('Error writing to log file:', err);
        }
    });
    
    next();
};

// Use the middleware for all routes
app.use(loggerWithTimestamp);

// Sample routes
app.get('/', (req, res) => {
    res.send('Home Page');
});

app.get('/about', (req, res) => {
    res.send('About Page');
});

app.get('/contact', (req, res) => {
    res.send('Contact Page');
});

app.post('/data', (req, res) => {
    res.send('Data received');
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
    console.log(`Logs will be written to ${path.join(__dirname, 'requests.log')}`);
});