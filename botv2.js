import express from "express";
import cors from "cors";
import bodyParser from "body-parser";

import {
  writeInterestClient,
  readInitialUserPhones,
  checkUserByPhone,
  confirmSent,
} from "./db/queries.js";

import { askOpenAI } from "./gpt.js";
import {
  sendInteractiveButtons,
  sendMessage,
  sendPictureFromFile,
} from "./botAPI.js";

const app = express();
app.use(cors());
app.use(bodyParser.json());

// webhooks
app.post("/", async (req, res) => {
  console.log("Incoming webhook:", req.body);

  const notification = req.body;
  const chatId = notification?.senderData?.chatId;

  let message = null;

  // Handle template button replies
  if (
    notification?.messageData?.typeMessage === "templateButtonsReplyMessage"
  ) {
    message =
      notification?.messageData?.templateButtonReplyMessage
        ?.selectedDisplayText;
  }
  // Handle interactive button responses (this is what you're receiving)
  else if (
    notification?.messageData?.typeMessage === "interactiveButtonsResponse"
  ) {
    message =
      notification?.messageData?.interactiveButtonsResponse?.selectedButtonText;
  }
  // Handle regular text messages
  else if (notification?.messageData?.typeMessage === "textMessage") {
    message = notification?.messageData?.textMessageData?.textMessage;
  }

  console.log(`Message from ${chatId}: ${message}`);

  if (chatId === "989015745264@c.us") {
    if (message === "stop") {
      stopRequested = true;
    } else if (message === "start" && stopRequested == true) {
      stopRequested = false;
      let userData = await readInitialUserPhones();
      console.log(userData);
      sendInitialMessage(userData);
    }
  }

  checkAndRespondCampaign(message, chatId);

  res.sendStatus(200);
});

app.listen(3000, () => console.log("Server running on port 3000"));

// Function to format phone number
function formatPhoneNumber(input) {
  if (!input) return null;

  let cleaned = input.toString().replace(/\D/g, "");

  // If starts with 0 and has 11 digits (like 0912...), convert to +98 format
  if (cleaned.startsWith("0") && cleaned.length === 11) {
    cleaned = "98" + cleaned.slice(1); // Replace leading 0 with 98
  }

  // Must be valid length after conversion
  if (cleaned.length < 10 || cleaned.length > 15) {
    return null;
  }

  return `${cleaned}@c.us`;
}

