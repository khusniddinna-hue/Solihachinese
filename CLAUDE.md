@AGENTS.md

# Soliha Chinese: Telegram mini app

Xitoy tili o'quvchilari uchun Telegram mini app. Egasi dasturchi emas: javoblarni o'zbekcha, oddiy tilda, qadamma-qadam yozing. Interfeys tili: o'zbekcha (lotin).

- **Vercel loyiha nomi:** `solihachinese`
- **Repozitoriy OCHIQ (public):** kalit, token yoki parolni hech qachon commit qilmang.

## Deploy (production)

Vercel loyihasi shu GitHub repozitoriysiga ulangan. Production tarmog'i: `claude/project-thread-0uy68s` (repozitoriyning asosiy tarmog'i). **Unga tushgan har bir commit darhol o'quvchilar ko'radigan ilovaga chiqadi**, shuning uchun boshqa tarmoqda ishlang va asosiy tarmoqqa faqat egasi rozi bo'lgach qo'shing.

Tartib:

1. `npm run build`, keyin `npx tsc --noEmit` xatosiz o'tsin (tsc uchun kerakli fayllarni build yaratadi).
2. O'zgarishni asosiy tarmoqqa qo'shing. Vercel uni o'zi yig'adi va chiqaradi.
3. Manzil ochilishini va `/api/home` kirishsiz 401 qaytarishini tekshiring.

Boshqa tarmoqlar uchun Vercel sinov nusxasini (preview) yig'adi, lekin unda ilova ishlamaydi: baza va kalitlar faqat Production uchun kiritilgan. Jadvallarni (`db/schema.sql`) va bo'sh bazaga boshlang'ich darslarni build o'zi yozadi (`vercel-build`).

Ikkinchi yo'l, terminaldan:

```bash
npx vercel link --yes --project solihachinese --token "$VERCEL_TOKEN"   # faqat birinchi marta (.vercel/ yo'q bo'lsa)
npx vercel deploy --prod --yes --token "$VERCEL_TOKEN"
```

Claude'ning bulut muhitidan bu buyruqni Vercel'ning robotlardan himoyasi to'xtatadi ("This request requires a challenge to be completed"). Uni chetlab o'tishga urinmang, GitHub orqali chiqaring.

Vercel'dagi muhit o'zgaruvchilari (Production) `.env.example` da sanalgan. Funksiyalar `dub1` hududida, chunki Supabase bazasi Irlandiyada (`eu-west-1`).

### Birinchi sozlash (bir marta)

