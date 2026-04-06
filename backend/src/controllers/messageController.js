const mongoose = require("mongoose");
const Message = require("../models/Message");

let ioRef = null;

const setSocketIO = (io) => {
  ioRef = io;
};

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const createMessage = async (req, res, next) => {
  try {
    const { content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({ message: "content is required" });
    }

    const message = await Message.create({ content: content.trim() });

    if (ioRef) {
      ioRef.emit("message:created", message);
    }

    return res.status(201).json(message);
  } catch (error) {
    return next(error);
  }
};

const getMessages = async (req, res, next) => {
  try {
    const { userId } = req.query;

    const filter = { isDeletedForEveryone: false };

    if (userId) {
      filter.deletedFor = { $ne: userId };
    }

    const messages = await Message.find(filter).sort({ timestamp: -1 });
    return res.json(messages);
  } catch (error) {
    return next(error);
  }
};

const deleteMessage = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { type, userId } = req.body;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid message id" });
    }

    if (!type || !["me", "everyone"].includes(type)) {
      return res.status(400).json({ message: "type must be 'me' or 'everyone'" });
    }

    let updatedMessage;

    if (type === "everyone") {
      updatedMessage = await Message.findByIdAndUpdate(
        id,
        { isDeletedForEveryone: true },
        { new: true }
      );
    } else {
      if (!userId || !userId.trim()) {
        return res.status(400).json({ message: "userId is required for type 'me'" });
      }

      updatedMessage = await Message.findByIdAndUpdate(
        id,
        { $addToSet: { deletedFor: userId.trim() } },
        { new: true }
      );
    }

    if (!updatedMessage) {
      return res.status(404).json({ message: "Message not found" });
    }

    if (ioRef) {
      ioRef.emit("message:deleted", {
        messageId: id,
        type,
        userId: userId || null,
        message: updatedMessage,
      });
    }

    return res.json({
      message: `Message deleted for ${type}`,
      data: updatedMessage,
    });
  } catch (error) {
    return next(error);
  }
};

const pinMessage = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { pinned } = req.body;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid message id" });
    }

    const message = await Message.findById(id);

    if (!message) {
      return res.status(404).json({ message: "Message not found" });
    }

    message.isPinned = typeof pinned === "boolean" ? pinned : !message.isPinned;
    await message.save();

    if (ioRef) {
      ioRef.emit("message:pinned", message);
    }

    return res.json(message);
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  setSocketIO,
  createMessage,
  getMessages,
  deleteMessage,
  pinMessage,
};