// Function to send the file to a specific phone number
const sendUserInfoToPhone = async (phoneNumber, crmPhoneNumber) => {
  try {
    if (!phoneNumber) {
      console.error("❌ Invalid phone number format");
      return;
    }

    const result = await checkUserByPhone(phoneNumber);

    const formattedNumber = formatPhoneNumber(phoneNumber); // Ensure it starts with "+"

    const message = `
📌 **User Information**:
──────────────────────
🔹 *Name:* ${result["fname"]} ${result["lname"]}
🔹 *WhatsappID:* ${formattedNumber}
🔹 *Phone To Call:* ${result["whatsappid"]}
──────────────────────
✅ User data successfully retrieved.
        `;

    const formattedWhatsappNumber2 = formatPhoneNumber(crmPhoneNumber);

    // Send message
    try {
      await sendMessage(formattedWhatsappNumber2, message);
      console.log(`✅ Sent message to ${phoneNumber}`);
    } catch (err) {
      console.error(`❌ Failed to send to ${phoneNumber}: ${err.message}`);
    }
    console.log(`✅ Sent user info to ${formattedWhatsappNumber2}`);
  } catch (error) {
    console.error(`❌ Error sending user info to ${phoneNumber}:`, error);
  }
};

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function sendInitialMessage(userList) {
  const batchSize = 5;
  const greetings = [
    "با سلام و احترام",
    "با درود و احترام",
    "با عرض ادب و احترام",
  ];

  for (let i = 0; i < userList.length; i += batchSize) {
    console.log("Starting to send initial messages...");

    if (stopRequested) {
      console.log("🚫 Bot has been stopped!");
      const adminNumber = formatPhoneNumber("989015745264");
      await sendMessage(adminNumber, "Operation has been stopped");
      break;
    }

    const batch = userList.slice(i, i + batchSize);
    const selectedGreeting =
      greetings[Math.floor(Math.random() * greetings.length)];

    for (const user of batch) {
      if (stopRequested) {
        console.log("🚫 Bot has been stopped!");
        const adminNumber = formatPhoneNumber("989015745264");
        await sendMessage(adminNumber, "Operation has been stopped");
        break;
      }

      let phoneNumber = formatPhoneNumber(user["whatsappid"]);
      if (!phoneNumber) {
        console.warn(`❌ Skipping invalid number: ${user["whatsappid"]}`);
        // با همکاری *وکلای رسمی و مجرب در اروپا و امارات،* فرصتی ویژه، رایگان و تخصصی برای مشاوره در خصوص اخذ اقامت کشورهای منتخب اروپا ارائه می‌نماید:
        // 🇪🇸 اسپانیا – 🇩🇪 آلمان – 🇦🇹 اتریش – 🇬🇷 یونان – 🇭🇺 مجارستان – 🇫🇷 فرانسه

        // همچنین، *برنامه اختصاصی اقامت و اشتغال پزشکان در امارات* از طریق خرید ملک با شرایط استثنایی، صرفاً با ظرفیت محدود در دسترس خواهد بود.

        // 📩 برای رزرو وقت *مشاوره اختصاصی* کلمه «*مشاوره*» را ارسال فرمایید.

        // https://a-land.ir/ 🌐

        // ( لطفاً از خاموش بودن ‼️VPN‼️اطمینان حاصل فرمایید)

        // با احترام
        // *محمدی* | نماینده A LAND
        // 📍 تهران، اندرزگو – وطن‌پور شمالی، پلاک ۵، طبقه اول غربی

        // ۰۲۱-۲۲۲۳۵۰۰۱ | ۰۲۱-۲۲۲۳۵۰۰۳📞`;
      } else {
        let initialMessage311Bouldevard = `${selectedGreeting}
${user["gender"]} دکتر ${user["lname"]}

مؤسسه بین‌المللی *A LAND* با همکاری وکلای رسمی و مجرب در اروپا و امارات، فرصت ویژه، رایگان و تخصصی برای مشاوره حقوقی از جمله اخذ اقامت کشورهای اروپایی و همچنین کشور امارات از طریق خرید ملک برای شما و خانواده‌تان فراهم کرده است:

🇪🇸اسپانیا – 🇩🇪آلمان – 🇦🇹اتریش – 🇬🇷یونان – 🇭🇺مجارستان – 🇫🇷فرانسه
 🇦🇪امارات متحد عربی 

🌐 لینک اطلاعات و جزئیات: 
https://a-land.ir/

(لطفاً از خاموش بودن ‼️VPN‼️اطمینان حاصل فرمایید)

با احترام،
محمدی | نماینده A LAND

📍 تهران، بلوار اندرزگو، وطن‌پور شمالی، پلاک ۵، طبقه اول
📞 ۰۲۱-۲۲۲۳۵۰۰۱ | ۰۲۱-۲۲۲۳۵۰۰۳

WhatsApp +971 56 822 3828
WhatsApp +351 910 8080 81
WhatsApp +43 676 7046 223`;

        let initialMessage311Bouldevard2 = `برای رزرو وقت مشاوره حضوری یا تلفنی، لطفاً کلمه *«مشاوره»* را ارسال نمایید.

محمدی – نماینده A LAND 🇪🇺🇦🇪`;

        try {
          await sendPictureFromFile(
            phoneNumber,
            "./aland3.jpg",
            initialMessage311Bouldevard
          );
          await sendInteractiveButtons(
            phoneNumber,
            initialMessage311Bouldevard2
          );
          await confirmSent(user);
          console.log(
            `⏳ Waiting 5 seconds before sending buttons to ${phoneNumber}...`
          );

          await delay(15000); // 5 seconds delay between messages
          console.log(`✅ Sent message to ${phoneNumber}`);
        } catch (err) {
          console.error(`❌ Failed to send to ${phoneNumber}: ${err.message}`);
        }

        try {
          const adminNumber = formatPhoneNumber("989015745264");
          await sendMessage(adminNumber, `message sent to ${phoneNumber}`);
        } catch (err) {
          console.error(`❌ Failed to notify admin: ${err.message}`);
        }
      }
    }
  }
}
async function checkAndRespondCampaign(userResponseLower, userPhone) {
  try {
    //let userRecord = await checkUserByPhone(userPhone);
    const result = await checkUserByPhone(userPhone);
    await writeInterestClient(
      result["fname"],
      result["lname"],
      result["whatsappid"]
    );
    if (
      userResponseLower == "مشاوره" ||
      userResponseLower == " مشاوره" ||
      userResponseLower == "رزرو و مشاوره" ||
      userResponseLower == "درخواست وقت مشاوره"
    ) {
      await sendUserInfoToPhone(userPhone, "989015745264");
      await sendMessage(
        userPhone,
        `✅ اطلاعات شما با موفقیت ثبت شد.
تیم ما در اسرع وقت با شما تماس خواهد گرفت.`
      );
    }
  } catch (err) {
    console.log(err);
  }
}

let stopRequested = false;

let userData = await readInitialUserPhones();
console.log(userData);

await sendInitialMessage(userData);
