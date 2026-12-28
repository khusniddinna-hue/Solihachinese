// Boshlang'ich HSK 1 materiali. So'z: [iyeroglif, pinyin, tarjima, misol, misol pinyin, misol tarjimasi]
// Savol: [matn, variantlar, to'g'ri variant raqami (0 dan), izoh]
export const units = [
  {
    title: "Birinchi tanishuv", hanzi: "你好",
    lessons: [
      {
        title: "Tovushlar va ohanglar", hanzi: "声", summary: "Xitoy tilidagi 4 ta ohang va neytral ohang",
        body: `Xitoy tilida bir bo'g'in turli ohangda aytilsa, ma'nosi butunlay o'zgaradi. Shuning uchun so'zni **ohangi bilan birga** yodlang.

## To'rtta ohang
- **1-ohang (ā)**: baland va tekis, ovozni bir joyda ushlab turasiz
- **2-ohang (á)**: pastdan yuqoriga, xuddi "Nima?" deb so'ragandek
- **3-ohang (ǎ)**: avval pasayadi, keyin biroz ko'tariladi
- **4-ohang (à)**: yuqoridan pastga keskin, buyruq bergandek
- **Neytral ohang (a)**: qisqa va yengil, ustida belgi yo'q

## Bir bo'g'in, to'rt ma'no
妈 | mā | ona
麻 | má | kanop
马 | mǎ | ot
骂 | mà | urishmoq

## Muhim qoida
Ikkita 3-ohang ketma-ket kelsa, birinchisi 2-ohangdek aytiladi. Yozuvda esa o'zgarmaydi: 你好 **nǐ hǎo** deb yoziladi, **ní hǎo** deb aytiladi.`,
        homework: "mā, má, mǎ, mà bo'g'inlarini ketma-ket 3 marta aytib, ovozingizni yozib yuboring.",
        words: [
          ["妈妈", "māma", "ona, oyi", "我爱妈妈。", "Wǒ ài māma.", "Men oyimni yaxshi ko'raman."],
          ["马", "mǎ", "ot", "这是马。", "Zhè shì mǎ.", "Bu ot."],
          ["八", "bā", "sakkiz", "八个人", "bā ge rén", "sakkiz kishi"],
          ["不", "bù", "yo'q, emas", "我不是老师。", "Wǒ bú shì lǎoshī.", "Men o'qituvchi emasman."],
          ["大", "dà", "katta", "很大", "hěn dà", "juda katta"],
          ["喝", "hē", "ichmoq", "喝水", "hē shuǐ", "suv ichmoq"],
        ],
        questions: [
          ["Qaysi biri 3-ohang?", ["mā", "má", "mǎ", "mà"], 2, "3-ohang belgisi pastga egilgan: ǎ."],
          ["4-ohang qanday aytiladi?", ["Baland va tekis", "Pastdan yuqoriga", "Pasayib, keyin ko'tariladi", "Yuqoridan pastga keskin"], 3, "4-ohang qisqa va keskin tushadi."],
          ["你好 (nǐ hǎo) aslida qanday talaffuz qilinadi?", ["nī hǎo", "ní hǎo", "nì hǎo", "nǐ hào"], 1, "Ikkita 3-ohang yonma-yon kelsa, birinchisi 2-ohangga aylanadi."],
        ],
      },
      {
        title: "Salomlashish va xayrlashish", hanzi: "好", summary: "Salom bering, hurmat bilan murojaat qiling",
        body: `Eng ko'p ishlatiladigan salomlashuv 你好. Kattalarga va hurmat bilan murojaat qilganda 您 ishlatiladi.

## Asosiy iboralar
你好！ | Nǐ hǎo! | Salom!
您好！ | Nín hǎo! | Assalomu alaykum! (hurmat bilan)
老师好！ | Lǎoshī hǎo! | Salom, ustoz!
你好吗？ | Nǐ hǎo ma? | Yaxshimisiz?
我很好。 | Wǒ hěn hǎo. | Men yaxshiman.
再见！ | Zàijiàn! | Xayr!

## 吗 bilan savol tuzish
Oddiy gap oxiriga **吗 (ma)** qo'shsangiz, u "-mi?" ma'nosidagi savolga aylanadi. So'z tartibi o'zgarmaydi.
你好。 | Nǐ hǎo. | Salom.
你好吗？ | Nǐ hǎo ma? | Yaxshimisiz?`,
        homework: "O'qituvchi bilan salomlashib, hol-ahvol so'rab, xayrlashadigan 4 gaplik suhbat yozing (iyeroglif va pinyin bilan).",
        words: [
          ["你", "nǐ", "sen", "你好！", "Nǐ hǎo!", "Salom!"],
          ["您", "nín", "siz (hurmat bilan)", "您好！", "Nín hǎo!", "Assalomu alaykum!"],
          ["我", "wǒ", "men", "我很好。", "Wǒ hěn hǎo.", "Men yaxshiman."],
          ["好", "hǎo", "yaxshi", "很好", "hěn hǎo", "juda yaxshi"],
          ["很", "hěn", "juda", "老师很好。", "Lǎoshī hěn hǎo.", "O'qituvchi juda yaxshi."],
          ["吗", "ma", "-mi? (savol yuklamasi)", "你好吗？", "Nǐ hǎo ma?", "Yaxshimisiz?"],
          ["老师", "lǎoshī", "o'qituvchi, ustoz", "老师，再见！", "Lǎoshī, zàijiàn!", "Ustoz, xayr!"],
          ["再见", "zàijiàn", "xayr, ko'rishguncha", "妈妈，再见！", "Māma, zàijiàn!", "Oyi, xayr!"],
        ],
        questions: [
          ["Yoshi katta odamga qanday salom berasiz?", ["您好！", "再见！", "你好吗？", "很好！"], 0, "您 hurmat ma'nosidagi \"siz\"."],
          ["\"Yaxshimisiz?\" qaysi biri?", ["我很好。", "你好吗？", "老师好！", "再见！"], 1, "Gap oxiridagi 吗 uni savolga aylantiradi."],
          ["你好吗？ savoliga mos javobni tanlang.", ["再见！", "您好！", "我很好。", "老师！"], 2, "我很好 — Men yaxshiman."],
        ],
      },
      {
        title: "Rahmat va kechirasiz", hanzi: "谢", summary: "Minnatdorlik bildirish va uzr so'rash",
        body: `Bu iboralar juft-juft yodlansa, suhbatda o'zi eslanadi.

## Rahmat
谢谢！ | Xièxie! | Rahmat!
谢谢您！ | Xièxie nín! | Sizga rahmat!
不客气！ | Bú kèqi! | Arzimaydi!

## Kechirasiz
对不起！ | Duìbuqǐ! | Kechirasiz!
没关系！ | Méi guānxi! | Hechqisi yo'q!

## 不 ohangi
**不** odatda 4-ohangda (bù). Lekin undan keyin yana 4-ohang kelsa, 2-ohangga (bú) aylanadi: **bú kèqi**, **bú shì**.`,
        homework: "谢谢 so'zini 5 marta qo'lda chiroyli yozib, rasmga oling va yuboring.",
        words: [
          ["谢谢", "xièxie", "rahmat", "谢谢老师！", "Xièxie lǎoshī!", "Rahmat, ustoz!"],
          ["不客气", "bú kèqi", "arzimaydi", "不客气！", "Bú kèqi!", "Arzimaydi!"],
          ["对不起", "duìbuqǐ", "kechirasiz", "对不起，老师。", "Duìbuqǐ, lǎoshī.", "Kechirasiz, ustoz."],
          ["没关系", "méi guānxi", "hechqisi yo'q", "没关系！", "Méi guānxi!", "Hechqisi yo'q!"],
          ["请", "qǐng", "marhamat, iltimos", "请喝水。", "Qǐng hē shuǐ.", "Marhamat, suv iching."],
          ["是", "shì", "...dir, bo'lmoq", "我是学生。", "Wǒ shì xuésheng.", "Men o'quvchiman."],
        ],
        questions: [
          ["谢谢！ deyishsa, nima deb javob berasiz?", ["对不起！", "不客气！", "没关系！", "再见！"], 1, "谢谢 ga javob: 不客气."],
          ["对不起！ ga mos javob qaysi?", ["没关系！", "不客气！", "谢谢！", "您好！"], 0, "Uzrga javob: 没关系 — hechqisi yo'q."],
          ["\"不客气\" da 不 qanday aytiladi?", ["bū", "bú", "bǔ", "bù"], 1, "客 4-ohangda, shuning uchun 不 2-ohangga aylanadi."],
        ],
      },
      {
        title: "Ismingiz nima?", hanzi: "名", summary: "Tanishish va o'zingizni tanishtirish",
        body: `Tanishuvda ism 叫 (jiào) fe'li bilan aytiladi.

## Ism so'rash
你叫什么名字？ | Nǐ jiào shénme míngzi? | Ismingiz nima?
我叫马丽。 | Wǒ jiào Mǎ Lì. | Mening ismim Ma Li.
很高兴认识你！ | Hěn gāoxìng rènshi nǐ! | Tanishganimdan xursandman!

## So'z tartibi
Xitoy tilida savol so'zi javob turadigan joyda keladi. Gap boshiga ko'chmaydi.
你叫什么？ | Nǐ jiào shénme? | Ismingiz nima?
他是谁？ | Tā shì shéi? | U kim?

**他** va **她** ikkalasi ham **tā** deb o'qiladi: birinchisi erkaklar, ikkinchisi ayollar uchun yoziladi.`,
        homework: "O'zingizni xitoycha tanishtiring: salomlashing, ismingizni ayting va xursandligingizni bildiring. Ovozli yuboring.",
        words: [
          ["叫", "jiào", "ismi ... bo'lmoq, chaqirmoq", "我叫李明。", "Wǒ jiào Lǐ Míng.", "Mening ismim Li Ming."],
          ["什么", "shénme", "nima", "这是什么？", "Zhè shì shénme?", "Bu nima?"],
          ["名字", "míngzi", "ism", "你叫什么名字？", "Nǐ jiào shénme míngzi?", "Ismingiz nima?"],
          ["他", "tā", "u (erkak)", "他是老师。", "Tā shì lǎoshī.", "U o'qituvchi."],
          ["她", "tā", "u (ayol)", "她是我妈妈。", "Tā shì wǒ māma.", "U mening oyim."],
          ["谁", "shéi", "kim", "他是谁？", "Tā shì shéi?", "U kim?"],
          ["认识", "rènshi", "tanimoq, tanishmoq", "我认识他。", "Wǒ rènshi tā.", "Men uni taniyman."],
          ["高兴", "gāoxìng", "xursand", "我很高兴。", "Wǒ hěn gāoxìng.", "Men juda xursandman."],
        ],
        questions: [
          ["\"Ismingiz nima?\" qanday bo'ladi?", ["他是谁？", "你好吗？", "你叫什么名字？", "这是什么？"], 2, "叫 — ismi bo'lmoq, 什么名字 — qanday ism."],
          ["Bo'sh joyni to'ldiring: 他是___？ (U kim?)", ["谁", "吗", "叫", "好"], 0, "谁 (shéi) — kim."],
          ["Ayol kishi haqida gapirganda qaysi \"u\" yoziladi?", ["他", "你", "她", "您"], 2, "她 ning chap tomonidagi 女 \"ayol\" degani."],
        ],
      },
    ],
  },
  {
    title: "Men va oilam", hanzi: "我家",
    lessons: [
      {
        title: "1 dan 10 gacha sonlar", hanzi: "十", summary: "Sanash va 99 gacha son yasash",
        body: `O'nta sonni bilsangiz, 99 gacha bemalol sanaysiz.

## Sonlar
一 二 三 | yī èr sān | bir, ikki, uch
四 五 六 | sì wǔ liù | to'rt, besh, olti
七 八 九 十 | qī bā jiǔ shí | yetti, sakkiz, to'qqiz, o'n

## 11 dan 99 gacha
"O'n bir" = o'n + bir. "Yigirma" = ikki + o'n.
十一 | shíyī | 11
二十 | èrshí | 20
三十五 | sānshíwǔ | 35
九十九 | jiǔshíjiǔ | 99`,
        homework: "Telefon raqamingizning oxirgi 4 ta raqamini va yoshingizni xitoycha yozing.",
        words: [
          ["一", "yī", "bir", "一个人", "yí ge rén", "bir kishi"],
          ["二", "èr", "ikki", "二十", "èrshí", "yigirma"],
          ["三", "sān", "uch", "三个学生", "sān ge xuésheng", "uchta o'quvchi"],
          ["四", "sì", "to'rt", "四个人", "sì ge rén", "to'rt kishi"],
          ["五", "wǔ", "besh", "五点", "wǔ diǎn", "soat besh"],
          ["六", "liù", "olti", "六个月", "liù ge yuè", "olti oy"],
          ["七", "qī", "yetti", "七天", "qī tiān", "yetti kun"],
          ["九", "jiǔ", "to'qqiz", "九月", "jiǔ yuè", "sentabr"],
          ["十", "shí", "o'n", "十个人", "shí ge rén", "o'n kishi"],
        ],
        questions: [
          ["三十五 qaysi son?", ["53", "35", "15", "305"], 1, "3 × 10 + 5 = 35."],
          ["\"12\" xitoycha qanday yoziladi?", ["二十", "一二", "十二", "二一"], 2, "O'n + ikki = 十二."],
          ["四 qanday o'qiladi?", ["sì", "shí", "sān", "qī"], 0, "四 — sì, 十 — shí. Farqini diqqat bilan tinglang."],
        ],
      },
      {
        title: "Mening oilam", hanzi: "家", summary: "Oila a'zolari, 的 va 有",
        body: `## Kimniki? — 的
**的 (de)** o'zbekchadagi "-ning" vazifasini bajaradi. Yaqin qarindoshlar haqida gapirganda 的 tushib qoladi.
我的书 | wǒ de shū | mening kitobim
我妈妈 | wǒ māma | mening oyim

## Bor va yo'q — 有, 没有
有 (yǒu) — "bor". Inkori har doim **没有 (méiyǒu)**, 不有 deyilmaydi.
我有哥哥。 | Wǒ yǒu gēge. | Mening akam bor.
我没有姐姐。 | Wǒ méiyǒu jiějie. | Mening opam yo'q.

## Oilada necha kishi?
你家有几口人？ | Nǐ jiā yǒu jǐ kǒu rén? | Oilangizda necha kishi bor?
我家有四口人。 | Wǒ jiā yǒu sì kǒu rén. | Oilamizda to'rt kishi.`,
        homework: "Oilangiz haqida xitoycha 4–5 gap yozing: necha kishi, kimlar bor, kim yo'q.",
        words: [
          ["家", "jiā", "uy, oila", "我家有四口人。", "Wǒ jiā yǒu sì kǒu rén.", "Oilamizda to'rt kishi bor."],
          ["爸爸", "bàba", "ota, dada", "我爸爸是医生。", "Wǒ bàba shì yīshēng.", "Dadam shifokor."],
          ["哥哥", "gēge", "aka", "我有哥哥。", "Wǒ yǒu gēge.", "Mening akam bor."],
          ["姐姐", "jiějie", "opa", "她是我姐姐。", "Tā shì wǒ jiějie.", "U mening opam."],
          ["弟弟", "dìdi", "uka", "弟弟很高兴。", "Dìdi hěn gāoxìng.", "Ukam juda xursand."],
          ["妹妹", "mèimei", "singil", "我没有妹妹。", "Wǒ méiyǒu mèimei.", "Mening singlim yo'q."],
          ["有", "yǒu", "bor, ega bo'lmoq", "你有书吗？", "Nǐ yǒu shū ma?", "Kitobing bormi?"],
          ["的", "de", "-ning (qaratqich)", "老师的书", "lǎoshī de shū", "o'qituvchining kitobi"],
        ],
        questions: [
          ["\"Mening opam yo'q\" qaysi biri?", ["我不有姐姐。", "我没有姐姐。", "我有姐姐。", "我没有妹妹。"], 1, "有 ning inkori faqat 没有."],
          ["弟弟 kim?", ["Aka", "Ota", "Uka", "Singil"], 2, "弟弟 (dìdi) — uka."],
          ["Bo'sh joyni to'ldiring: 这是老师___书。", ["的", "有", "是", "吗"], 0, "O'qituvchi**ning** kitobi: 老师的书."],
        ],
      },
      {
        title: "Qayerdansiz?", hanzi: "国", summary: "Mamlakat, millat va kasb",
        body: `Mamlakat nomiga **人 (rén)** qo'shilsa, o'sha yerlik odam bo'ladi.

## Qayerdansiz?
你是哪国人？ | Nǐ shì nǎ guó rén? | Qaysi mamlakatdansiz?
我是乌兹别克斯坦人。 | Wǒ shì Wūzībiékèsītǎn rén. | Men o'zbekistonlikman.
她是中国人。 | Tā shì Zhōngguó rén. | U xitoylik.

## Inkor — 不是
他不是老师，他是学生。 | Tā bú shì lǎoshī, tā shì xuésheng. | U o'qituvchi emas, u o'quvchi.

## Til o'rganish
我学习汉语。 | Wǒ xuéxí Hànyǔ. | Men xitoy tilini o'rganyapman.`,
        homework: "Uch kishini tanishtiring: ismi, qayerdanligi va kasbi. Masalan: 他叫李明，他是中国人，他是老师。",
        words: [
          ["中国", "Zhōngguó", "Xitoy", "我爱中国。", "Wǒ ài Zhōngguó.", "Men Xitoyni yaxshi ko'raman."],
          ["人", "rén", "odam, kishi", "他是中国人。", "Tā shì Zhōngguó rén.", "U xitoylik."],
          ["哪", "nǎ", "qaysi", "你是哪国人？", "Nǐ shì nǎ guó rén?", "Qaysi mamlakatdansiz?"],
          ["学生", "xuésheng", "o'quvchi, talaba", "我是学生。", "Wǒ shì xuésheng.", "Men o'quvchiman."],
          ["医生", "yīshēng", "shifokor", "她不是医生。", "Tā bú shì yīshēng.", "U shifokor emas."],
          ["朋友", "péngyou", "do'st", "他是我的朋友。", "Tā shì wǒ de péngyou.", "U mening do'stim."],
          ["学习", "xuéxí", "o'rganmoq, o'qimoq", "我学习汉语。", "Wǒ xuéxí Hànyǔ.", "Men xitoy tilini o'rganaman."],
          ["汉语", "Hànyǔ", "xitoy tili", "汉语很好。", "Hànyǔ hěn hǎo.", "Xitoy tili juda yaxshi."],
        ],
        questions: [
          ["\"U xitoylik\" qaysi biri?", ["他是中国。", "他是中国人。", "他有中国人。", "他叫中国。"], 1, "Mamlakat + 人 = o'sha yerlik odam."],
          ["Bo'sh joyni to'ldiring: 我___老师，我是学生。", ["不是", "没有", "是", "叫"], 0, "Men o'qituvchi emasman: 不是."],
          ["学习汉语 nimani anglatadi?", ["Xitoyga bormoq", "Xitoycha kitob", "Xitoy tilini o'rganmoq", "Xitoylik do'st"], 2, "学习 — o'rganmoq, 汉语 — xitoy tili."],
        ],
      },
    ],
  },
  {
    title: "Kundalik hayot", hanzi: "生活",
    lessons: [
      {
        title: "Bugun, ertaga, soat necha?", hanzi: "天", summary: "Kun, sana va vaqtni aytish",
        body: `Xitoy tilida vaqt **kattadan kichikka** aytiladi: oy, kun, soat. Vaqt so'zi fe'ldan oldin turadi.

## Soat
现在几点？ | Xiànzài jǐ diǎn? | Hozir soat necha?
现在八点。 | Xiànzài bā diǎn. | Hozir soat sakkiz.

## Sana
今天几月几号？ | Jīntiān jǐ yuè jǐ hào? | Bugun qaysi oy, nechanchi sana?
今天三月八号。 | Jīntiān sān yuè bā hào. | Bugun 8-mart.

## Kim + qachon + nima qiladi
我明天去学校。 | Wǒ míngtiān qù xuéxiào. | Men ertaga maktabga boraman.`,
        homework: "Tug'ilgan kuningizni va bugungi sanani xitoycha yozing. So'ng ertaga nima qilishingiz haqida bitta gap tuzing.",
        words: [
          ["今天", "jīntiān", "bugun", "今天八号。", "Jīntiān bā hào.", "Bugun sakkizinchi sana."],
          ["明天", "míngtiān", "ertaga", "明天见！", "Míngtiān jiàn!", "Ertaga ko'rishguncha!"],
          ["昨天", "zuótiān", "kecha", "昨天很冷。", "Zuótiān hěn lěng.", "Kecha juda sovuq edi."],
          ["现在", "xiànzài", "hozir", "现在八点。", "Xiànzài bā diǎn.", "Hozir soat sakkiz."],
          ["点", "diǎn", "soat (vaqt)", "现在几点？", "Xiànzài jǐ diǎn?", "Hozir soat necha?"],
          ["月", "yuè", "oy", "三月", "sān yuè", "mart"],
          ["几", "jǐ", "necha, nechta", "几个人？", "Jǐ ge rén?", "Necha kishi?"],
          ["去", "qù", "bormoq", "我去中国。", "Wǒ qù Zhōngguó.", "Men Xitoyga boraman."],
        ],
        questions: [
          ["\"Hozir soat necha?\" qaysi biri?", ["今天几号？", "现在几点？", "几个人？", "现在八点。"], 1, "现在 — hozir, 几点 — soat necha."],
          ["To'g'ri tartibni tanlang: \"Men ertaga boraman\".", ["我去明天。", "去我明天。", "我明天去。", "去明天我。"], 2, "Vaqt so'zi fe'ldan oldin turadi."],
          ["五月 qaysi oy?", ["Mart", "May", "Iyun", "Sentabr"], 1, "五月 — beshinchi oy, ya'ni may."],
        ],
      },
      {
        title: "Ovqat va ichimlik", hanzi: "吃", summary: "Istak bildirish va buyurtma berish",
        body: `## Xohlayman — 想
**想 (xiǎng)** fe'ldan oldin kelib, "xohlamoq" ma'nosini beradi.
我想喝茶。 | Wǒ xiǎng hē chá. | Men choy ichmoqchiman.
你想吃什么？ | Nǐ xiǎng chī shénme? | Nima yemoqchisiz?

## Yoqtiraman — 喜欢
我喜欢吃米饭。 | Wǒ xǐhuan chī mǐfàn. | Men guruch yeyishni yoqtiraman.

## Buyurtma — 要
我要一杯茶。 | Wǒ yào yì bēi chá. | Menga bir piyola choy bering.`,
        homework: "Oshxonada buyurtma berayotgandek ovozli xabar yozing: salomlashing, bitta taom va bitta ichimlik so'rang, rahmat ayting.",
        words: [
          ["吃", "chī", "yemoq", "你想吃什么？", "Nǐ xiǎng chī shénme?", "Nima yemoqchisan?"],
          ["水", "shuǐ", "suv", "我喝水。", "Wǒ hē shuǐ.", "Men suv ichaman."],
          ["茶", "chá", "choy", "请喝茶。", "Qǐng hē chá.", "Marhamat, choy iching."],
          ["米饭", "mǐfàn", "guruch (pishgan)", "我吃米饭。", "Wǒ chī mǐfàn.", "Men guruch yeyman."],
          ["苹果", "píngguǒ", "olma", "苹果很大。", "Píngguǒ hěn dà.", "Olma juda katta."],
          ["想", "xiǎng", "xohlamoq, o'ylamoq", "我想喝茶。", "Wǒ xiǎng hē chá.", "Men choy ichmoqchiman."],
          ["喜欢", "xǐhuan", "yoqtirmoq", "我喜欢苹果。", "Wǒ xǐhuan píngguǒ.", "Men olmani yoqtiraman."],
          ["杯子", "bēizi", "piyola, stakan", "这是我的杯子。", "Zhè shì wǒ de bēizi.", "Bu mening piyolam."],
        ],
        questions: [
          ["\"Men choy ichmoqchiman\" qaysi biri?", ["我想吃茶。", "我想喝茶。", "我喝想茶。", "我是喝茶。"], 1, "想 fe'ldan oldin, choy esa 喝 bilan ishlatiladi."],
          ["Bo'sh joyni to'ldiring: 我___苹果。 (yemoq)", ["喝", "去", "叫", "吃"], 3, "吃 — yemoq."],
          ["喜欢 nimani anglatadi?", ["Bormoq", "Yoqtirmoq", "Tanimoq", "Sotib olmoq"], 1, "喜欢 (xǐhuan) — yoqtirmoq."],
        ],
      },
      {
        title: "Bu qancha turadi?", hanzi: "买", summary: "Do'konda narx so'rash va xarid qilish",
        body: `## Narx so'rash
这个多少钱？ | Zhège duōshao qián? | Bu qancha turadi?
二十块。 | Èrshí kuài. | Yigirma yuan.
太贵了！ | Tài guì le! | Juda qimmat!

## Bu va u
这 (zhè) — "bu", yaqindagi narsa. 那 (nà) — "u", uzoqdagi narsa.
我买这个。 | Wǒ mǎi zhège. | Men buni olaman.
那是什么？ | Nà shì shénme? | Anavi nima?

## Sanoq so'zi — 个
Xitoy tilida son va ot orasida sanoq so'zi turadi. Eng ko'p ishlatiladigani **个 (ge)**.
三个苹果 | sān ge píngguǒ | uchta olma

Miqdor sifatida "ikkita" deyilganda 二 emas, **两 (liǎng)** ishlatiladi: 两个苹果.`,
        homework: "Sotuvchi va xaridor o'rtasida kamida 6 gaplik suhbat yozing: narxini so'rang, qimmatligini ayting va sotib oling.",
        words: [
          ["买", "mǎi", "sotib olmoq", "我想买书。", "Wǒ xiǎng mǎi shū.", "Men kitob sotib olmoqchiman."],
          ["钱", "qián", "pul", "多少钱？", "Duōshao qián?", "Qancha turadi?"],
          ["多少", "duōshao", "qancha", "这个多少钱？", "Zhège duōshao qián?", "Bu qancha turadi?"],
          ["块", "kuài", "yuan (og'zaki)", "十块钱", "shí kuài qián", "o'n yuan"],
          ["这", "zhè", "bu", "这是什么？", "Zhè shì shénme?", "Bu nima?"],
          ["那", "nà", "u, anavi", "那是我的书。", "Nà shì wǒ de shū.", "Anavi mening kitobim."],
          ["贵", "guì", "qimmat", "太贵了！", "Tài guì le!", "Juda qimmat!"],
          ["书", "shū", "kitob", "我有三本书。", "Wǒ yǒu sān běn shū.", "Menda uchta kitob bor."],
        ],
        questions: [
          ["Narxni qanday so'raysiz?", ["这是什么？", "这个多少钱？", "现在几点？", "你叫什么？"], 1, "多少钱 — qancha pul, ya'ni qancha turadi."],
          ["\"Ikkita olma\" to'g'ri yozilgan javobni tanlang.", ["二苹果", "二个苹果", "两个苹果", "两苹果"], 2, "Miqdorda 两 va sanoq so'zi 个 kerak."],
          ["太贵了！ qachon aytiladi?", ["Narx juda baland bo'lsa", "Taom mazali bo'lsa", "Xayrlashganda", "Rahmat aytganda"], 0, "太…了 — juda ham, 贵 — qimmat."],
        ],
      },
    ],
  },
];
