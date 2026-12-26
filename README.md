# best brands boti

[@Toshkentstore_bot](https://t.me/Toshkentstore_bot): Telegram bot, Telegram ichida ochiladigan do'kon va admin panel.

## Joylash (Vercel)
1. [Loyihani import qiling](https://vercel.com/new/import?s=https://github.com/polvonovmuhammadyoqub-code/best-brands-bot). **Environment Variables** ga `BOT_TOKEN` nomi bilan BotFather tokenini yozing va **Deploy** ni bosing.
2. Loyihada **Storage → Create → Blob** ni tanlang, kirish turi **Private**, hudud Frankfurt. Uni shu loyihaga ulang.
3. **Deployments → oxirgisi → ⋯ → Redeploy**.
4. Brauzerda `https://LOYIHA.vercel.app/api/setup` ni oching. To'rttasi ham "tayyor" bo'lishi kerak.
5. Do'kon egasi botga `/start` yozadi va bosh admin bo'lib yoziladi. Panel: `/panel`.

## Tokenni almashtirish
BotFather → `/revoke` → yangi tokenni Vercel'dagi `BOT_TOKEN` ga yozing → Redeploy → `/api/setup` ni qayta oching.
Tokenni kodga, GitHub'ga yoki chatga yozmang: repo ochiq.

## Tuzilishi
- `api/bot.js` bot javoblari, `api/order.js` buyurtma, `api/admin.js` admin panel amallari
- `api/k.js` ulashilgan kiyim havolasi (`/k/ID`), Telegramda surati bilan chiqadi
- `lib/seed.js` boshlang'ich mahsulotlar (keyin hammasi panelda o'zgaradi)
- `public/` do'kon sahifasi va `admin.html`

Mijoz ma'lumotlari va buyurtmalar kodda emas, yopiq Blob omborida saqlanadi.
