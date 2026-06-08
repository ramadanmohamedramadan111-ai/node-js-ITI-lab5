const ApiError = require("../errors/apiError");
const Post = require("../models/Post");

function buildPostResponse(post, userId) {
  if (!post) return null;
  const normalizedPost = post.toObject ? post.toObject() : post;
  normalizedPost.isMine = normalizedPost.userId?.toString() === userId?.toString();
  return normalizedPost;
}

async function getPosts(userId) {
  const posts = await Post.find();
  return posts.map((post) => {
    const normalizedPost = post.toObject ? post.toObject() : post;
    normalizedPost.isMine = normalizedPost.userId?.toString() === userId?.toString();
    return normalizedPost;
  });
}

async function getPostById(id, userId) {
  const post = await Post.findById(id);
  return buildPostResponse(post, userId);
}

async function createPost(postData, userId) {
  if (!postData || !postData.title || !postData.content) {
    throw ApiError.BadRequest("Post title and content are required.");
  }

  const post = await Post.create({
    title: postData.title.toString().trim(),
    content: postData.content.toString().trim(),
    userId,
  });

  return buildPostResponse(post, userId);
}

async function updatePost(id, changes, userId) {
  const post = await Post.findById(id);
  if (!post) {
    throw ApiError.NotFound("Post not found.");
  }

  if (post.userId.toString() !== userId) {
    throw ApiError.Unauthorized("You can only edit your own posts.");
  }

  if (changes.title !== undefined) {
    post.title = changes.title.toString().trim();
  }

  if (changes.content !== undefined) {
    post.content = changes.content.toString().trim();
  }

  await post.save();
  return buildPostResponse(post, userId);
}

async function deletePost(id, userId) {
  const post = await Post.findById(id);
  if (!post) {
    throw ApiError.NotFound("Post not found.");
  }

  if (post.userId.toString() !== userId) {
    throw ApiError.Unauthorized("You can only delete your own posts.");
  }

  await Post.findByIdAndDelete(id);
}

module.exports = {
  getPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
};
