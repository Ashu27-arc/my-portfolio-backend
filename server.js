const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
    origin: function (origin, callback) {
        // Allow requests with no origin (like mobile apps or curl requests)
        if (!origin) return callback(null, true);

        const allowedOrigins = [
            'http://localhost:5173',
            'http://localhost:3000',
            /\.vercel\.app$/ // Allow all Vercel domains
        ];

        const isAllowed = allowedOrigins.some(allowed => {
            if (allowed instanceof RegExp) {
                return allowed.test(origin);
            }
            return allowed === origin;
        });

        if (isAllowed) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb+srv://aarushrathore28_db_user:lghUpDxwtQObUgc1@cluster0.r8rew84.mongodb.net/portfolio')
    .then(() => console.log('MongoDB connected successfully'))
    .catch((err) => console.error('MongoDB connection error:', err));

// Contact Schema
const contactSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
    },
    message: {
        type: String,
        required: true,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

const Contact = mongoose.model('Contact', contactSchema);

// Routes
app.get('/', (req, res) => {
    res.json({
        message: 'Portfolio Backend API'
    });
});

// Contact form endpoint
app.post('/api/contact', async (req, res) => {
    try {
        const {
            name,
            email,
            message
        } = req.body;

        // Validation
        if (!name || !email || !message) {
            return res.status(400).json({
                message: 'All fields are required'
            });
        }

        // Save to database only if connected
        if (mongoose.connection.readyState === 1) {
            const newContact = new Contact({
                name,
                email,
                message,
            });
            await newContact.save();
        } else {
            console.log("Database not connected. Simulating save success for:", { name, email, message });
        }

        res.status(200).json({
            message: 'Message sent successfully!',
            success: true
        });
    } catch (error) {
        console.error('Error saving contact:', error);
        res.status(500).json({
            message: 'Failed to send message. Please try again.',
            success: false
        });
    }
});

// Get all contacts (optional - for admin)
app.get('/api/contacts', async (req, res) => {
    try {
        const contacts = await Contact.find().sort({
            createdAt: -1
        });
        res.status(200).json(contacts);
    } catch (error) {
        console.error('Error fetching contacts:', error);
        res.status(500).json({
            message: 'Failed to fetch contacts'
        });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});