- Supabase loyihasi: `nbddycnsnmyouehqykht` (`https://nbddycnsnmyouehqykht.supabase.co`). `db/supabase.sql` unga qo'llangan: `app` roli (paroli o'rnatilgan, faqat Vercel'dagi `DATABASE_URL` da), `uploads` bucket va uning himoyasi.
- `node scripts/secrets.mjs <yangi-fayl>` parol va fayl kalitini yaratadi. Ekranga faqat xeshli SQL chiqadi: uni Supabase'da bajaring. Haqiqiy qiymatlar faylda: ularni `npx vercel env add` bilan Production'ga kiriting. Qiymatlarni ekranga chiqarmang va commit qilmang.
- `DATABASE_URL`: `postgresql://app.nbddycnsnmyouehqykht:PAROL@POOLER_HOST:6543/postgres`. `POOLER_HOST` Supabase'dagi **Connect, Transaction pooler** oynasida ko'rinadi (`aws-N-eu-west-1.pooler.supabase.com`, N ni taxmin qilib bo'lmaydi). `aws-1` bu loyihaga to'g'ri kelmadi: build `tenant/user ... not found` xatosi bilan to'xtagan.

## Tuzilishi

- `app/api/**`: server so'rovlari. `lib/route.ts` dagi `userRoute` / `adminRoute` Telegram imzosini (`lib/auth.ts`) tekshiradi; har bir yangi yo'l shulardan foydalansin.
- Kirish ruxsati: `users.access` (`new`, `pending`, `approved`, `denied`), qarorni faqat `lib/entry.ts` dagi `decide` o'zgartiradi. `userRoute` ruxsati yo'q odamga 403 qaytaradi. `guestRoute` ruxsatsiz odamga ham ochiq, uni faqat ruxsat so'rash yo'llarida ishlating (`/api/home`, `/api/access`, `/api/invite` POST). Guruh havolasi ruxsatni o'zi ochadi, do'st taklifi ochmaydi, `denied` odam havola bilan ham kira olmaydi. Ommaviy xabar yuboradigan so'rovlarga `access = 'approved'` shartini qo'shing.
- `components/`: ekranlar. `App.tsx` navigatsiya, `tabs.tsx` pastki menyu bo'limlari, `Admin.tsx` va `Editor.tsx` o'qituvchi qismi.
- Kompyuter ko'rinishi: eni 960px dan keng oynada menyu chapga o'tadi va sahifalar ustunlarga bo'linadi (`app/globals.css` oxiridagi `@media`). `.desk` faqat kompyuterda, `.phone` faqat telefonda ko'rinadi. Har bir yangi ekranni ikkala ko'rinishda tekshiring.
- To'liq ekran: kompyuter va planshetda (`bigScreen`, `lib/telegram.ts`) ilova har ochilganda o'zi so'raydi (`App.tsx`), Telegram 8.0 dan boshlab ishlaydi. Telefonda so'ralmaydi. `FullscreenButton` kichik oynaga qaytaradi.
- Dizayn ("panda" uslubi): rasmlar `components/art.tsx` da SVG (panda, fonus, kubok, kitoblar), umumiy bo'laklar `ui.tsx` da (`Tian` iyeroglif doirasi, `Stat` raqamli karta, `Night` qora karta, `Mascot`, `Cheer` natija), ruxsat va Telegramdan tashqari sahifa `Gate.tsx` dagi `Welcome`. Ranglar `globals.css` boshidagi o'zgaruvchilarda, tungi rejim ham shu yerda: yangi ekranda rangni qo'lda yozmang. Eng tor telefon (320px) va 960–1139px oynani ham tekshiring.
- Yorug' / tungi rejim: `lib/theme.ts`. Profildagi tanlov shu qurilmaning `localStorage` xotirasida saqlanadi, "Avtomatik" Telegram mavzusiga ergashadi. Rejimni faqat `applyTheme` / `saveTheme` orqali o'zgartiring.
- Harakat: `app/motion.css` da, sozlamasi yo'q, hammaga avtomatik ishlaydi (qurilmada "harakatni kamaytirish" yoqilgan bo'lsa ham mayda harakatlar qoladi, faqat kattaroq va to'xtovsizlari o'chadi: fayl oxiridagi `prefers-reduced-motion`). Kirish animatsiyasi `translate`/`scale`/`opacity` da va `backwards` bilan, sichqoncha effekti `transform` da va faqat `:where([data-mouse])` ichida (`App.tsx` sichqoncha qimirlaganda qo'yadi; `@media (hover)` egasining kompyuterida ishlamagan). Yangi ekran `.screen` ichida bo'lsa, kirish animatsiyasini o'zi oladi. O'zgaradigan sonlar uchun `Count` (`ui.tsx`).
- Ilova ochilishi: `/api/home` ning oxirgi javobi qurilmada saqlanadi (`recall` / `remember`, `lib/client.ts`), keyingi safar darhol chiqadi va orqada yangilanadi. `Home` turi o‘zgarsa, `homeKey` dagi versiyani oshiring. Ochilgandagi birinchi sahifa animatsiyasiz (`data-first`). Undan oldin `Splash.tsx` dagi belgi o‘ynaydi: davomiyligi 0,8 soniya, undan uzaytirmang. U HTML ichida keladi, shuning uchun shrift yoki kod yuklanishiga bog‘lamang.
- Mashqlar: `Practice.tsx` (ohang va tinglash), `Speaking.tsx` (talaffuz), `Writing.tsx` (barmoq bilan yozish). Savollarni `lib/drills.ts` tuzadi, ovoz chizig‘ini `lib/pitch.ts` hisoblaydi. O‘quvchining talaffuz yozuvi serverga yuborilmaydi.
- `db/schema.sql` jadvallar (takror ishga tushirish xavfsiz), `db/content.mjs` boshlang'ich HSK 1 darslari (faqat bo'sh bazaga yoziladi).
- `scripts/assets.mjs`: talaffuz va iyeroglif chiziqlari fayllarini build oldidan tayyorlaydi.
- Bot xabarlari: `lib/bot.ts` dagi `notify` (bitta odamga) va `broadcast` (ko'pchilikka, `bot_log` bir xabarni ikki marta yubormaydi). Tugma manzili `/?go=...`, uni `App.tsx` dagi `startRoute` ochadi. Kunlik eslatma: `app/api/cron/daily`, vaqti `vercel.json` da (UTC), `CRON_SECRET` bilan himoyalangan.
- O'qituvchi ovozi: so'zniki `words.audio` da, ibora va misol gaplarniki `voices` jadvalida, kaliti matn va pinyindan yasaladi (`lib/voice.ts`). Yozuvlar yuklashdan oldin MP3 qilinadi (`cleanVoice`), shunda Android'da yozilgani iPhone'da ham eshitiladi.
- O'quvchi faolligi (`Student.tsx`, `GET /api/admin/students/ID`): ovoz oxirigacha yangrasa, `lib/speech.ts` dagi `speak` uni `lib/listens.ts` navbatiga qo'shadi, u `/api/listen` ga to'plab yuboradi va `listens` jadvalida kun bo'yicha sanaladi. Eshitishga ball berilmaydi, o'qituvchining eshitgani va ohang mashqidagi alohida bo'g'inlar (`speakPinyin`) sanalmaydi. Yangi mashq ekrani `usePractising()` ni chaqirsin ("mashqda eshitgan" hisobi). Dars qilgan kunlar `study_days` da: `award` va `/api/listen` yozadi.
- Xatolar: testdagi har bir javob `question_answers` ga yoziladi (`lib/mistakes.ts`): `open` o'quvchining "Xatolarim" mashqi uchun, `first_*` (birinchi javob, o'zgarmaydi) o'qituvchining "Qiyin savollar" sahifasi uchun (`Mistakes.tsx`). Savolning varianti yoki to'g'ri javobi tahrirlansa, uning javoblari o'chadi. Ball testdagi `question:ID` bilan umumiy.
- Savol-javob: `lib/asks.ts`, `Asks.tsx` (dars ostida), `AdminAsks.tsx` (Boshqaruv, Savol). O'qituvchi ilovadan ham, botdan ham (matn yoki ovoz) javob beradi, ikkalasi ham `answerAsk` orqali yoziladi. Botdagi xabar qaysi savolniki ekani `ask_posts` jadvalidan topiladi, matndan emas. Berilgan javob faqat ilovada tahrirlanadi. Savolni faqat egasi va o'qituvchilar ko'radi, `shared` bo'lsa hammaga, lekin ismsiz chiqadi.
- O'qituvchining ovozli javobi (vazifa va savolga): `VoiceNote.tsx` yozadi, 2 daqiqagacha, MP3. Botda yozilgani OGG: telefon ocha olmasa, `Playback` (`ui.tsx`) uni `ogg-opus-decoder` bilan o'zi ochadi.
- Ovozni siqish (`lib/speech.ts`): telefonning o'zida MP3 qilinadi (`wasm-media-encoders`, 24 kHz). O'qituvchining 30 soniyagacha yozuvi 64 kbit/s, uzuni 40; o'quvchi vazifasi 40 (`packVoice`). 40 dan pasaytirmang: 32 da s, sh, x kabi tovushlarning yuqori qismi yo'qoladi. Kutubxona ishlamasa, o'qituvchiniki WAV, o'quvchiniki asl holicha ketadi. Botdan kelgan OGG allaqachon siqilgan, unga tegilmaydi.
- Ball: `xp_log` da `(user_id, ref)` yagona, shuning uchun bir ish uchun ball ikki marta berilmaydi.
- Darsga ruxsat faqat `lib/access.ts` da hal qilinadi va `assertLesson` (`lib/lessons.ts`) orqali tekshiriladi: guruh bo'limi (`units.group_id`) va pullik rejim. Dars yoki so'z beradigan har bir yangi yo'l shundan foydalansin.
- Pullik rejim: `settings.paid`, standart holatda o'chiq. Uni egasi Boshqaruv, To'lov, Sozlash bo'limida yoqadi, kod yoki SQL bilan yoqmang. Obuna muddati `users.paid_until`, uni faqat `lib/payments.ts` dagi `settle` / `refund` o'zgartiradi.
- `/api/click` va `/api/payme` ga to'lov tizimlarining o'zi murojaat qiladi (`userRoute` emas, o'z imzosi bor). Buyurtma raqami `payments.id`.
- Taklif havolasi: `t.me/BOT?start=KOD`, bot uni ilovaga `?invite=KOD` qilib uzatadi (`r` do'st, `g` guruh). Buning uchun bot ulangan bo'lishi kerak.
- Dars fayllari (PDF, Word va hokazo): `components/Files.tsx`, turlari va hajmi (50 MB, Supabase bepul tarifi chegarasi) `lib/files.ts` da, jadvali `lesson_files`, o'zi alohida yopiq `materials` bucket'ida (kaliti `lessons/` bilan boshlanadi). Vercel 4,5 MB dan katta so'rovni o'tkazmaydi, shuning uchun fayl brauzerdan Supabase'ga to'g'ridan-to'g'ri yuklanadi: POST manzil beradi, PUT fayl yetib kelganini tekshirib darsga qo'shadi. Darsning "Saqlash" tugmasiga bog'liq emas. `SUPABASE_URL` siz bu qism ishlamaydi.
- Fayllar Supabase Storage'dagi yopiq `uploads` bucket'ida; `SUPABASE_URL` bo'lmasa `.uploads/` papkasida.

## Kompyuterda ishga tushirish

Postgres kerak: `DATABASE_URL=... npm run db`, keyin `DATABASE_URL=... TELEGRAM_BOT_TOKEN=... npm run dev`. Ilova faqat Telegram `initData` bilan ochiladi; sinovda imzolangan `window.Telegram.WebApp` soxtalashtiriladi, `TELEGRAM_API` bilan soxta Telegram serveri ko'rsatiladi.

## Keyingi reja

Click va Payme: egasi shartnoma tuzgach, kalitlarni Vercel'ga kiritish (`.env.example`), ularning sinov muhitida tekshirish, keyin Boshqaruvda yoqish. Kod rasmiy hujjat sahifalariga kirmasdan yozilgan, shuning uchun sinovsiz yoqmang. Fiskal chek (MXIK kodi) ma'lumotlari hali yuborilmaydi.
