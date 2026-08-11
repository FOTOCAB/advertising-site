require("dotenv").config();

const express = require("express");
const path = require("path");

const app = express();

const PORT = process.env.PORT || 3000;

const BOT_TOKEN = process.env.BOT_TOKEN;
const CHAT_ID = process.env.CHAT_ID;

if (!BOT_TOKEN || !CHAT_ID) {
    console.error("ОШИБКА: BOT_TOKEN или CHAT_ID не указаны");
    process.exit(1);
}

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(express.static(path.join(__dirname)));

app.post("/api/order", async (req, res) => {

    try {

        const {
            name,
            telegram,
            country,
            phone,
            target_username,
            target_id,
            reason
        } = req.body;

        if (
            !name ||
            !telegram ||
            !country ||
            !phone ||
            !target_username ||
            !target_id ||
            !reason
        ) {
            return res.status(400).json({
                error: "Не все поля заполнены"
            });
        }

        const message = `
🔔 НОВАЯ ЗАЯВКА

👤 Имя:
${name}

💬 Telegram:
${telegram}

📱 Телефон:
${country} ${phone}

📢 Username аккаунта:
${target_username}

🆔 ID аккаунта:
${target_id}

📝 Причина:
${reason}
        `.trim();

        const telegramResponse = await fetch(
            `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    chat_id: CHAT_ID,
                    text: message
                })
            }
        );

        const telegramResult =
            await telegramResponse.json();

        if (
            !telegramResponse.ok ||
            !telegramResult.ok
        ) {

            console.error(
                "Ошибка Telegram:",
                telegramResult
            );

            return res.status(500).json({
                error: "Ошибка Telegram"
            });
        }

        res.json({
            success: true
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            error: "Ошибка сервера"
        });
    }
});

app.listen(PORT, () => {

    console.log(
        `Сайт запущен на порту ${PORT}`
    );

});