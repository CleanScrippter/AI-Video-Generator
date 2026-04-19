const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { supabase } = require('../services/supabase.service');
const router = express.Router();

router.post('/register', async (req, res) => {
    try {
        const { email, password, name } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required.' });
        }

        // Check if user exists
        const { data: existingUser } = await supabase
            .from('AIVideoUsers')
            .select('*')
            .eq('email', email)
            .single();

        if (existingUser) {
            return res.status(400).json({ message: 'User already exists.' });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Insert into Supabase
        const { data: newUser, error } = await supabase
            .from('AIVideoUsers')
            .insert([{ email, hashed_password: hashedPassword, name }])
            .select()
            .single();

        if (error) {
            console.error('Registration error:', error);
            return res.status(500).json({ message: 'Error creating user.' });
        }

        const token = jwt.sign(
            { id: newUser.id, email: newUser.email },
            process.env.JWT_SECRET || 'fallback-secret-key-do-not-use-in-prod',
            { expiresIn: '24h' }
        );

        res.status(201).json({ token, user: { id: newUser.id, email: newUser.email, name: newUser.name } });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error during registration.' });
    }
});

router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required.' });
        }

        const { data: user } = await supabase
            .from('AIVideoUsers')
            .select('*')
            .eq('email', email)
            .single();

        // If user doesn't exist
        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials.' });
        }

        // If password is correct
        const match = await bcrypt.compare(password, user.hashed_password);
        if (!match) {
            return res.status(401).json({ message: 'Invalid credentials.' });
        }

        const token = jwt.sign(
            { id: user.id, email: user.email },
            process.env.JWT_SECRET || 'fallback-secret-key-do-not-use-in-prod',
            { expiresIn: '24h' }
        );

        res.json({ token, user: { id: user.id, email: user.email, name: user.name } });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error during login.' });
    }
});

module.exports = router;
