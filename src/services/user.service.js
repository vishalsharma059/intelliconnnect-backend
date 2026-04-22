import prisma from "../config/db.js";
import apiError from "../utils/apiError.js";

const safeUserSelect = {
  id: true,
  username: true,
  email: true,
  profilePicture: true,
  coverPicture: true,
  bio: true,
  city: true,
  from: true,
  relationship: true,
  createdAt: true,
  _count: {
    select: {
      followers: true,
      following: true,
      posts: true,
    },
  },
};

export const getUserById = async (id) => {
  const user = await prisma.user.findUnique({
    where: { id },
    select: safeUserSelect,
  });

  if (!user) {
    throw new apiError(404, "User not found");
  }

  return user;
};

export const searchUsers = async (query = "") => {
  if (!query.trim()) return [];

  return prisma.user.findMany({
    where: {
      username: {
        contains: query,
        mode: "insensitive",
      },
    },
    select: {
      id: true,
      username: true,
      profilePicture: true,
    },
    take: 10,
  });
};

export const updateUser = async (id, data) => {
  const { password, email, ...allowedData } = data;

  const updated = await prisma.user.update({
    where: { id },
    data: allowedData,
    select: safeUserSelect,
  });

  return updated;
};

export const followUser = async (followerId, followingId) => {
  const target = await prisma.user.findUnique({ where: { id: followingId } });
  if (!target) {
    throw new apiError(404, "User to follow not found.");
  }

  const existing = await prisma.follow.findUnique({
    where: {
      followerId_followingId: { followerId, followingId },
    },
  });

  if (existing) {
    throw new apiError(409, "Already following this user.");
  }

  await prisma.follow.create({
    data: { followerId, followingId },
  });
};

export const unfollowUser = async (followerId, followingId) => {
  await prisma.follow.deleteMany({
    where: { followerId, followingId },
  });
};

export const getFollowers = async (userId) => {
  const follows = await prisma.follow.findMany({
    where: { followingId: userId },
    include: {
      follower: {
        select: { id: true, username: true, profilePicture: true },
      },
    },
  });
  return follows.map((f) => f.follower);
};

export const getFollowing = async (userId) => {
  const follows = await prisma.follow.findMany({
    where: { followerId: userId },
    include: {
      following: {
        select: { id: true, username: true, profilePicture: true },
      },
    },
  });
  return follows.map((f) => f.following);
};

export const getSuggestedUsers = async (currentUserId) => {
  const alreadyFollowing = await prisma.follow.findMany({
    where: { followerId: currentUserId },
    select: { followingId: true },
  });

  const followingIds = alreadyFollowing.map((f) => f.followingId);
  followingIds.push(currentUserId);

  return prisma.user.findMany({
    where: {
      id: { notIn: followingIds },
    },
    select: {
      id: true,
      username: true,
      profilePicture: true,
      _count: { select: { followers: true } },
    },
    take: 8,
    orderBy: { followers: { _count: "desc" } },
  });
};
