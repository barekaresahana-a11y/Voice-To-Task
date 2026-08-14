const GEMINI_API_KEY = "YOUR_GEMINI_API_KEY";

// Export this so screen components can check if AI is enabled
export const isAIConfigured = () => {
  return !!GEMINI_API_KEY;
};

// Fallback local parser function (if not already defined elsewhere)
const parseLocally = (text) => {
  return {
    title: text,
    date: 'Tomorrow',
    time: '9:00 AM',
  };
};

export const extractTaskDetails = async (text) => {
  if (!text) return null;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `Extract task, date, and time from: "${text}". Return ONLY a JSON object with keys "title", "date", and "time".`,
                },
              ],
            },
          ],
        }),
      }
    );

    const data = await response.json();

    if (data.candidates && data.candidates[0]?.content?.parts[0]?.text) {
      const rawText = data.candidates[0].content.parts[0].text;
      const cleanJson = rawText.replace(/```json|```/g, '').trim();
      return JSON.parse(cleanJson);
    } else {
      return parseLocally(text);
    }
  } catch (error) {
    console.log('Gemini API Error, using local parser fallback:', error);
    return parseLocally(text);
  }
};