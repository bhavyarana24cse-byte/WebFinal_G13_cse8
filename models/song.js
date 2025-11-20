const mongoose = require("mongoose");

const songSchema = new mongoose.Schema({
  id: Number,
  title: String,
  artist: String,
  album: String,
  duration: Number,
  genre: String,
  cover: String,
  audio: String,
  type: String
});

module.exports = mongoose.model("Song", songSchema);