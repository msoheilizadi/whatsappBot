import axios from "axios";
import dotenv from "dotenv";
dotenv.config();

const apiKey = process.env.OPENAI_API_KEY;

import fs from "fs";
import path from "path";

export function loadKnowledgeBase() {
  const filePath = path.join(__dirname, "knowledge.json");
  const file = fs.readFileSync(filePath, "utf8");
  return JSON.parse(file); // assume each item has { text: "...", embedding: [...] }
}

// Simple keyword-based matching (no embeddings)
export function getRelevantInfo(question, knowledgeBase) {
  const keywords = [
    "هوراد",
    "معمار",
    "طراح",
    "رامسر",
    "واحد",
    "مشخصات",
    "موقعیت",
    "استخر",
    "لابی",
    "مساحت",
    "متراژ",
  ];
  const lowerQuestion = question.toLowerCase();

  return knowledgeBase.filter((info) =>
    keywords.some(
      (keyword) =>
        lowerQuestion.includes(keyword) && info.text.toLowerCase().includes(keyword)
    )
  );
}

export async function askOpenAI(userQuestion) {
  console.log("User question:", userQuestion);

  const knowledgeBase = loadKnowledgeBase();

  const matchedData = getRelevantInfo(userQuestion, knowledgeBase);

  if (matchedData.length === 0) {
    return "متاسفم، پاسخی در داده‌های من برای این سوال پیدا نشد.";
  }

  try {
    const response = await axios.post(
      "https://api.openai.com/v1/chat/completions",
      {
        model: "gpt-4o-mini",  // or "gpt-4", or "gpt-3.5-turbo"
        messages: [
          {
            role: "system",
            content: `شما یک دستیار هوشمند هستید که فقط باید بر اساس اطلاعات زیر پاسخ بدهید:\n- ${matchedData
              .map((item) => item.text)
              .join("\n- ")}\nفقط اگر اطلاعات بالا پاسخ را شامل می‌شد، پاسخ بده. در غیر این صورت بگو "پاسخی در داده‌ها یافت نشد."`,
          },
          { role: "user", content: userQuestion },
        ],
        temperature: 0,
      },
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
      }
    );

    const reply = response.data.choices[0].message.content;
    console.log("OpenAI response:", reply);
    return reply;
  } catch (error) {
    console.error("Error from OpenAI:", error.response?.data || error.message);
    return "خطا در پردازش سوال";
  }
}
