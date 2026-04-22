import * as postService from "../services/post.service.js";
import { uploadToCloudinary } from "../utils/cloudinaryHelper.js";

export const createPost = async (req, res, next) => {
  try {
    let image;
    if (req.file) {
      const result = await uploadToCloudinary(req.file.buffer, "posts");
      image = result.secure_url;
    }

    const post = await postService.createPost({
      ...req.body,
      userId: req.user.id,
      ...(image && { image }),
    });

    res.status(201).json({ success: true, post });
  } catch (err) {
    next(err);
  }
};

export const getFeed = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const feed = await postService.getFeed(req.user.id, page, limit);
    res.status(200).json({ success: true, ...feed });
  } catch (err) {
    next(err);
  }
};

export const getUserPosts = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const result = await postService.getUserPosts(
      parseInt(req.params.userId),
      page,
      limit,
    );
    res.status(200).json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
};

export const getPost = async (req, res, next) => {
  try {
    const post = await postService.getPostById(parseInt(req.params.id));
    res.status(200).json({ success: true, post });
  } catch (err) {
    next(err);
  }
};

export const deletePost = async (req, res, next) => {
  try {
    await postService.deletePost(parseInt(req.params.id), req.user.id);
    res.status(200).json({ success: true, message: "Post deleted." });
  } catch (err) {
    next(err);
  }
};

export const likePost = async (req, res, next) => {
  try {
    const result = await postService.toggleLike(
      parseInt(req.params.id),
      req.user.id,
    );
    res.status(200).json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
};

export const addComment = async (req, res, next) => {
  try {
    const comment = await postService.addComment({
      postId: parseInt(req.params.id),
      userId: req.user.id,
      text: req.body.text,
    });
    res.status(201).json({ success: true, comment });
  } catch (err) {
    next(err);
  }
};

export const getComments = async (req, res, next) => {
  try {
    const comments = await postService.getComments(parseInt(req.params.id));
    res.status(200).json({ success: true, comments });
  } catch (err) {
    next(err);
  }
};
