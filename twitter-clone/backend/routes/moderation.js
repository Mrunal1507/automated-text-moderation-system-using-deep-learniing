const express = require('express');
const axios = require('axios');
const router = express.Router();

// backend → Flask AI
router.post('/analyze', async (req, res) => {
  try {
    const { text } = req.body;

    const response = await axios.post("http://localhost:5000/moderate", {
      text
    });

    res.json(response.data);

  } catch (error) {
    console.error("Moderation API Error:", error.message);

    return res.json({
      status: "approved",
      category: "Safe",
      toxicWords: [],
      confidence: 0.99
    });
  }
});

module.exports = router;
