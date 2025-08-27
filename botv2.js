const { Client, LocalAuth, MessageMedia, List, Buttons } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { Client: PGClient } = require('pg'); 
const axios = require('axios');

const messageOf311Boulevard = `با سلام!

برای سرمایه‌گذاری مطمئن و شروع یک زندگی امن در پروژه خاص و مدرن Boulevard 311 همراه شما هستیم.

• اطلاعات کامل پروژه
• معرفی بهترین گزینه‌ها متناسب با نیاز شما
• همراهی کارشناسان در تمام مراحل انتخاب و خرید

لطفاً نام، نام خانوادگی و شماره تماس خود را ارسال فرمایید تا در کوتاه‌ترین زمان با شما تماس بگیریم.`

const bamxLogoPicture = "C:/Users/Soheil izadi/Desktop/whatsapp campaign/images/311x-logo-01 (1)-Photoroom.png";
const bamxLogoToSend = MessageMedia.fromFilePath(bamxLogoPicture);
const botPhoneNumber = "989002288108";


const app = express();
app.use(cors());
app.use(bodyParser.json());

const db = new PGClient({
    user: "postgres",
    host: "localhost",
    database: "postgres",
    password: "msivampire781",
    port: 5432
});

db.connect();

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));

// API Routes
app.get('/', (req, res) => res.send('✅ Server is running! 🚀'));

app.post("/sendcampaign", (req,res) => {
    const message = req.body.message;
    const usersContacts = req.body.contacts;
    const replyWord = req.body.reply;
    const crmNumber = req.body.crm;
    const userNames = req.body.names;
    //const mediaFile = req.body.media;

    sendInitialMessage(usersContacts, message);

    client.on('message', async (msg) => {
    const userResponse = msg.body.trim().toLowerCase();
    if (userResponse == replyWord) {
            await msg.reply(`
✅ اطلاعات شما با موفقیت ثبت شد.
تیم ما در اسرع وقت با شما تماس خواهد گرفت.
                `);
            console.log(`🔄 Sent confirmation to ${msg.from}`);
            for (var i=0; i < userNames.length; i++){
                if (msg.from == usersContacts[i]){
                    var temp = userNames[i];
                }
            }
            sendUserInfoToPhone(msg.from,crmNumber, temp);
    }

});
    res.json({message: "sendsuccessful"}).status(200);
})

let botConfig = { message: "Hello!", excelFile: "", triggerWord: "start" };
app.post('/api/config', (req, res) => {
    botConfig = req.body;
    console.log("🔧 Bot Config Updated:", botConfig);
    res.json({ status: "success", message: "Configuration updated successfully!" });
});
app.get('/api/config', (req, res) => res.json(botConfig));

app.post("/sendIntialMessage" , (req,res) => {

})

// Initialize WhatsApp Client
const client = new Client({
    authStrategy: new LocalAuth({
        dataPath: './whatsapp_session' // Folder to store session
    }),
    puppeteer: {
        headless: true, // Run headless browser
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    }
});

// Function to check and handle unread messages
const handleUnreadMessages = async () => {
    try {
        const chats = await client.getChats();
        let unreadCount = 0;

        for (const chat of chats) {
            if (chat.unreadCount > 0) {
                unreadCount += chat.unreadCount;
                const messages = await chat.fetchMessages({ limit: chat.unreadCount });
                
                for (const msg of messages) {
                
                    console.log(`📩 Unread message from ${msg.from}: ${msg.body}`);
                    
                    const userResponse = msg.body.trim().toLowerCase();
                    const keywords = ["بلوار ۳۱۱"];
                    
                    if (keywords.includes(userResponse)) {
                        try {
                            await msg.reply(messageOf311Boulevard);
                            console.log(`🔄 Replied to ${msg.from}`);
                        } catch (err) {
                            console.error(`❌ Failed to reply to ${msg.from}:`, err);
                        }
                    } /*else {
                        const aiReply = await askAI(msg.body);
                        await msg.reply(aiReply);
                        console.log(`🤖 AI replied to ${msg.from}`);
                    
                        try {
                            await msg.star();
                            console.log(`🚩 Unrecognized message from ${msg.from} marked as unread.`);
                        } catch (err) {
                            console.error(`❌ Failed to star message from ${msg.from}:`, err);
                        }
                    }*/
                }
            }
        }
        console.log(`📊 Total unread messages: ${unreadCount}`);
    } catch (error) {
        console.error('❌ Error checking unread messages:', error);
    }
};

// Function to format phone number
function formatPhoneNumber(input) {
    if (!input) return null;

    let cleaned = input.toString().replace(/\D/g, '');

    // If starts with 0 and has 11 digits (like 0912...), convert to +98 format
    if (cleaned.startsWith('0') && cleaned.length === 11) {
        cleaned = '98' + cleaned.slice(1); // Replace leading 0 with 98
    }

    // Must be valid length after conversion
    if (cleaned.length < 10 || cleaned.length > 15) {
        return null;
    }

    return `${cleaned}@c.us`;
}


