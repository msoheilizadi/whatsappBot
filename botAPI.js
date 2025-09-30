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
        buttonText: "درخواست وقت مشاوره",
      },
    ],
  };

  axios
    .post(
      `${GREEN_API_URL}/sendInteractiveButtonsReply/${GREEN_API_TOKEN}`,
      payload,
      {
        headers: { "Content-Type": "application/json" },
      }
    )
    .then((res) => {
      console.log("✅ Sent:", res.data);
    })
    .catch((err) => {
      console.error("❌ Error:", err.response?.data || err.message);
    });
}

export async function sendPictureFromFile(chatId, filePath, caption = "") {
  const FormData = (await import("form-data")).default;
  const fs = (await import("fs")).default;
  const path = (await import("path")).default;

  try {
    // Check if file exists
    if (!fs.existsSync(filePath)) {
      throw new Error(`File not found: ${filePath}`);
    }

    // Create form data
    const form = new FormData();
    form.append("chatId", chatId);
    if (caption) {
      form.append("caption", caption);
    }

    // Get filename and create read stream
    const fileName = path.basename(filePath);
    const fileStream = fs.createReadStream(filePath);
    form.append("file", fileStream, fileName);

    const response = await axios.post(
      `${GREEN_API_URL}/sendFileByUpload/${GREEN_API_TOKEN}`,
      form,
      {
        headers: {
          ...form.getHeaders(),
        },
        timeout: 30000, // 30 second timeout
        maxContentLength: Infinity,
        maxBodyLength: Infinity,
      }
    );

    console.log("✅ Picture sent from file:", response.data);
    return response.data;
  } catch (error) {
    console.error(
      "Error sending picture from file:",
      error.response?.data || error.message
    );
    throw error;
  }
}
