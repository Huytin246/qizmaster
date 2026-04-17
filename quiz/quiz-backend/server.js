const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Google Gemini API key - KEEP SECRET!
const GEMINI_API_KEY = 'AIzaSyAb8RN6KAEnEWFGalXlQcyqA9gFiCwXyjaXn9d5h1VEW01W49hA';

app.post('/ai', async (req, res) => {
  try {
    const { score, questions, correctAnswers, userAnswers } = req.body;

    // Vietnamese teacher prompt for Gemini
    const prompt = `Bạn là giáo viên giàu kinh nghiệm. Phân tích bài làm trắc nghiệm của học sinh:

Điểm số: ${score}/10

Câu hỏi:
${questions.map((q, i) => `Câu ${i+1}: ${q.text}
Đáp án đúng: ${correctAnswers[i] || 'N/A'}
Đáp án HS: ${userAnswers[i] || 'Chưa trả lời'}`).join('\\n\\n')}

Hãy phân tích:
1. HS sai ở đâu, dạng kiến thức gì
2. Nhận xét tổng thể về bài làm
3. Lời khuyên cụ thể để cải thiện

Trả lời ngắn gọn, hữu ích bằng tiếng Việt, tối đa 300 từ.`;

    const response = await fetch(`https://generativelanguage.googleapis.com/v1/models/gemini-pro:generateContent?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: prompt
          }]
        }]
      })
    });

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.status}`);
    }

    const data = await response.json();
    const analysis = data.candidates[0].content.parts[0].text.trim();

    res.json({ analysis });
  } catch (error) {
    console.error('AI Analysis error:', error);
    res.status(500).json({ error: 'Lỗi phân tích AI. Vui lòng thử lại sau.' });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Gemini Backend running at http://localhost:${PORT}`);
  console.log('API endpoint: POST http://localhost:3000/ai');
  console.log('Gemini key configured ✓');
});

