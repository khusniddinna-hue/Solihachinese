@AGENTS.md

# Soliha Chinese: Telegram mini app

Xitoy tili o'quvchilari uchun Telegram mini app. Egasi dasturchi emas: javoblarni o'zbekcha, oddiy tilda, qadamma-qadam yozing. Interfeys tili: o'zbekcha (lotin).

- **Vercel loyiha nomi:** `solihachinese`
- **Repozitoriy OCHIQ (public):** kalit, token yoki parolni hech qachon commit qilmang.

## Deploy (production)

```bash
npx vercel link --yes --project solihachinese --token "$VERCEL_TOKEN"   # faqat birinchi marta (.vercel/ yo'q bo'lsa)
npx vercel deploy --prod --yes --token "$VERCEL_TOKEN"
```

Tartib: `npx tsc --noEmit` va `npm run build` xatosiz o'tsin, keyin deploy, so'ng manzilni ochib tekshirish. Jadvallarni (`db/schema.sql`) va bo'sh bazaga boshlang'ich darslarni Vercel'dagi build o'zi yozadi (`vercel-build`).

Vercel'dagi muhit o'zgaruvchilari (Production) `.env.example` da sanalgan. Funksiyalar `dub1` hududida, chunki Supabase bazasi Irlandiyada (`eu-west-1`).

### Birinchi sozlash (bir marta)

- Supabase loyihasi: `nbddycnsnmyouehqykht` (`https://nbddycnsnmyouehqykht.supabase.co`). `db/supabase.sql` unga qo'llangan: `app` roli (hali parolsiz, kira olmaydi), `uploads` bucket va uning himoyasi.
- `node scripts/secrets.mjs <yangi-fayl>` parol va fayl kalitini yaratadi. Ekranga faqat xeshli SQL chiqadi: uni Supabase'da bajaring. Haqiqiy qiymatlar faylda: ularni `npx vercel env add` bilan Production'ga kiriting. Qiymatlarni ekranga chiqarmang va commit qilmang.
- `DATABASE_URL`: `postgresql://app.nbddycnsnmyouehqykht:PAROL@POOLER_HOST:6543/postgres`. `POOLER_HOST` Supabase'dagi **Connect, Transaction pooler** oynasida ko'rinadi (`aws-N-eu-west-1.pooler.supabase.com`, N ni taxmin qilib bo'lmaydi).

## Tuzilishi

- `app/api/**`: server so'rovlari. `lib/route.ts` dagi `userRoute` / `adminRoute` Telegram imzosini (`lib/auth.ts`) tekshiradi; har bir yangi yo'l shulardan foydalansin.
- `components/`: ekranlar. `App.tsx` navigatsiya, `tabs.tsx` pastki menyu bo'limlari, `Admin.tsx` va `Editor.tsx` o'qituvchi qismi.
- `db/schema.sql` jadvallar (takror ishga tushirish xavfsiz), `db/content.mjs` boshlang'ich HSK 1 darslari (faqat bo'sh bazaga yoziladi).
- `scripts/assets.mjs`: talaffuz va iyeroglif chiziqlari fayllarini build oldidan tayyorlaydi.
- Ball: `xp_log` da `(user_id, ref)` yagona, shuning uchun bir ish uchun ball ikki marta berilmaydi.
- Fayllar Supabase Storage'dagi yopiq `uploads` bucket'ida; `SUPABASE_URL` bo'lmasa `.uploads/` papkasida.

## Kompyuterda ishga tushirish

Postgres kerak: `DATABASE_URL=... npm run db`, keyin `DATABASE_URL=... TELEGRAM_BOT_TOKEN=... npm run dev`. Ilova faqat Telegram `initData` bilan ochiladi; sinovda imzolangan `window.Telegram.WebApp` soxtalashtiriladi.

## Keyingi reja

Pullik rejim: Click, Payme va kartaga o'tkazib chek yuborish.
