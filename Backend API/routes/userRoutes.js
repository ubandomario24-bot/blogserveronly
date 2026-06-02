const express = require('express');
const router = express.Router();
const { register, login, getDetails } = require('../controllers/userController');
const { verifyToken } = require('../middleware/auth');
 
// POST /users/register
router.post('/register', register);
 
// POST /users/login
router.post('/login', login);
 
// GET /users/details  — protected, used by frontend getUserDetails()
router.get('/details', verifyToken, getDetails);
 
module.exports = router;
 