function extractUserDetails(message) {
    if (!message) return { firstName: '', lastName: '', phone: '' };

    // Convert Persian digits to English
    const convertPersianDigits = (str) =>
        str.replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));

    // Normalize message (for phone extraction)
    const normalized = convertPersianDigits(message);

    // Match possible phone numbers
    const phoneRegex = /(?:\+?\d{1,3})?[\s\-]?\d{3,4}[\s\-]?\d{3,4}[\s\-]?\d{3,4}/g;
    const phoneMatch = normalized.match(phoneRegex);
    const phone = phoneMatch ? phoneMatch[0].replace(/[\s\-]/g, '') : '';

    // Convert matched phone number back to Persian to find its index in original message
    const toPersianDigits = (str) =>
        str.replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);

    let namePart = message;
    if (phoneMatch) {
        const persianPhoneMatch = toPersianDigits(phoneMatch[0]);
        const index = message.indexOf(phoneMatch[0]) !== -1
            ? message.indexOf(phoneMatch[0])
            : message.indexOf(persianPhoneMatch);

        namePart = index !== -1 ? message.substring(0, index).trim() : message.trim();
    }

    // Split name into parts
    const parts = namePart.trim().split(/\s+/);
    const firstName = parts[0] || '';
    const lastName = parts.slice(1).join(' ') || '';

    console.log("first name:", firstName);
    console.log("last name:", lastName);
    console.log("phone:", phone);

    return { firstName, lastName, phone };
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
🔹 *Phone To Call:* ${result["callnumber"]}
──────────────────────
✅ User data successfully retrieved.
        `;

        console.log(crmPhoneNumber);

        const formattedWhatsappNumber2 = formatPhoneNumber(crmPhoneNumber);

        // Wait until the client is ready
        if (!client.info || !client.info.wid) {
            console.error("❌ Client not ready yet!");
            return;
        }

        // Send message
        await client.sendMessage(formattedWhatsappNumber2, message);
        console.log(`✅ Sent user info to ${formattedWhatsappNumber2}`);

    } catch (error) {
        console.error(`❌ Error sending user info to ${formattedWhatsappNumber2}:`, error);
    }
};


// Send the initial customized message to the user
const sendInitialMessage = async (userList, message) => {


    //const phoneNumber = formatPhoneNumber(user['phone number']);
    /*const message = `با سلام و احترام خدمت پزشکان و کادر محترم بیمارستان‌های نیکان،

در راستای قدردانی از زحمات بی‌دریغ شما عزیزان و با حمایت مدیریت محترم بیمارستان نیکان، مفتخر هستیم اعلام کنیم که خدمات مشاوره حرفه‌ای و رایگان حقوقی برای شما گرامیان فراهم شده است.

با توجه به نیاز به اطلاع‌رسانی صحیح و پاسخگویی به پرسش‌های متعدد در زمینه امور حقوقی و مهاجرتی، این خدمات به شما امکان می‌دهد که با اطمینان خاطر و آگاهی کامل، تصمیمات مهم زندگی خود را اتخاذ کنید.

👨‍⚖️ وکلای مجرب و کارشناسان حقوقی بومی کشورهای اروپایی، پاسخگوی نهایی سوالات شما خواهند بود و اطلاعاتی دقیق، به‌روز و موثق را در اختیارتان قرار خواهند داد.

🔹 هدف ما، ایجاد احساس آرامش، امنیت و اطمینان خاطر در مسیر حقوقی و مهاجرتی شماست.

برای دریافت مشاوره کلمه مشاوره را ارسال نمایید

با احترام،
تیم مشاوره حقوقی A Land`;
  
    // const media = MessageMedia.fromFilePath('C:\\Users\\Soheil izadi\\Desktop\\whatsapp campaign\\IMG_1877-Photoroom-300x300.png');

    try {
        await client.sendMessage(`${phoneNumber}@c.us`, message, { linkPreview: true });
        console.log(`✅ Sent message to ${phoneNumber}`);
    } catch (error) {
        console.error(`❌ Error sending message to ${phoneNumber}:`, error);
    }*/ 
    
        for (let i = 0; i < userList.length; i++) {
            const phoneNumber = formatPhoneNumber(userList[i]);
    
            if (!phoneNumber) {
                console.warn(`❌ Skipping invalid number: ${userList[i]}`);
                continue;
            }
    
            try {
                await client.sendMessage(phoneNumber, message, { linkPreview: true });
                console.log(`✅ Sent message to ${phoneNumber}`);
            } catch (err) {
                console.error(`❌ Failed to send to ${phoneNumber}: ${err.message}`);
            }
        }
};

const sendInitialMessageWithMedia = async (userList, message, media) => {


    //const phoneNumber = formatPhoneNumber(user['phone number']);
    /*const message = `با سلام و احترام خدمت پزشکان و کادر محترم بیمارستان‌های نیکان،

