const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
    {
        firstName: {
            type: String,
            required: [true, 'First name is required.'],
            trim: true
        },
        lastName: {
            type: String,
            required: [true, 'Last name is required.'],
            trim: true
        },
        username: {
            type: String,
            required: [true, 'Username is required.'],
            unique: true,
            trim: true,
            minlength: [3, 'Username must be at least 3 characters.'],
            maxlength: [30, 'Username must not exceed 30 characters.']
        },
        email: {
            type: String,
            required: [true, 'Email is required.'],
            unique: true,
            trim: true,
            lowercase: true,
            match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address.']
        },
        mobileNum: {
            type: String,
            required: [true, 'Mobile number is required.'],
            match: [/^\d{11}$/, 'Mobile number must be exactly 11 digits.']
        },
        password: {
            type: String,
            required: [true, 'Password is required.'],
            minlength: [6, 'Password must be at least 6 characters.']
        },
        isAdmin: {
            type: Boolean,
            default: false
        }
    },
    { timestamps: true }
);

// Hash password before saving
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) return next();
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

// Compare plain password with hashed password
userSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

// Never return password in responses
userSchema.methods.toJSON = function () {
    const obj = this.toObject();
    delete obj.password;
    return obj;
};

module.exports = mongoose.model('User', userSchema);