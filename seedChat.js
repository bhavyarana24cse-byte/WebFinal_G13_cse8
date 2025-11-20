const mongoose = require('mongoose');
const Chat = require('./chat');
require('dotenv').config();

mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => console.log('MongoDB Connected'));

const chatData = {
  messages: [
    {"user":"Bhavya","text":"Good Morning Guys! Who's up for some retro Bollywood today?","time":"08:00","avatar":"https://i.pravatar.cc/44?img=2"},
    {"user":"Avishi","text":"Hello! What about Kabira or Tum Hi Ho?","time":"08:01","avatar":"https://i.pravatar.cc/44?img=3"},
    {"user":"Dhun","text":"Hi Guys...Please suggest a study playlist.","time":"08:03","avatar":"https://i.pravatar.cc/44?img=4"},
    {"user":"Pranjal","text":"I want to hear some good Haryanvi songs.","time":"08:05","avatar":"https://i.pravatar.cc/44?img=5"},
    {"user":"Manik","text":"Hello there! Any new AP Dhillon tracks?","time":"08:07","avatar":"https://i.pravatar.cc/44?img=6"},
    {"user":"Tanya","text":"I only like spiritual songs — suggest some bhajans.","time":"08:09","avatar":"https://i.pravatar.cc/44?img=7"},
    {"user":"roomies","text":"Heyyyyy Guys!!! I just made a Weekend Vibes playlist 🎧","time":"08:12","avatar":"https://i.pravatar.cc/44?img=12"},
    {"user":"Aman","text":"Tum Hi Ho is evergreen ❤️","time":"08:15","avatar":"https://i.pravatar.cc/44?img=8"},
    {"user":"Riya","text":"Can anyone share the playlist link?","time":"08:17","avatar":"https://i.pravatar.cc/44?img=9"}
  ]
};

const seed = async () => {
  await Chat.deleteMany({});
  await Chat.create(chatData);
  console.log('Chat seeded successfully!');
  mongoose.connection.close();
};

seed();
