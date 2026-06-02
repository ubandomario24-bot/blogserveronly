const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || '7d'
    });
};

// POST /users/register
const register = async (req, res) => {
    try {
        const { firstName, lastName, username, email, mobileNum, password } = req.body;

        // Validate required fields
        if (!firstName || !lastName || !username || !email || !mobileNum || !password) {
            return res.status(400).json({ message: 'All fields are required.' });
        }

        // Check for duplicate email
        const emailExists = await User.findOne({ email: email.toLowerCase() });
        if (emailExists) {
            return res.status(409).json({ message: 'Email is already registered.' });
        }

        // Check for duplicate username
        const usernameExists = await User.findOne({ username });
        if (usernameExists) {
            return res.status(409).json({ message: 'Username is already taken.' });
        }

        // Validate mobile number format
        if (!/^\d{11}$/.test(mobileNum)) {
            return res.status(400).json({ message: 'Mobile number must be exactly 11 digits.' });
        }

        // Validate password length
        if (password.length < 6) {
            return res.status(400).json({ message: 'Password must be at least 6 characters.' });
        }

        const user = await User.create({
            firstName,
            lastName,
            username,
            email,
            mobileNum,
            password  // hashed automatically via pre-save hook
        });

        return res.status(201).json({
            message: 'Registration successful! You can now log in.',
            user: {
                _id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                username: user.username,
                email: user.email
            }
        });

    } catch (error) {
        // Mongoose validation errors
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(e => e.message);
            return res.status(400).json({ message: messages[0] });
        }
        // Duplicate key (unique index)
        if (error.code === 11000) {
            const field = Object.keys(error.keyValue)[0];
            return res.status(409).json({ message: `${field} is already in use.` });
        }
        console.error('Register error:', error);
        return res.status(500).json({ message: 'Registration failed. Please try again.' });
    }
};

// POST /users/login
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required.' });
        }

        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user) {
            return res.status(401).json({ message: 'Invalid email or password.' });
        }

        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid email or password.' });
        }

        const token = generateToken(user._id);

        return res.status(200).json({
            message: 'Login successful.',
            access: token,
            user: {
                _id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                username: user.username,
                email: user.email,
                isAdmin: user.isAdmin
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        return res.status(500).json({ message: 'Login failed. Please try again.' });
    }
};

// GET /users/details  (protected)
const getDetails = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('-password');
        if (!user) {
            return res.status(404).json({ message: 'User not found.' });
        }
        return res.status(200).json(user);
    } catch (error) {
        console.error('Get details error:', error);
        return res.status(500).json({ message: 'Failed to retrieve user details.' });
    }
};

module.exports = { register, login, getDetails };