import express from "express";

const app = express();
const PORT = process.env.PORT || 3000;

// Set these in Render (Environment Variables)
const TG_TOKEN = process.env.TG_TOKEN;
const TG_CHAT_ID = process.env.TG_CHAT_ID;

app.use(express.json());

// Serve static site files from project root
app.use(express.static(".", { extensions: ["html"] }));

function esc(s = "") {
  return String(s).replace(/\r/g, " ").trim();
}

app.post("/api/telegram", async (req, res) => {
  try {
    if (!TG_TOKEN || !TG_CHAT_ID) {
      return res.status(500).json({ ok: false, error: "Не настроены TG_TOKEN / TG_CHAT_ID на сервере" });
    }

    const { name, phone, service, time, comment } = req.body || {};

    if (!name || String(name).trim().length < 2) {
      return res.status(400).json({ ok: false, error: "Некорректное имя" });
    }

    const text =
      "🛠 Новая заявка с сайта\n\n" +
      `👤 Имя: ${esc(name)}\n` +
      `📞 Телефон: ${esc(phone)}\n` +
      `🔧 Услуга: ${esc(service)}\n` +
      `⏰ Когда удобно: ${esc(time)}\n` +
      `💬 Комментарий: ${esc(comment)}\n` +
      "\n🗺 Адрес сервиса: Ростов-на-Дону, пр. Коммунистический 8/2";

    const url = `https://api.telegram.org/bot${TG_TOKEN}/sendMessage`;

    const tgRes = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: TG_CHAT_ID, text }),
    });

    const data = await tgRes.json().catch(() => ({}));

    if (!tgRes.ok || data.ok === false) {
      return res.status(502).json({ ok: false, error: data.description || "Ошибка Telegram API" });
    }

    return res.json({ ok: true });
  } catch (e) {
    return res.status(500).json({ ok: false, error: e?.message || "Server error" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on ${PORT}`);
});