در راستای قدردانی از زحمات بی‌دریغ شما عزیزان و با حمایت مدیریت محترم بیمارستان نیکان، مفتخر هستیم اعلام کنیم که خدمات مشاوره حرفه‌ای و رایگان حقوقی برای شما گرامیان فراهم شده است.

با توجه به نیاز به اطلاع‌رسانی صحیح و پاسخگویی به پرسش‌های متعدد در زمینه امور حقوقی و مهاجرتی، این خدمات به شما امکان می‌دهد که با اطمینان خاطر و آگاهی کامل، تصمیمات مهم زندگی خود را اتخاذ کنید.

👨‍⚖️ وکلای مجرب و کارشناسان حقوقی بومی کشورهای اروپایی، پاسخگوی نهایی سوالات شما خواهند بود و اطلاعاتی دقیق، به‌روز و موثق را در اختیارتان قرار خواهند داد.

🔹 هدف ما، ایجاد احساس آرامش، امنیت و اطمینان خاطر در مسیر حقوقی و مهاجرتی شماست.

برای دریافت مشاوره کلمه مشاوره را ارسال نمایید

با احترام،
تیم مشاوره حقوقی A Land`;
  
    // const media = MessageMedia.fromFilePath('C:\\Users\\Soheil izadi\\Desktop\\whatsapp campaign\\IMG_1877-Photoroom-300x300.png');

    try {
        await client.sendMessage(`${phoneNumber}@c.us`, message, { linkPreview: true });
        console.log(`✅ Sent message to ${phoneNumber}`);
    } catch (error) {
        console.error(`❌ Error sending message to ${phoneNumber}:`, error);
    }*/ 
    const mediaToSend = MessageMedia.fromFilePath(media);

    for (let i = 0; i < userList.length; i++) {
        const phoneNumber = formatPhoneNumber(userList[i]);

        if (!phoneNumber) {
            console.warn(`❌ Skipping invalid number: ${userList[i]}`);
            continue;
        }

        try {
            await client.sendMessage(phoneNumber, mediaToSend, { caption: message });
            console.log(`✅ Sent message to ${phoneNumber}`);
        } catch (err) {
            console.error(`❌ Failed to send to ${phoneNumber}: ${err.message}`);
        }
    }
};

// Function to validate number (for age and date)
const validateNumber = (number) => {
    const regex = /^[0-9]+$/;
    return regex.test(number);
};

async function checkUserByPhone(phone) {
    try {
        const res = await db.query('SELECT * FROM costumersid WHERE phonenumber = $1', [phone]);
        return res.rows[0] || null;
    } catch (err) {
        console.error('❌ Error checking user by phone:', err);
        throw err; // Rethrow to handle it in the message handler
    }
}

async function insertPhoneOnly(phone) {
    try {
        await db.query('INSERT INTO costumersid (phonenumber) VALUES ($1)', [phone]);
    } catch (err) {
        console.error('❌ Error inserting phone:', err);
        throw err;
    }
}

async function updateNameForPhone(phone, firstName, lastName, call) {
    try {
        console.log(typeof call);
        console.log(call);
        await db.query('UPDATE costumersid SET fname = $1, lname = $2, callnumber = $3 WHERE phonenumber = $4', [firstName, lastName, call, phone]);
    } catch (err) {
        console.error('❌ Error updating name for phone:', err);
        throw err;
    }
}



const askAI = async (userMessage) => {
    const apiKey = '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'; // Get from huggingface.co
    const endpoint = 'https://api-inference.huggingface.co/models/gpt2'; // Smaller model (GPT-2)

    try {
        const response = await axios.post(
            endpoint,
            {
                inputs: userMessage,
                parameters: { temperature: 0.7, max_new_tokens: 150 },
            },
            {
                headers: {
                    Authorization: `Bearer ${apiKey}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        const aiReply = response.data.generated_text || response.data[0]?.generated_text;
        return aiReply.trim();
    } catch (error) {
        console.error('❌ Error talking to Huggingface AI:', error.response ? error.response.data : error.message);
        return "متاسفم، مشکلی در ارتباط با سرور پیش آمده.";
    }
};

