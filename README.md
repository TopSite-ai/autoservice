# Автосервис — сайт + отправка заявок в Telegram (Render)

## Что это
- Фронт: `index.html`, `style.css`, `script.js`
- Бэкенд: `server.js` (Express) — принимает форму и отправляет сообщение в Telegram

## Как задеплоить на Render (Free)
1) Загрузи этот проект в GitHub
2) На Render: New → **Web Service** (не Static Site)
3) Environment Variables:
   - `TG_TOKEN` — токен бота (секрет)
   - `TG_CHAT_ID` — chat_id (у тебя: 936947084)
4) Deploy

## Локально (если нужно)
- `npm i`
- `TG_TOKEN=... TG_CHAT_ID=936947084 npm start`
- Открыть http://localhost:3000
