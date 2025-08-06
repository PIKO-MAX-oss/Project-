
const express = require('express');
const bodyParser = require('body-parser');
const { OpenAI } = require('openai');
require('dotenv').config();

const app = express();
app.use(bodyParser.json());

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

app.post('/api/gpt', async (req, res) => {
  const { prompt } = req.body;

  try {
    const completion = await openai.chat.completions.create({
      messages: [{ role: "user", content: prompt }],
      model: "gpt-4",
    });

    const result = completion.choices[0].message.content;
    res.json({ result });
  } catch (error) {
    res.status(500).json({ result: "خطأ في الاتصال بـ GPT." });
  }
});

app.listen(3000, () => console.log('Smart AI backend on port 3000'));
