# Astaha07

## Запуск
Нужен Node.js 22.6+.

    npm install
    cp .env.example .env.local
    npm test
    npm run dev      # http://localhost:3000

## Деплой на Vercel
Загрузите проект в GitHub, в Vercel выберите Add New → Project, импортируйте репозиторий.
При желании добавьте переменную COINGECKO_API_KEY.

## Источники (ключи не обязательны)
CoinGecko (рынок), Binance Public API (свечи), Alternative.me (Fear & Greed).

## Реализовано
Обзор рынка, топ-100 с поиском и сортировкой, избранное (в браузере), график с 9 таймфреймами,
EMA, RSI, объём, уровни и структура по свингам, тесты индикаторов.

## Пока не сделано
Авторизация и база данных, портфель, алерты, скринер, новости, AI-аналитик, heatmap,
MACD/Bollinger/SMA на графике, funding и OI, светлая тема.
