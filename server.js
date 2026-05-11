require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Textbee API credentials
const TEXTBEE_DEVICE_ID = (process.env.TEXTBEE_DEVICE_ID || '').trim();
const TEXTBEE_API_KEY = (process.env.TEXTBEE_API_KEY || '').trim();

app.post('/api/send-sms', async (req, res) => {
    const { phoneNumber, message } = req.body;

    if (!phoneNumber || !message) {
        return res.status(400).json({ success: false, error: 'Phone number and message are required' });
    }

    try {
        const response = await fetch(`https://api.textbee.dev/api/v1/gateway/devices/${TEXTBEE_DEVICE_ID}/send-sms`, {
            method: 'POST',
            headers: {
                'x-api-key': TEXTBEE_API_KEY,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                recipients: [phoneNumber],
                message: message
            })
        });

        if (!response.ok) {
            const errBody = await response.text();
            throw new Error(`Textbee API Error: ${response.status} ${errBody}`);
        }

        const data = await response.json();
        console.log(`SMS dispatched via Textbee to ${phoneNumber}`, data);
        res.json({ success: true, data: data });
    } catch (error) {
        console.error('Error sending SMS via Textbee:', error.message);
        res.status(500).json({ success: false, error: 'Failed to send SMS' });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
    console.log(`Make sure you have configured your Textbee credentials in .env`);
});
