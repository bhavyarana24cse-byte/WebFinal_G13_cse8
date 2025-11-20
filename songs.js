const express = require("express");
const Song = require("./models/song");
const router = express.Router();

// GET all songs
router.get("/", async (req, res) => {
    try {
        const songs = await Song.find();
        res.json(songs);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET one song by ID
router.get("/:id", async (req, res) => {
    try {
        const song = await Song.findById(req.params.id);
        res.json(song);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
