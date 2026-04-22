import prisma from "../config/db.js";

export const getOrCreateConversation = async (userId1, userId2) => {
  const existing = await prisma.conversation.findFirst({
    where: {
      AND: [
        { members: { some: { userId: userId1 } } },
        { members: { some: { userId: userId2 } } },
      ],
    },
    include: {
      members: {
        include: {
          user: { select: { id: true, username: true, profilePicture: true } },
        },
      },
    },
  });

  if (existing) return existing;

  return prisma.conversation.create({
    data: {
      members: {
        create: [{ userId: userId1 }, { userId: userId2 }],
      },
    },
    include: {
      members: {
        include: {
          user: { select: { id: true, username: true, profilePicture: true } },
        },
      },
    },
  });
};

export const getUserConversations = async (userId) => {
  return prisma.conversation.findMany({
    where: {
      members: { some: { userId } },
    },
    include: {
      members: {
        include: {
          user: { select: { id: true, username: true, profilePicture: true } },
        },
      },
      messages: {
        orderBy: { createdAt: "desc" },
        take: 1,
        select: { text: true, createdAt: true, senderId: true, isRead: true },
      },
    },
    orderBy: { updatedAt: "desc" },
  });
};

export const sendMessage = async ({ conversationId, senderId, text }) => {
  const membership = await prisma.conversationMember.findUnique({
    where: {
      userId_conversationId: { userId: senderId, conversationId },
    },
  });

  if (!membership) {
    const error = new Error("You are not a member of this conversation.");
    error.status = 403;
    throw error;
  }

  const [message] = await prisma.$transaction([
    prisma.message.create({
      data: { conversationId, senderId, text },
      include: {
        sender: { select: { id: true, username: true, profilePicture: true } },
      },
    }),
    prisma.conversation.update({
      where: { id: conversationId },
      data: { updatedAt: new Date() },
    }),
  ]);

  return message;
};

export const getMessages = async (
  conversationId,
  userId,
  page = 1,
  limit = 30,
) => {
  const membership = await prisma.conversationMember.findUnique({
    where: {
      userId_conversationId: { userId, conversationId },
    },
  });

  if (!membership) {
    const error = new Error("You are not a member of this conversation.");
    error.status = 403;
    throw error;
  }

  const skip = (page - 1) * limit;

  const [messages, total] = await Promise.all([
    prisma.message.findMany({
      where: { conversationId },
      include: {
        sender: { select: { id: true, username: true, profilePicture: true } },
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.message.count({ where: { conversationId } }),
  ]);

  return {
    messages: messages.reverse(),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasMore: page * limit < total,
    },
  };
};

export const markMessagesAsRead = async (conversationId, userId) => {
  await prisma.message.updateMany({
    where: {
      conversationId,
      senderId: { not: userId },
      isRead: false,
    },
    data: { isRead: true },
  });
};
