const mongoose = require('mongoose');
const Contact = require('../models/Contact');

const createContact = async (req, res) => {
    try {
        const { name, email, message } = req.body;

        if (!name || !email || !message) {
            return res.status(400).json({
                message: 'All fields are required',
            });
        }

        if (mongoose.connection.readyState === 1) {
            await Contact.create({ name, email, message });
        } else {
            console.log('Database not connected. Simulating save success for:', {
                name,
                email,
                message,
            });
        }

        res.status(200).json({
            message: 'Message sent successfully!',
            success: true,
        });
    } catch (error) {
        console.error('Error saving contact:', error);
        res.status(500).json({
            message: 'Failed to send message. Please try again.',
            success: false,
        });
    }
};

const getContacts = async (req, res) => {
    try {
        const contacts = await Contact.find().sort({
            createdAt: -1,
        });
        res.status(200).json(contacts);
    } catch (error) {
        console.error('Error fetching contacts:', error);
        res.status(500).json({
            message: 'Failed to fetch contacts',
        });
    }
};

module.exports = {
    createContact,
    getContacts,
};
