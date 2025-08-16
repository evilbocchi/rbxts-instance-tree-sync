#!/usr/bin/env node

import express from 'express';
import fs from 'fs';
import signale from 'signale';


// Show help menu if --help is present
if (process.argv.includes('--help')) {
    signale.info('Usage: npx rbxtsits [PORT]');
    signale.info('Options:');
    signale.info('  [PORT]         Set the port to listen on (default: 28354)');
    signale.info('  --help         Show this help menu');
    signale.info('  PORT env var   Set the port using the PORT environment variable');
    process.exit(0);
}

const app = express();
// Allow port to be set via env or command line argument
const PORT = process.env.PORT || process.argv[2] || 28354;

// GET /write?text=yourstring
app.get('/write', (req, res) => {
    const text = req.query.text;
    if (typeof text !== 'string') {
        return res.status(400).send('Missing or invalid "text" query parameter.');
    }
    fs.writeFile('output.txt', text, (err) => {
        if (err) {
            return res.status(500).send('Failed to write to file.');
        }
        res.send('Text written to output.txt');
    });
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
