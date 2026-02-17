const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'data', 'db.json');

const initialData = {
    users: [
        {
            id: 'admin_1',
            username: 'admin',
            password: 'admin123', // In a real app, hash this!
            firstName: 'Admin',
            lastName: 'User',
            role: 'admin',
            email: 'admin@itma.uz',
            registeredAt: new Date().toISOString()
        }
    ],
    tests: [
        {
            id: 'test1',
            title: 'Shaxsiyat tahlili testi',
            grade: '5',
            status: 'active',
            duration: 60,
            questionCount: 10,
            categories: ['Shaxsiyat tahlili', 'Psixologik holat'],
            startDate: '2025-02-05 09:00',
            endDate: '2025-12-31 20:00',
            description: 'Shaxsiyatingizni chuqur tahlil qilish'
        },
        {
            id: 'test2',
            title: 'IQ darajasi testi',
            grade: '5',
            status: 'active',
            duration: 45,
            questionCount: 10,
            categories: ['IQ testi'],
            startDate: '2025-02-05 10:00',
            endDate: '2025-12-31 18:00',
            description: 'Aql darajangizni aniqlash'
        },
        {
            id: 'test3',
            title: 'Stress darajasi testi',
            grade: '5',
            status: 'active',
            duration: 40,
            questionCount: 10,
            categories: ['Stress testi'],
            startDate: '2025-02-05 09:00',
            endDate: '2025-12-31 20:00',
            description: 'Stress darajangizni baholash'
        },
        {
            id: 'test4',
            title: 'Depressiya testi',
            grade: '5',
            status: 'pending',
            duration: 50,
            questionCount: 10,
            categories: ['Depressiya testi', 'Ruhiy holat'],
            startDate: '2025-12-20 09:00',
            endDate: '2025-12-20 20:00',
            description: 'Depressiya alomatlarini tekshirish'
        },
        {
            id: 'test5',
            title: 'Anksiyete testi',
            grade: '5',
            status: 'active',
            duration: 50,
            questionCount: 10,
            categories: ['Anksiyete testi'],
            startDate: '2025-02-05 09:00',
            endDate: '2025-12-31 20:00',
            description: 'Anksiyete darajangizni aniqlash'
        },
        {
            id: 'test6',
            title: 'O\'z-o\'zini baholash testi',
            grade: '5',
            status: 'active',
            duration: 45,
            questionCount: 10,
            categories: ['O\'z baholash'],
            startDate: '2025-02-05 09:00',
            endDate: '2025-12-31 20:00',
            description: 'O\'zingizni qanday baholaysiz'
        }
    ],
    results: [],
    credentials: [],
    userProgress: [],
    testHistory: []
};

fs.writeFileSync(DB_PATH, JSON.stringify(initialData, null, 2));
console.log('Database initialized with sample data.');
