import * as chatService from "../services/chat.service.js";

export const getOrCreateConversation = async (req, res, next) => {
  try {
    const { receiverId } = req.body;
    const conversation = await chatService.getOrCreateConversation(
      req.user.id,
      parseInt(receiverId),
    );
    res.status(200).json({ success: true, conversation });
  } catch (err) {
    next(err);
  }
};

export const getUserConversations = async (req, res, next) => {
  try {
    const conversations = await chatService.getUserConversations(req.user.id);
    res.status(200).json({ success: true, conversations });
  } catch (err) {
    next(err);
  }
};

export const sendMessage = async (req, res, next) => {
  try {
    const message = await chatService.sendMessage({
      conversationId: parseInt(req.params.conversationId),
      senderId: req.user.id,
      text: req.body.text,
    });
    res.status(201).json({ success: true, message });
  } catch (err) {
    next(err);
  }
};

export const getMessages = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 30;
    const result = await chatService.getMessages(
      parseInt(req.params.conversationId),
      req.user.id,
      page,
      limit,
    );
    res.status(200).json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
};

export const markAsRead = async (req, res, next) => {
  try {
    await chatService.markMessagesAsRead(
      parseInt(req.params.conversationId),
      req.user.id,
    );
    res
      .status(200)
      .json({ success: true, message: "Messages marked as read." });
  } catch (err) {
    next(err);
  }
};
