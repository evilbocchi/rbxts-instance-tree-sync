#!/usr/bin/env node
import express from 'express';
import fs from 'fs';

const app = express();
const PORT = 3000;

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
