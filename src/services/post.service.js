import prisma from "../config/db.js";
import apiError from "../utils/apiError.js";

const postSelect = {
  id: true,
  desc: true,
  image: true,
  createdAt: true,
  user: {
    select: { id: true, username: true, profilePicture: true },
  },
  _count: {
    select: { likes: true, comments: true },
  },
};

export const createPost = async ({ desc, image, userId }) => {
  if (!desc && !image) {
    throw new apiError(400, "Post must have text or an image.");
  }

  return prisma.post.create({
    data: { desc, image, userId },
    select: postSelect,
  });
};

export const getFeed = async (userId, page = 1, limit = 10) => {
  const skip = (page - 1) * limit;

  const following = await prisma.follow.findMany({
    where: { followerId: userId },
    select: { followingId: true },
  });

  const feedUserIds = [userId, ...following.map((f) => f.followingId)];

  const [posts, total] = await Promise.all([
    prisma.post.findMany({
      where: { userId: { in: feedUserIds } },
      select: postSelect,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.post.count({ where: { userId: { in: feedUserIds } } }),
  ]);

  return {
    posts,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasMore: page * limit < total,
    },
  };
};

export const getUserPosts = async (userId, page = 1, limit = 10) => {
  const skip = (page - 1) * limit;

  const [posts, total] = await Promise.all([
    prisma.post.findMany({
      where: { userId },
      select: postSelect,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.post.count({ where: { userId } }),
  ]);

  return {
    posts,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasMore: page * limit < total,
    },
  };
};

export const getPostById = async (id) => {
  const post = await prisma.post.findUnique({
    where: { id },
    select: postSelect,
  });

  if (!post) {
    throw new apiError(404, "Post not found.");
  }

  return post;
};

export const deletePost = async (postId, userId) => {
  const post = await prisma.post.findUnique({ where: { id: postId } });

  if (!post) {
    throw new apiError(404, "Post not found.");
  }

  if (post.userId !== userId) {
    throw new apiError(403, "You can only delete your own posts.");
  }

  await prisma.post.delete({ where: { id: postId } });
};

export const toggleLike = async (postId, userId) => {
  const existing = await prisma.like.findUnique({
    where: { userId_postId: { userId, postId } },
  });

  if (existing) {
    await prisma.like.delete({
      where: { userId_postId: { userId, postId } },
    });
    const count = await prisma.like.count({ where: { postId } });
    return { liked: false, likeCount: count };
  } else {
    await prisma.like.create({ data: { userId, postId } });
    const count = await prisma.like.count({ where: { postId } });
    return { liked: true, likeCount: count };
  }
};

export const addComment = async ({ postId, userId, text }) => {
  return prisma.comment.create({
    data: { postId, userId, text },
    include: {
      user: { select: { id: true, username: true, profilePicture: true } },
    },
  });
};

export const getComments = async (postId) => {
  return prisma.comment.findMany({
    where: { postId },
    include: {
      user: { select: { id: true, username: true, profilePicture: true } },
    },
    orderBy: { createdAt: "asc" },
  });
};
