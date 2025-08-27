import dotenv from "dotenv";
dotenv.config();

const GREEN_API_URL = process.env.GREEN_API_URL;
const GREEN_API_TOKEN = process.env.GREEN_API_TOKEN;

import axios from "axios";

export async function sendMessage(chatId, message) {
  try {
    const response = await axios.post(
      `${GREEN_API_URL}/sendMessage/${GREEN_API_TOKEN}`,
      {
        chatId, // the WhatsApp chat you want to send to
        message, // the text you want to send
        linkPreview: true,
        typePreview: "large",
      }
    );
    return response.data;
  } catch (error) {
    console.error(
      "Error sending message:",
      error.response?.data || error.message
    );
    throw error;
  }
}

export async function sendInteractiveButtons(chatId, message) {
  const payload = {
    chatId: chatId,
    body: message,

    buttons: [
      {
        buttonId: "1",
        buttonText:  "درخواست وقت مشاوره",
      },
    ],
  };

  axios
    .post(`${GREEN_API_URL}/sendInteractiveButtonsReply/${GREEN_API_TOKEN}`, payload, {
      headers: { "Content-Type": "application/json" },
    })
    .then((res) => {
      console.log("✅ Sent:", res.data);
    })
    .catch((err) => {
      console.error("❌ Error:", err.response?.data || err.message);
    });
}
