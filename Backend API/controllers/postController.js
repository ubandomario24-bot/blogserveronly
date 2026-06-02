const Post = require('../models/Post');

// GET /posts — all users can view all posts
const getAllPosts = async (req, res) => {
    try {
        const posts = await Post.find()
            .populate('author', 'username email firstName lastName')
            .sort({ createdAt: -1 });

        return res.status(200).json(posts);
    } catch (error) {
        console.error('Get all posts error:', error);
        return res.status(500).json({ message: 'Failed to retrieve posts.' });
    }
};

// GET /posts/:id — all users can view a single post
const getPostById = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id)
            .populate('author', 'username email firstName lastName');

        if (!post) {
            return res.status(404).json({ message: 'Post not found.' });
        }

        return res.status(200).json(post);
    } catch (error) {
        // Invalid MongoDB ObjectId format
        if (error.name === 'CastError') {
            return res.status(404).json({ message: 'Post not found.' });
        }
        console.error('Get post error:', error);
        return res.status(500).json({ message: 'Failed to retrieve post.' });
    }
};

// POST /posts — authenticated users can create a post
const createPost = async (req, res) => {
    try {
        const { title, content } = req.body;

        if (!title || !content) {
            return res.status(400).json({ message: 'Title and content are required.' });
        }

        if (title.trim().length < 3) {
            return res.status(400).json({ message: 'Title must be at least 3 characters.' });
        }

        if (content.trim().length < 10) {
            return res.status(400).json({ message: 'Content must be at least 10 characters.' });
        }

        const post = await Post.create({
            title: title.trim(),
            content: content.trim(),
            author: req.user._id
        });

        // Populate author before returning
        await post.populate('author', 'username email firstName lastName');

        return res.status(201).json(post);
    } catch (error) {
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(e => e.message);
            return res.status(400).json({ message: messages[0] });
        }
        console.error('Create post error:', error);
        return res.status(500).json({ message: 'Failed to create post.' });
    }
};

// PATCH /posts/:id — only the post owner can update
const updatePost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).json({ message: 'Post not found.' });
        }

        // Only the author can edit
        if (post.author.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'You can only edit your own posts.' });
        }

        const { title, content } = req.body;

        if (!title && !content) {
            return res.status(400).json({ message: 'Provide at least a title or content to update.' });
        }

        if (title && title.trim().length < 3) {
            return res.status(400).json({ message: 'Title must be at least 3 characters.' });
        }

        if (content && content.trim().length < 10) {
            return res.status(400).json({ message: 'Content must be at least 10 characters.' });
        }

        if (title) post.title = title.trim();
        if (content) post.content = content.trim();

        await post.save();
        await post.populate('author', 'username email firstName lastName');

        return res.status(200).json(post);
    } catch (error) {
        if (error.name === 'CastError') {
            return res.status(404).json({ message: 'Post not found.' });
        }
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(e => e.message);
            return res.status(400).json({ message: messages[0] });
        }
        console.error('Update post error:', error);
        return res.status(500).json({ message: 'Failed to update post.' });
    }
};

// DELETE /posts/:id — owner or admin can delete
const deletePost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).json({ message: 'Post not found.' });
        }

        const isOwner = post.author.toString() === req.user._id.toString();
        const isAdmin = req.user.isAdmin === true;

        if (!isOwner && !isAdmin) {
            return res.status(403).json({ message: 'You do not have permission to delete this post.' });
        }

        await post.deleteOne();

        return res.status(200).json({ message: 'Post deleted successfully.' });
    } catch (error) {
        if (error.name === 'CastError') {
            return res.status(404).json({ message: 'Post not found.' });
        }
        console.error('Delete post error:', error);
        return res.status(500).json({ message: 'Failed to delete post.' });
    }
};

module.exports = { getAllPosts, getPostById, createPost, updatePost, deletePost };