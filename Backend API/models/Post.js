const mongoose = require('mongoose');
 
const postSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, 'Post title is required.'],
            trim: true,
            minlength: [3, 'Title must be at least 3 characters.'],
            maxlength: [200, 'Title must not exceed 200 characters.']
        },
        content: {
            type: String,
            required: [true, 'Post content is required.'],
            minlength: [10, 'Content must be at least 10 characters.']
        },
        author: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Post must have an author.']
        }
    },
    { timestamps: true }
);
 
module.exports = mongoose.model('Post', postSchema);