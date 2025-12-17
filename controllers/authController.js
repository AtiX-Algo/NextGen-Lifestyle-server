const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const sendEmail = require('../utils/sendEmail');

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
    try {
        //  Get data from the request body
        const { name, email, password } = req.body;

        //  basic validation
        if (!name || !email || !password) {
            return res.status(400).json({ message: 'Please include all fields' });
        }

        //  Check if user already exists
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        //  Hash (encrypt) the password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        //  Generate 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const otpExpires = Date.now() + 10 * 60 * 1000; // 10 minutes

        //  Create User (Save OTP)
        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role: 'user',
            otp,
            otpExpires
        });

        if (user) {
            try {
                await sendEmail({
                    to: email,
                    subject: 'NextGen Fashion - Verify Your Account',
                    text: `Hello ${name},\n\nYour Verification Code is: ${otp}\n\nIt expires in 10 minutes.`
                });

                res.status(201).json({
                    message: `Registration successful. OTP sent to ${email}`,
                    email: user.email
                });
            } catch (error) {
                console.error('Email send failed:', error);
                await User.deleteOne({ _id: user._id });
                return res.status(500).json({
                    message: 'Email could not be sent. Please try again.'
                });
            }
        } else {
            res.status(400).json({ message: 'Invalid user data' });
        }

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};


// @desc    Login a user
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        //  Validate request
        if (!email || !password) {
            return res.status(400).json({ message: 'Please provide email and password' });
        }

        //  Check for user email
        // We strictly use .select('+password') because we hid it in the model
        const user = await User.findOne({ email }).select('+password');

        if (!user) {
            return res.status(400).json({ message: 'Invalid credentials' }); // Generic message for security
        }

        //  Check if password matches
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        //  Success - Send back user info and token
        res.status(200).json({
            _id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            token: generateToken(user._id)
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};




// @desc    Verify OTP
// @route   POST /api/auth/verify
// @access  Public
const verifyEmail = async (req, res) => {
    try {
        const { email, otp } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({ message: 'User not found' });
        }

        // Check if OTP matches and hasn't expired
        if (user.otp === otp && user.otpExpires > Date.now()) {

            // Success! Verify user and clear OTP
            user.isVerified = true;
            user.otp = undefined;
            user.otpExpires = undefined;
            await user.save();

            res.status(200).json({
                _id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                token: generateToken(user._id), // Login the user immediately
                message: 'Email verified successfully!'
            });

        } else {
            res.status(400).json({ message: 'Invalid or expired OTP' });
        }

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};



// @desc    Forgot Password (Generate OTP)
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const otpExpires = Date.now() + 10 * 60 * 1000;

        user.otp = otp;
        user.otpExpires = otpExpires;
        await user.save();

        try {
            await sendEmail({
                to: email,
                subject: 'BracU Ecommerce - Password Reset',
                text: `You requested a password reset.\n\nYour OTP is: ${otp}\n\nIf you did not request this, ignore this email.`
            });

            res.status(200).json({ message: 'OTP sent to email' });

        } catch (error) {
            user.otp = undefined;
            user.otpExpires = undefined;
            await user.save();

            return res.status(500).json({ message: 'Email could not be sent' });
        }

    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Reset Password
// @route   POST /api/auth/reset-password
// @access  Public
const resetPassword = async (req, res) => {
    try {
        const { email, otp, newPassword } = req.body;
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Validate OTP
        if (user.otp !== otp || user.otpExpires < Date.now()) {
            return res.status(400).json({ message: 'Invalid or expired OTP' });
        }

        // Hash New Password
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(newPassword, salt);

        // Clear OTP
        user.otp = undefined;
        user.otpExpires = undefined;
        await user.save();

        res.status(200).json({ message: 'Password updated! Please login.' });

    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};





// Helper function to generate JWT Token
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET || 'secret123', {
        expiresIn: '30d',
    });
};

module.exports = {
    registerUser,
    loginUser,
    verifyEmail,
    forgotPassword,
    resetPassword,
};