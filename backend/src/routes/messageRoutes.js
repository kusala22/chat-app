const express = require("express");
const {
  createMessage,
  getMessages,
  deleteMessage,
  pinMessage,
} = require("../controllers/messageController");

const router = express.Router();

router.post("/messages", createMessage);
router.get("/messages", getMessages);
router.delete("/messages/:id", deleteMessage);
router.patch("/messages/:id/pin", pinMessage);

module.exports = router;
