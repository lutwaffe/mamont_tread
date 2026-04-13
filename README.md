# MamontTrade

Торговая платформа для игровых предметов — маркет, аукцион, обмен.

## Структура проекта

```
mamont_tread/
├── app-master-main/   # React-фронтенд
└── backend/           # Node.js + Express + Prisma бэкенд
```

## Быстрый старт

### 1. Бэкенд

```bash
cd backend

# Скопируйте и заполните .env
cp .env.example .env
# DATABASE_URL=postgresql://postgres:ВАШ_ПАРОЛЬ@localhost:5432/mamont
# JWT_SECRET=длинный_случайный_секрет
# STEAM_API_KEY=ваш_ключ (https://steamcommunity.com/dev/apikey)
# SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS — ваш SMTP

npm install
npx prisma migrate dev --name init
npm run dev
# Сервер запустится на http://localhost:5000
```

### 2. Фронтенд

```bash
cd app-master-main

cp .env.example .env
# REACT_APP_API_URL=http://localhost:5000

npm install
npm start
# Откроется http://localhost:3000
```

## Что было исправлено

| Файл | Проблема | Исправление |
|---|---|---|
| `src/App.js` | JSX-блок `<Routes>` вне компонента — ошибка компиляции | Удалён лишний блок |
| `backend/src/app.ts` | `cors()` без ограничений — открытый CORS | `cors({ origin: FRONTEND_URL })` |
| `backend/src/app.ts` | `auctionService.checkExpiredLots()` нигде не вызывался | Добавлен `setInterval` раз в 60 сек |
| `backend/src/websocket/bidSocket.ts` | Ставки принимались напрямую через WS без авторизации | Удалён обработчик `new-bid`, только broadcast |
| `backend/src/controllers/lotController.ts` | Ставки не транслировались в реальном времени | Добавлен `broadcastBid` после успешной ставки |
| `backend/src/routes/items.ts` | `/user/my-items` шёл после `/:id` — перехватывался как id | Статичный маршрут перед динамическим |
| `backend/src/routes/lots.ts` | `/user/my-lots` шёл после `/:id` | Статичный маршрут перед динамическим |
| `src/components/Header.jsx` | Кнопка Steam была `<div>` — не работал переход | Заменена на `<a href="...">` |
| Круговой импорт | `app.ts` ↔ `lotController.ts` | Вынесен singleton `config/socket.ts` |

