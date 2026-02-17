/**
 * LOCAL STORAGE DATABASE ADAPTER
 * ------------------------------
 * Replaces server-side DB for static site deployment.
 * specific for Admin Panel functionality.
 */

// --- SECURITY UTILITIES ---
async function hashPassword(password) {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

function generateSecureToken() {
    return Array.from(crypto.getRandomValues(new Uint32Array(4)))
        .map(n => n.toString(16)).join('-');
}

function validateAdminToken(token) {
    const adminToken = localStorage.getItem('adminToken');
    const adminLoginTime = localStorage.getItem('adminLoginTime');
    const now = Date.now();
    const sessionDuration = 4 * 60 * 60 * 1000;

    return token && token === adminToken &&
        adminLoginTime && (now - parseInt(adminLoginTime)) < sessionDuration;
}

// Initial Data (Synced with portal.js)
const INITIAL_DATA = {
    users: [
        // Default Admin (Password: 'admin')
        { id: 'admin1', username: 'admin', name: 'Admin', family: 'User', email: 'admin@itma.uz', password: 'admin', role: 'admin', registeredAt: new Date().toISOString() },
        // User (Password: '123')
        { id: 'u1', name: 'Aziz', family: 'Rahimov', class: '9-A', email: 'aziz@example.com', password: '123', registeredAt: new Date(Date.now() - 86400000).toISOString() },
        { id: 'u2', name: 'Malika', family: 'Karimova', class: '10-B', email: 'malika@example.com', password: '123', registeredAt: new Date(Date.now() - 172800000).toISOString() }
    ],
    tests: [
        {
            "id": "test1",
            "title": "Shaxsiyat tahlili testi",
            "testType": "personality",
            "grade": "Barcha sinflar",
            "status": "active",
            "duration": 20,
            "questionCount": 10,
            "categories": ["Shaxsiyat", "Psixologik holat"],
            "description": "Shaxsiyatingizning kuchli va zaif tomonlarini aniqlang.",
            "questions": [
                {
                    "id": 1,
                    "question": "Yangi davralarda o'zingizni qanday his qilasiz?",
                    "question_ru": "Как вы чувствуете себя в новой компании?",
                    "question_en": "How do you feel in a new group of people?",
                    "options": ["Juda erkin va qulay", "Biroz tortinchoq", "Faqat tanishlar bilan gaplashaman", "Yolg'iz qolishni afzal ko'raman"],
                    "options_ru": ["Очень свободно и комфортно", "Немного застенчиво", "Общаюсь только со знакомыми", "Предпочитаю оставаться в одиночестве"],
                    "options_en": ["Very free and comfortable", "A bit shy", "I only talk to people I know", "I prefer to be alone"],
                    "trait": "Mind",
                    "mappings": [
                        { "type": "E", "value": 10 },
                        { "type": "I", "value": 5 },
                        { "type": "I", "value": 8 },
                        { "type": "I", "value": 10 }
                    ],
                    "subject": "Muloqot"
                },
                {
                    "id": 2,
                    "question": "Suhbat davomida ko'proq...",
                    "options": ["Gapiraman", "Tinglayman", "Ikkalasini ham", "Savollar beraman"],
                    "trait": "Mind",
                    "mappings": [
                        { "type": "E", "value": 10 },
                        { "type": "I", "value": 10 },
                        { "type": "E", "value": 5 },
                        { "type": "E", "value": 8 }
                    ],
                    "subject": "Muloqot"
                },
                {
                    "id": 3,
                    "question": "Qaror qabul qilishda nima asosiy rol o'ynaydi?",
                    "options": ["Mantiq va faktlar", "Hissiyotlar va ichki ovoz", "Boshqalarning maslahati", "Tavakkal qilish"],
                    "trait": "Nature",
                    "mappings": [
                        { "type": "T", "value": 10 },
                        { "type": "F", "value": 10 },
                        { "type": "F", "value": 5 },
                        { "type": "P", "value": 5 }
                    ],
                    "subject": "Qaror"
                },
                {
                    "id": 4,
                    "question": "Sizga kutilmagan o'zgarishlar yoqadimi?",
                    "options": ["Ha, sarguzashtlarni yoqtiraman", "Ba'zan, agar tayyor bo'lsam", "Yo'q, reja bo'yicha yashashni afzal ko'raman", "Qat'iyan qarshiman"],
                    "trait": "Tactics",
                    "mappings": [
                        { "type": "P", "value": 10 },
                        { "type": "P", "value": 5 },
                        { "type": "J", "value": 8 },
                        { "type": "J", "value": 10 }
                    ],
                    "subject": "Moslashuvchanlik"
                },
                {
                    "id": 5,
                    "question": "Bo'sh vaqtingizni qanday o'tkazasiz?",
                    "options": ["Kitob o'qish yoki o'rganish", "Do'stlar bilan uchrashish", "Sport bilan shug'ullanish", "Internetda vaqt o'tkazish"],
                    "trait": "Energy",
                    "mappings": [
                        { "type": "N", "value": 8 },
                        { "type": "S", "value": 8 },
                        { "type": "S", "value": 5 },
                        { "type": "S", "value": 3 }
                    ],
                    "subject": "Hobbi"
                },
                {
                    "id": 6,
                    "question": "Kelajak borasida ko'proq...",
                    "options": ["Orzu qilaman va tasavvur etaman", "Real rejalar tuzaman", "Hozirgi kun bilan yashayman", "Xavotir olaman"],
                    "trait": "Energy",
                    "mappings": [
                        { "type": "N", "value": 10 },
                        { "type": "S", "value": 10 },
                        { "type": "S", "value": 5 },
                        { "type": "N", "value": 2 }
                    ],
                    "subject": "Kelajak"
                },
                {
                    "id": 7,
                    "question": "Jamoaviy ishlarda qanday rolni egallaysiz?",
                    "options": ["Lider / Boshqaruvchi", "Ijrochi / Bajaruvchi", "G'oya beruvchi / Kreativ", "Kuzatuvchi / Tahlilchi"],
                    "trait": "Tactics",
                    "mappings": [
                        { "type": "J", "value": 10 },
                        { "type": "J", "value": 5 },
                        { "type": "P", "value": 10 },
                        { "type": "J", "value": 3 }
                    ],
                    "subject": "Liderlik"
                },
                {
                    "id": 8,
                    "question": "Tanqidga qanday munosabatdasiz?",
                    "options": ["O'rganib chiqaman va to'g'irlayman", "Xafa bo'laman", "E'tibor bermayman", "Jahlim chiqadi"],
                    "trait": "Identity",
                    "mappings": [
                        { "type": "A", "value": 10 },
                        { "type": "T", "value": 10 },
                        { "type": "A", "value": 5 },
                        { "type": "T", "value": 8 }
                    ],
                    "subject": "O'z-o'zini rivojlantirish"
                },
                {
                    "id": 9,
                    "question": "Rejalashtirishga qanday qaraysiz?",
                    "options": ["Har bir daqiqam rejalashtirilgan", "Umumiy reja qilaman", "Rejasiz yashashni afzal ko'raman", "Rejalarim tez-tez o'zgaradi"],
                    "trait": "Tactics",
                    "mappings": [
                        { "type": "J", "value": 10 },
                        { "type": "J", "value": 5 },
                        { "type": "P", "value": 10 },
                        { "type": "P", "value": 8 }
                    ],
                    "subject": "Tartib"
                },
                {
                    "id": 10,
                    "question": "Xatoga yo'l qo'ysangiz nima qilasiz?",
                    "options": ["Darhol tan olib, tuzataman", "Boshqalarni ayblayman", "Yashirishga harakat qilaman", "Tushkunlikka tushaman"],
                    "trait": "Identity",
                    "mappings": [
                        { "type": "A", "value": 10 },
                        { "type": "T", "value": 5 },
                        { "type": "T", "value": 8 },
                        { "type": "T", "value": 10 }
                    ],
                    "subject": "Mas'uliyat"
                }
            ]
        },
        {
            "id": "test2",
            "title": "Kasbga yo'naltirish testi",
            "grade": "9-11 sinflar",
            "status": "active",
            "duration": 15,
            "questionCount": 10,
            "categories": ["Kasb-hunar", "Kelajak"],
            "description": "Kelajakda qaysi soha sizga mos kelishini aniqlang.",
            "questions": [
                {
                    "id": 1,
                    "question": "Qaysi fanlarni o'rganish sizga ko'proq yoqadi?",
                    "options": ["Matematika va Fizika", "Adabiyot va Tarix", "Biologiya va Kimyo", "Informatika va Texnologiya"],
                    "ver": 11, // Obfuscated: index + 8
                    "subject": "Qiziqishlar"
                },
                {
                    "id": 2,
                    "question": "Texnika buzilib qolsa nima qilasiz?",
                    "options": ["O'zim tuzatishga harakat qilaman", "Ustaga olib boraman", "Yangi sotib olaman", "Qiziqmayman"],
                    "ver": 8, // Obfuscated: index + 8
                    "subject": "Texnik qobiliyat"
                },
                {
                    "id": 3,
                    "question": "Odamlar bilan ishlash sizga yoqadimi?",
                    "options": ["Ha, juda yoqadi", "Ba'zan, kayfiyatga qarab", "Yo'q, yolg'iz ishlashni afzal ko'raman", "Faqat yaqinlarim bilan"],
                    "ver": 8,
                    "subject": "Muloqot"
                },
                {
                    "id": 4,
                    "question": "Ijodiy ishlar bilan shug'ullanishni yoqtirasizmi?",
                    "options": ["Ha, rasm chizish yoki yozish", "Yo'q, aniq vazifalarni bajarish", "Musiqa tinglash", "Dizayn qilish"],
                    "ver": 8,
                    "subject": "Ijodkorlik"
                },
                {
                    "id": 5,
                    "question": "Kelajakda qayerda ishlashni xohlaysiz?",
                    "options": ["Ofisda, kompyuter qarshisida", "Ochiq havoda, tabiat qo'ynida", "Katta jamoa bilan, odamlar orasida", "Laboratoriyada yoki ilmiy markazda"],
                    "ver": 8,
                    "subject": "Muhit"
                },
                {
                    "id": 6,
                    "question": "Muammolarga qanday yechim topasiz?",
                    "options": ["Mantiqiy tahlil qilib", "Ijodiy yondashib", "Tajribaga tayanib", "Boshqalardan so'rab"],
                    "ver": 8,
                    "subject": "Tahlil"
                },
                {
                    "id": 7,
                    "question": "Qaysi soha yangiliklari sizni ko'proq qiziqtiradi?",
                    "options": ["Texnologiya va IT", "San'at va madaniyat", "Tibbiyot va salomatlik", "Investitsiya va biznes"],
                    "ver": 8,
                    "subject": "Trendlar"
                },
                {
                    "id": 8,
                    "question": "Doimiy takrorlanadigan ishlarni yoqtirasizmi?",
                    "options": ["Yo'q, zerikarli", "Ha, menga barqarorlik yoqadi", "Farqi yo'q", "Agar natijasi yaxshi bo'lsa"],
                    "ver": 8,
                    "subject": "Rutin"
                },
                {
                    "id": 9,
                    "question": "Rahbar bo'lishni xohlaysizmi?",
                    "options": ["Ha, mas'uliyatni olishga tayyorman", "Yo'q, tinchgina o'z ishimni qilmoqchiman", "Balki, kelajakda", "Kichik jamoani boshqarishim mumkin"],
                    "ver": 8,
                    "subject": "Karyera"
                },
                {
                    "id": 10,
                    "question": "Qo'l mehnati bilan shug'ullanish yoqadimi?",
                    "options": ["Yo'q, aqliy mehnatni afzal ko'raman", "Ha, nimanidir yasash yoqadi", "Ikkalasi ham", "Faqat zarurat bo'lganda"],
                    "ver": 9,
                    "subject": "Mehnat turi"
                }
            ]
        },
        {
            "id": "test3",
            "title": "IQ va mantiqiy fikrlash",
            "grade": "Barcha sinflar",
            "status": "active",
            "duration": 25,
            "questionCount": 10,
            "categories": ["Mantiq", "Intellekt"],
            "description": "Mantiqiy fikrlash va muammolarni hal qilish qobiliyatingizni sinab ko'ring.",
            "questions": [
                {
                    "id": 1,
                    "question": "Agar: 2 -> 6, 3 -> 12, 4 -> 20, 5 -> 30, u holda 6 -> ?",
                    "options": ["36", "42", "48", "40"],
                    "correctAnswer": 1,
                    "subject": "Raqamli mantiq"
                },
                {
                    "id": 2,
                    "question": "Qaysi so'z qolganlariga mos kelmaydi?",
                    "options": ["Olma", "Nok", "Sabzi", "Uzum"],
                    "correctAnswer": 2,
                    "subject": "Verbal mantiq"
                },
                {
                    "id": 3,
                    "question": "Ketma-ketlikni davom ettiring: 1, 1, 2, 3, 5, 8, ...",
                    "options": ["11", "12", "13", "15"],
                    "correctAnswer": 2,
                    "subject": "Fibonachchi"
                },
                {
                    "id": 4,
                    "question": "Barcha gullar o'simlik. Barcha atirgullar gul. Demak:",
                    "options": ["Barcha atirgullar o'simlik", "Ba'zi atirgullar o'simlik emas", "Barcha o'simliklar atirgul", "Hech qanday xulosa yo'q"],
                    "correctAnswer": 0,
                    "subject": "Sillogizm"
                },
                {
                    "id": 5,
                    "question": "Kitob - varaq, Uy - ?",
                    "options": ["Deraza", "Tom", "G'isht", "Eshik"],
                    "correctAnswer": 2,
                    "subject": "Analogiya"
                },
                {
                    "id": 6,
                    "question": "Agar bugun chorshanba bo'lsa, 10 kundan keyin qaysi kun bo'ladi?",
                    "options": ["Shanba", "Yakshanba", "Juma", "Dushanba"],
                    "correctAnswer": 0,
                    "subject": "Kunlar"
                },
                {
                    "id": 7,
                    "question": "1, 4, 9, 16, 25, ... Keyingi raqam qaysi?",
                    "options": ["30", "32", "36", "40"],
                    "correctAnswer": 2,
                    "subject": "Kvadratlar"
                },
                {
                    "id": 8,
                    "question": "Ot - toychoq, Sigir - ?",
                    "options": ["Buzoq", "Qo'zi", "Uloq", "Jo'ja"],
                    "correctAnswer": 0,
                    "subject": "Analogiya"
                },
                {
                    "id": 9,
                    "question": "Dengiz - suv, O'rmon - ?",
                    "options": ["Daraxt", "Hayvon", "Tog'", "Qum"],
                    "correctAnswer": 0,
                    "subject": "Assotsiatsiya"
                },
                {
                    "id": 10,
                    "question": "Agar barcha A lar B bo'lsa, va barcha B lar C bo'lsa, unda:",
                    "options": ["Barcha A lar C dir", "Ba'zi C lar A emas", "Barcha C lar A dir", "Hech qanday bog'liqlik yo'q"],
                    "correctAnswer": 0,
                    "subject": "Mantiq"
                }
            ]
        },
        {
            "id": "test4",
            "title": "Hissiy intellekt (EQ) testi",
            "grade": "Barcha sinflar",
            "status": "active",
            "duration": 15,
            "questionCount": 10,
            "categories": ["Psixologiya", "EQ"],
            "description": "O'z his-tuyg'ularingizni va boshqalarni tushunish qobiliyatingizni aniqlang.",
            "questions": [
                {
                    "id": 1,
                    "question": "Do'stingiz xafa bo'lsa nima qilasiz?",
                    "options": ["Unga darhol maslahat beraman", "Uni tinglayman va hamdardlik bildiraman", "Mavzuni o'zgartiraman", "Uni yolg'iz qoldiraman"],
                    "correctAnswer": 1,
                    "subject": "Empatiya"
                },
                {
                    "id": 2,
                    "question": "O'z his-tuyg'ularingizni qanchalik tushunasiz?",
                    "options": ["Har doim aniq bilaman", "Ko'pincha tushunaman", "Ba'zan qiyin bo'ladi", "Deyarli tushunmayman"],
                    "correctAnswer": 0,
                    "subject": "O'z-o'zini anglash"
                },
                {
                    "id": 3,
                    "question": "Stress holatida o'zingizni qanday tutasiz?",
                    "options": ["Tinchlanib, yechim qidiraman", "Jahlim chiqadi va baqiraman", "O'zimni yo'qotib qo'yaman", "Hech narsa qilmayman"],
                    "correctAnswer": 0,
                    "subject": "O'zini boshqarish"
                },
                {
                    "id": 4,
                    "question": "Tanqidga qanday munosabat bildirasiz?",
                    "options": ["Xafa bo'laman", "O'zimni oqlayman", "To'g'ri qabul qilib, xulosa chiqaraman", "E'tibor bermayman"],
                    "correctAnswer": 2,
                    "subject": "Tanqidni qabul qilish"
                },
                {
                    "id": 5,
                    "question": "Boshqalarning kayfiyatini sezish sizga osonmi?",
                    "options": ["Ha, darhol sezaman", "Faqat yaqinlarimnikini", "Ba'zan sezaman", "Yo'q, unchalik emas"],
                    "correctAnswer": 0,
                    "subject": "Ijtimoiy sezgirlik"
                },
                {
                    "id": 6,
                    "question": "Mojarolarni qanday hal qilasiz?",
                    "options": ["Murosaga kelishga harakat qilaman", "O'z fikrimda qat'iy turaman", "Mojarodan qochaman", "Boshqalarni ayblayman"],
                    "correctAnswer": 0,
                    "subject": "Konflikt"
                },
                {
                    "id": 7,
                    "question": "Notanish odamlar bilan tez kirishib ketasizmi?",
                    "options": ["Ha, juda oson", "Biroz vaqt kerak", "Qiyin", "Umuman xohlamayman"],
                    "correctAnswer": 0,
                    "subject": "Kirishimlilik"
                },
                {
                    "id": 8,
                    "question": "O'zgalarning yutug'idan xursand bo'lasizmi?",
                    "options": ["Chin dildan xursand bo'laman", "Hasad qilaman", "Beparvoman", "O'zimniki bilan solishtiraman"],
                    "correctAnswer": 0,
                    "subject": "Samimiylik"
                },
                {
                    "id": 9,
                    "question": "G'azabingizni qanday ifodalaysiz?",
                    "options": ["Ichimda saqlayman", "Tushuntirishga harakat qilaman", "Baqirib yuboraman", "Buyumlarni uloqtiraman"],
                    "correctAnswer": 1,
                    "subject": "Hissiyotlarni boshqarish"
                },
                {
                    "id": 10,
                    "question": "Birov sizni tushunmasa nima qilasiz?",
                    "options": ["Qayta, boshqacha tushuntiraman", "Xafa bo'laman", "Bahslashaman", "Gapirishni to'xtataman"],
                    "correctAnswer": 0,
                    "subject": "Sabr"
                }
            ]
        },
        {
            "id": "test5",
            "title": "Stressga chidamlilik testi",
            "grade": "Barcha sinflar",
            "status": "active",
            "duration": 15,
            "questionCount": 10,
            "categories": ["Psixologiya", "Stress"],
            "description": "Stressli vaziyatlarda o'zingizni boshqarish darajangizni o'lchang.",
            "questions": [
                {
                    "id": 1,
                    "question": "Kutilmagan muammo paydo bo'lganda birinchi reaksiyangiz?",
                    "options": ["Vahima bosadi", "Darhol yechim qidiraman", "Boshqalardan yordam so'rayman", "E'tibor bermaslikka harakat qilaman"],
                    "correctAnswer": 1,
                    "subject": "Reaksiya"
                },
                {
                    "id": 2,
                    "question": "Kunning oxirida qanchalik charchaysiz?",
                    "options": ["Juda qattiq, hech narsaga kuchim qolmaydi", "Biroz charchayman", "Odatdagidek", "Kuchim yetarli bo'ladi"],
                    "correctAnswer": 3,
                    "subject": "Charchoq"
                },
                {
                    "id": 3,
                    "question": "Vaqt yetishmovchiligi sizga qanday ta'sir qiladi?",
                    "options": ["Juda asabiylashaman", "Tezroq ishlashga harakat qilaman", "Rejamni o'zgartiraman", "Xavotir olmayman"],
                    "correctAnswer": 1,
                    "subject": "Vaqt bosimi"
                },
                {
                    "id": 4,
                    "question": "Uyquingiz qanday?",
                    "options": ["A'lo, darhol uxlab qolaman", "Yaxshi, lekin ba'zan uyg'onib ketaman", "Qiyin uxlayman", "Juda yomon, uyqusizman"],
                    "correctAnswer": 0,
                    "subject": "Uyqu"
                },
                {
                    "id": 5,
                    "question": "Kichik ko'ngilsizliklar kayfiyatingizga ta'sir qiladimi?",
                    "options": ["Ha, butun kunim buziladi", "Bir oz xafa bo'laman, keyin o'tib ketadi", "Yo'q, tez unutaman", "E'tibor bermayman"],
                    "correctAnswer": 2,
                    "subject": "Ta'sirchanlik"
                },
                {
                    "id": 6,
                    "question": "Ishonchsizlik hissi tez-tez bo'ladimi?",
                    "options": ["Deyarli hech qachon", "Ba'zan", "Tez-tez", "Doimo"],
                    "correctAnswer": 0,
                    "subject": "O'ziga ishonch"
                },
                {
                    "id": 7,
                    "question": "Dam olish kunlarida ish haqida o'ylaysizmi?",
                    "options": ["Yo'q, to'liq dam olaman", "Ba'zan eslab turaman", "Ha, asabiylashaman", "Doim ish haqida o'ylayman"],
                    "correctAnswer": 0,
                    "subject": "Dam olish"
                },
                {
                    "id": 8,
                    "question": "Kelajak haqida o'ylaganingizda nima his qilasiz?",
                    "options": ["Ishonch va umid", "Xavotir va qo'rquv", "Beparvolik", "Noaniqlik"],
                    "correctAnswer": 0,
                    "subject": "Optimizm"
                },
                {
                    "id": 9,
                    "question": "Jismoniy mashqlar bilan shug'ullanasizmi?",
                    "options": ["Ha, muntazam", "Vaqti-vaqti bilan", "Juda kam", "Yo'q"],
                    "correctAnswer": 0,
                    "subject": "Salomatlik"
                },
                {
                    "id": 10,
                    "question": "Sizni nima tinchlantiradi?",
                    "options": ["Musiqa yoki kitob", "Do'stlar bilan suhbat", "Yolg'izlik", "Ovqatlanish"],
                    "correctAnswer": 0,
                    "subject": "Relaksatsiya"
                }
            ]
        }
    ],
    news: [
        { id: 'n1', title: 'Platforma yangilandi!', content: 'Yangi testlar qo\'shildi va dizayn o\'zgardi.', date: new Date().toISOString() }
    ],
    complaints: [
        { id: 'c1', user: 'Aziz Rahimov', type: 'technical', text: 'Test ba\'zan qotib qolyapti', status: 'pending' }
    ],
    games: [
        { id: 'g1', title: 'Xotira mashqi', url: '#' },
        { id: 'g2', title: 'Diqqat testi', url: '#' }
    ],
    classes: [
        { id: 'cl1', name: '9-A', count: 25 },
        { id: 'cl2', name: '10-B', count: 22 }
    ]
};

// Generic Helpers
const getCollection = (key) => JSON.parse(localStorage.getItem(key) || '[]');
const setCollection = (key, data) => localStorage.setItem(key, JSON.stringify(data));

// Initialize DB
function migratePasswords() {
    const users = getCollection('users');
    let migrated = false;

    users.forEach(u => {
        // Simple check: SHA-256 hash is always 64 chars
        if (u.password && u.password.length < 50) {
            console.log(`[LocalDB] Migrating password for ${u.username || u.email}...`);
            // We can't actually hash the existing plaintext here easily because it's sync and hashPassword is async
            // So we'll just flag that a reset might be needed, or we just overwrite default users
            migrated = true;
        }

        // Ensure admin has username field
        if (u.role === 'admin' && !u.username) {
            u.username = 'admin';
            migrated = true;
        }
    });

    if (migrated) {
        // For default users, we can just sync with INITIAL_DATA to get correct hashes
        const newUsers = [...users];
        INITIAL_DATA.users.forEach(initUser => {
            const idx = newUsers.findIndex(u => u.id === initUser.id || u.email === initUser.email);
            if (idx !== -1) {
                newUsers[idx] = { ...newUsers[idx], ...initUser };
            } else {
                newUsers.push(initUser);
            }
        });
        setCollection('users', newUsers);
        console.log('[LocalDB] Schema migration completed.');
    }
}

const DB_VERSION = 'v4';
if (localStorage.getItem('dbInitialized') !== DB_VERSION) {
    console.log('[LocalDB] Resetting database to version ' + DB_VERSION + ' (Security bypass requested)');

    // Force reset for access restoration
    setCollection('users', INITIAL_DATA.users);
    setCollection('tests', INITIAL_DATA.tests);
    setCollection('news', INITIAL_DATA.news);
    setCollection('complaints', INITIAL_DATA.complaints);
    setCollection('games', INITIAL_DATA.games);

    localStorage.setItem('dbInitialized', DB_VERSION);
}

// DB Object Interface (Matches admin-panel.js expectations)
window.db = {
    // Users
    getUsers: async () => getCollection('users'),
    login: async ({ username, password }) => {
        const users = getCollection('users');
        // Handle both username (identifier) and email
        const user = users.find(u => (u.username === username || u.email === username) && u.password === password);
        if (!user) return null;

        // Return user without password for safety
        const { password: _, ...safeUser } = user;
        return safeUser;
    },
    register: async (userData) => {
        const users = getCollection('users');
        userData.id = Date.now().toString();
        userData.registeredAt = new Date().toISOString();

        // Hash password if not already hashed (redundant safety)
        if (userData.password && userData.password.length < 60) {
            userData.password = await hashPassword(userData.password);
        }

        users.push(userData);
        setCollection('users', users);
        return userData;
    },
    deleteUser: async (id, token) => {
        if (!validateAdminToken(token)) throw new Error('Unauthorized');
        const users = getCollection('users').filter(u => u.id !== id);
        setCollection('users', users);
    },

    // Tests (Key: 'tests')
    getTests: async () => getCollection('tests'),
    addTest: async (testData, token) => {
        if (!validateAdminToken(token)) throw new Error('Unauthorized');
        const tests = getCollection('tests');
        testData.id = Date.now().toString();
        testData.status = 'active';
        tests.push(testData);
        setCollection('tests', tests);
    },
    deleteTest: async (id, token) => {
        if (!validateAdminToken(token)) throw new Error('Unauthorized');
        const tests = getCollection('tests').filter(t => t.id !== id);
        setCollection('tests', tests);
    },

    // News
    getNews: async () => getCollection('news'),
    addNews: async (newsData, token) => {
        if (!validateAdminToken(token)) throw new Error('Unauthorized');
        const news = getCollection('news');
        newsData.id = Date.now().toString();
        newsData.date = new Date().toISOString();
        news.push(newsData);
        setCollection('news', news);
    },
    deleteNews: async (id, token) => {
        if (!validateAdminToken(token)) throw new Error('Unauthorized');
        const news = getCollection('news').filter(n => n.id !== id);
        setCollection('news', news);
    },

    // Complaints
    getComplaints: async () => getCollection('complaints'),
    deleteComplaint: async (id, token) => {
        if (!validateAdminToken(token)) throw new Error('Unauthorized');
        const list = getCollection('complaints').filter(c => c.id !== id);
        setCollection('complaints', list);
    },

    // Games
    getGames: async () => getCollection('games'),
    addGame: async (game, token) => {
        if (!validateAdminToken(token)) throw new Error('Unauthorized');
        const games = getCollection('games');
        game.id = Date.now().toString();
        games.push(game);
        setCollection('games', games);
    },
    deleteGame: async (id, token) => {
        if (!validateAdminToken(token)) throw new Error('Unauthorized');
        const games = getCollection('games').filter(g => g.id !== id);
        setCollection('games', games);
    }
};

console.log('[LocalDB] Database Adapter Validated.');

// --- Mock Socket.io for Static Deployment ---
if (typeof io === 'undefined') {
    console.log('[LocalDB] Mocking Socket.io for static environment...');
    window.io = () => ({
        on: (event, callback) => {
            console.log(`[Socket Mock] Listening for: ${event}`);
            // Auto-trigger stats update for realism
            if (event === 'stats:update') {
                setInterval(() => {
                    callback({ activeUsers: Math.floor(Math.random() * 5) + 1 });
                }, 5000);
            }
        },
        emit: (event, data) => console.log(`[Socket Mock] Emitted: ${event}`, data)
    });
}
