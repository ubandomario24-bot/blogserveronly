const express = require('express');
const router = express.Router();
const {
    getAllPosts,
    getPostById,
    createPost,
    updatePost,
    deletePost
} = require('../controllers/postController');
const { verifyToken } = require('../middleware/auth');

// GET  /posts         — public: all users can view all posts
router.get('/', getAllPosts);

// GET  /posts/:id     — public: all users can view a single post
router.get('/:id', getPostById);

// POST /posts         — protected: must be logged in to create
router.post('/', verifyToken, createPost);

// PATCH /posts/:id    — protected: only owner can edit
router.patch('/:id', verifyToken, updatePost);

// DELETE /posts/:id   — protected: owner or admin can delete
router.delete('/:id', verifyToken, deletePost);

module.exports = router;