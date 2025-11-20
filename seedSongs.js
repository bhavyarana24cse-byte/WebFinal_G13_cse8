const mongoose = require('mongoose');
require('dotenv').config();
const songsData = require('./public/songs.json'); // your JSON

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB Connected'))
  .catch(err => console.log(err));

const songSchema = new mongoose.Schema({
  title: String,
  artist: String,
  album: String,
  duration: Number,
  genre: String,
  cover: String,
  audio: String
});
const Song = mongoose.model('Song', songSchema);

async function seed() {
  try {
    await Song.deleteMany({});
    await Song.insertMany(songsData);
    console.log('Songs seeded successfully!');
    mongoose.connection.close();
  } catch (err) {
    console.error(err);
  }
}

seed();
