const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  user: String,
  text: String,
  time: String,
  avatar: String
});

const chatSchema = new mongoose.Schema({
  messages: [messageSchema]
});

module.exports = mongoose.model('Chat', chatSchema);