async function checkAndRespond(userResponseLower, userPhone, msg) {
    
    try {
        let userRecord = await checkUserByPhone(userPhone);

        if (userResponseLower === "بلوار ۳۱۱"  || userResponseLower === "311 Boulevard" || userResponseLower === "Boulevard 311" || userResponseLower === "بلوار۳۱۱" || userResponseLower === "بلوار 311" || userResponseLower === "بلوار311") {
            if (!userRecord) {
                // Phone not in database, insert only phone
                await insertPhoneOnly(userPhone);
                userRecord = await checkUserByPhone(userPhone);
                await client.sendMessage(userPhone,  bamxLogoToSend, {});

                await client.sendMessage(userPhone, messageOf311Boulevard);
                console.log(`✅ Inserted phone and sent info message to ${userPhone}`);
            } else {
                await msg.reply(messageOf311Boulevard);
                console.log(`ℹ️ User already exists: ${userPhone}`);
            }
        } 
        else if (userRecord && !userRecord.fname) {
            // Phone exists but no name -> Get and Save Name
            const { firstName, lastName, phone: callNumber} = await extractUserDetails(userResponse);
            console.log("callNumber");
            console.log(callNumber);
            await updateNameForPhone(userPhone, firstName, lastName, callNumber);
            userRecord = await checkUserByPhone(userPhone);

            await msg.reply(`✅ اطلاعات شما با موفقیت ثبت شد.
تیم ما در اسرع وقت با شما تماس خواهد گرفت.`);
            console.log(`✅ Saved name for ${userPhone}`);
            await sendUserInfoToPhone(userPhone, '989015745264');
        } 
        else if (userRecord && userRecord.fname) {
            // Already complete
            await msg.reply(`✅ اطلاعات شما قبلا ثبت شده است. لطفاً منتظر تماس کارشناسان ما باشید.`);
            console.log(`ℹ️ Already has name and phone: ${userPhone}`);
        } 
        else {
            // Ignore or handle unexpected messages
            console.log(`ℹ️ Ignored unrelated message from ${userPhone}: ${userResponse}`);
        }

    } catch (error) {
        console.error('❌ Error processing message:', error);
    }
    
}

client.on('message', async (msg) => {
    
    checkAndRespond((msg.body.trim()).toLowerCase(), formatPhoneNumber(msg.from), msg);

    /*const userResponse = msg.body.trim();
    const userResponseLower = userResponse.toLowerCase();
    const userPhone = formatPhoneNumber(msg.from); // You already have a function for formatting
    
    try {
        let userRecord = await checkUserByPhone(userPhone);

        if (userResponseLower === "بلوار ۳۱۱"  || userResponseLower === "311 Boulevard" || userResponseLower === "Boulevard 311" || userResponseLower === "بلوار۳۱۱" || userResponseLower === "بلوار 311" || userResponseLower === "بلوار311") {
            if (!userRecord) {
                // Phone not in database, insert only phone
                await insertPhoneOnly(userPhone);
                userRecord = await checkUserByPhone(userPhone);
                await client.sendMessage(userPhone,  bamxLogoToSend, {});

                await client.sendMessage(userPhone, messageOf311Boulevard);
                console.log(`✅ Inserted phone and sent info message to ${userPhone}`);
            } else {
                await msg.reply(messageOf311Boulevard);
                console.log(`ℹ️ User already exists: ${userPhone}`);
            }
        } 
        else if (userRecord && !userRecord.fname) {
            // Phone exists but no name -> Get and Save Name
            const { firstName, lastName, phone: callNumber} = await extractUserDetails(userResponse);
            console.log("callNumber");
            console.log(callNumber);
            await updateNameForPhone(userPhone, firstName, lastName, callNumber);
            userRecord = await checkUserByPhone(userPhone);

            await msg.reply(`✅ اطلاعات شما با موفقیت ثبت شد.
تیم ما در اسرع وقت با شما تماس خواهد گرفت.`);
            console.log(`✅ Saved name for ${userPhone}`);
            await sendUserInfoToPhone(userPhone, '989015745264');
        } 
        else if (userRecord && userRecord.fname) {
            // Already complete
            await msg.reply(`✅ اطلاعات شما قبلا ثبت شده است. لطفاً منتظر تماس کارشناسان ما باشید.`);
            console.log(`ℹ️ Already has name and phone: ${userPhone}`);
        } 
        else {
            // Ignore or handle unexpected messages
            console.log(`ℹ️ Ignored unrelated message from ${userPhone}: ${userResponse}`);
        }

    } catch (error) {
        console.error('❌ Error processing message:', error);
    }*/
    
});

// Initialize WhatsApp Client
client.on('qr', (qr) => {
    console.log("📌 Scan this QR code to log in:");
    qrcode.generate(qr, { small: true });
});

client.on('authenticated', () => {
    console.log('✅ Authenticated successfully!');
});

client.on('auth_failure', msg => {
    console.error('❌ Authentication failed:', msg);
});


client.on('ready', async () => {
    console.log("🚀 WhatsApp bot is now ready!");
    
    console.log("🚀 Bot is checking unread messages...");
    await handleUnreadMessages();
});

// Start the client
client.initialize();
