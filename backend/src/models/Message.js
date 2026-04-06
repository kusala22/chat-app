const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
  {
    content: {
      type: String,
      required: true,
      trim: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
    isDeletedForEveryone: {
      type: Boolean,
      default: false,
    },
    deletedFor: {
      type: [String],
      default: [],
    },
    isPinned: {
      type: Boolean,
      default: false,
    },
  },
  { versionKey: false }
);

const Message = mongoose.model("Message", messageSchema);

module.exports = Message;
