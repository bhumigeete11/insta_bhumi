const express = require("express");
const Post = require("../models/Post");
const User = require("../models/User");
const auth = require("../middleware/authMiddleware");

const router = express.Router();

// Create post
router.post("/", auth, async (req, res) => {
  const post = await Post.create({
    user: req.user,
    image: req.body.image,
    caption: req.body.caption
  });
  res.json(post);
});

// Like / Unlike
router.post("/like/:id", auth, async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (post.likes.includes(req.user)) {
    post.likes.pull(req.user);
  } else {
    post.likes.push(req.user);
  }
  await post.save();
  res.json(post);
});

// Comment
router.post("/comment/:id", auth, async (req, res) => {
  const post = await Post.findById(req.params.id);
  post.comments.push({ user: req.user, text: req.body.text });
  await post.save();
  res.json(post);
});

// Feed
router.get("/feed", auth, async (req, res) => {
  const user = await User.findById(req.user);
  const posts = await Post.find({ user: { $in: user.following } })
    .populate("user", "username")
    .populate("comments.user", "username");
  res.json(posts);
});

module.exports = router;
