/**
 * AETHER AI CHAT CLIENT
 * ---------------------
 * Function: Real-Time AI Interaction
 * Logic: Streamed responses, typing indicators, quick actions
 */

async function sendMessage(event) {
    if (event) event.preventDefault();

    const input = document.getElementById('chatInput');
    const message = input.value.trim();
    if (!message) return;

    // 1. User Message
    addMessageToChat('user', message);
    input.value = '';

    // 2. Typing Indicator
    const typingId = showTypingIndicator();

    // 3. Client-Side AI Logic (No Backend)
    setTimeout(async () => {
        try {
            const aiResponse = await generateAIResponse(message);

            // 4. Remove Typing & Add AI Response
            removeMessage(typingId);
            addMessageToChat('ai', aiResponse);
        } catch (error) {
            console.error('AI Error:', error);
            removeMessage(typingId);
            addMessageToChat('ai', 'Kechirasiz, tizimda xatolik yuz berdi.');
        }
    }, 1500 + Math.random() * 1000); // Simulate "thinking" delay
}

/**
 * Intelligent Client-Side Response Generator
 * Uses keyword matching and fuzzy searching on local data
 */
async function generateAIResponse(text) {
    const msg = text.toLowerCase();
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    const lang = localStorage.getItem('language') || 'uz';

    // Helper to get translated string
    const t = (key) => (window.translations && window.translations[lang] && window.translations[lang][key]) || key;

    // 1. GREETINGS & PERSONALITY
    if (msg.match(/salom|qalaysiz|ishlar|assalomu|hey|hi|hello|privet/)) {
        const name = currentUser.firstName || currentUser.name || (lang === 'uz' ? 'do\'stim' : (lang === 'ru' ? 'друг' : 'friend'));
        if (lang === 'uz') return `Assalomu alaykum, ${name}! Men sizga qanday yordam bera olaman? Testlar, natijalar yoki o'zingiz haqingizda so'rashingiz mumkin.`;
        if (lang === 'ru') return `Здравствуйте, ${name}! Чем могу помочь? Вы можете спросить о тестах, результатах или о себе.`;
        return `Hello, ${name}! How can I help you? You can ask about tests, results, or yourself.`;
    }

    if (msg.match(/kimman|men kimman|profilim|haqimda|who am i|whoami|kto ya/)) {
        if (!currentUser.username) return lang === 'uz' ? "Siz mehmon rejidasiz. Iltimos, tizimga kiring." : "You are a guest. Please log in.";

        let info = lang === 'uz' ? `Sizning ismingiz: ${currentUser.firstName} ${currentUser.lastName || ''}. ` :
            lang === 'ru' ? `Ваше имя: ${currentUser.firstName} ${currentUser.lastName || ''}. ` :
                `Your name is: ${currentUser.firstName} ${currentUser.lastName || ''}. `;

        if (currentUser.class) info += (lang === 'uz' ? `Sinfingiz: ${currentUser.class}. ` : `Class: ${currentUser.class}. `);

        // Add stats if available
        const results = JSON.parse(localStorage.getItem('testResults') || '[]');
        if (results.length > 0) {
            info += (lang === 'uz' ? `Siz ${results.length} ta test topshirdingiz.` :
                lang === 'ru' ? `Вы прошли ${results.length} тестов.` :
                    `You have completed ${results.length} tests.`);
        } else {
            info += (lang === 'uz' ? `Hozircha hech qanday test topshirmadingiz.` :
                lang === 'ru' ? `Вы еще не прошли ни одного теста.` :
                    `You haven't completed any tests yet.`);
        }
        return info;
    }

    // 2. NAVIGATIONAL QUERIES
    if (msg.includes('natija') || msg.includes('result') || msg.includes('результат')) {
        setTimeout(() => showView('results'), 1000);
        return lang === 'uz' ? "Natijalar sahifasini ochyapman..." :
            lang === 'ru' ? "Открываю страницу результатов..." :
                "Opening results page...";
    }

    if (msg.includes('sozlama') || msg.includes('setting') || msg.includes('nastroyk')) {
        setTimeout(() => showView('settings'), 1000);
        return lang === 'uz' ? "Sozlamalar bo'limiga o'tyapmiz..." :
            lang === 'ru' ? "Переходим в настройки..." :
                "Going to settings...";
    }

    // 3. INFORMATION ABOUT TESTS (Dynamic from DB)
    if (msg.includes('test') || msg.includes('savol') || msg.includes('qanaqa') || msg.includes('what') || msg.includes('kakie')) {
        // Fetch tests from window.db if available
        let tests = [];
        if (window.db && window.db.getTests) {
            tests = await window.db.getTests();
        } else {
            // Fallback to localstorage manual fetch if db not ready
            tests = JSON.parse(localStorage.getItem('tests') || '[]');
        }

        if (tests.length > 0) {
            const testNames = tests.map(t => `"${t.title}"`).join(', ');
            if (lang === 'uz') return `Bizda quyidagi testlar mavjud: ${testNames}. Qaysi biri haqida ko'proq bilmoqchisiz?`;
            if (lang === 'ru') return `У нас есть следующие тесты: ${testNames}. О каком вы хотите узнать больше?`;
            return `We have the following tests: ${testNames}. Which one would you like to know more about?`;
        } else {
            return lang === 'uz' ? "Hozircha testlar yuklanmagan." : "No tests available yet.";
        }
    }

    // 4. HELP & GUIDANCE
    if (msg.includes('qanday') || msg.includes('how') || msg.includes('kak')) {
        if (msg.includes('topshira') || msg.includes('ishla') || msg.includes('pass') || msg.includes('proyti')) {
            return lang === 'uz' ? "Test topshirish uchun 'Mavjud testlar' bo'limidan o'zingizga qiziq testni tanlang va 'Testni boshlash' tugmasini bosing." :
                lang === 'ru' ? "Чтобы пройти тест, выберите интересный тест в разделе 'Доступные тесты' и нажмите 'Начать тест'." :
                    "To take a test, choose one from 'Available Tests' and click 'Start Test'.";
        }
    }

    // 5. SPECIFIC QUESTIONS ABOUT TOPICS (Keyword Search in Tests)
    // Try to find if user is asking about a specific test topic
    let tests = [];
    if (window.db && window.db.getTests) tests = await window.db.getTests();
    else tests = JSON.parse(localStorage.getItem('tests') || '[]');

    for (const test of tests) {
        if (msg.includes(test.title.toLowerCase()) || msg.includes(test.testType?.toLowerCase())) {
            return lang === 'uz' ? `**${test.title}**: ${test.description} Bu test ${test.duration} daqiqa davom etadi va ${test.questionCount} ta savoldan iborat.` :
                lang === 'ru' ? `**${test.title}**: ${test.description} Этот тест длится ${test.duration} минут и содержит ${test.questionCount} вопросов.` :
                    `**${test.title}**: ${test.description} This test lasts ${test.duration} minutes and has ${test.questionCount} questions.`;
        }
    }

    // DEFAULT FALLBACK
    if (lang === 'uz') return "Kechirasiz, savolingizni tushunmadim. Testlar, natijalar yoki platforma haqida so'rashingiz mumkin.";
    if (lang === 'ru') return "Извините, я не понял ваш вопрос. Вы можете спросить о тестах, результатах или платформе.";
    return "Sorry, I didn't understand. You can ask about tests, results, or the platform.";
}

function sendQuickQuestion(text) {
    document.getElementById('chatInput').value = text;
    sendMessage();
}

// UI Helpers
function addMessageToChat(sender, text) {
    const container = document.getElementById('chatMessages');
    const div = document.createElement('div');
    div.className = `message ${sender}-message reveal-item`; // Animation class

    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    div.innerHTML = `
        <div class="message-avatar">
            ${sender === 'ai' ?
            '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5z"></path></svg>' :
            '<span style="font-size:12px;font-weight:bold;">Siz</span>'}
        </div>
        <div class="message-content">
            <div class="message-text"></div>
            <div class="message-time">${time}</div>
        </div>
    `;

    div.querySelector('.message-text').textContent = text;


    container.appendChild(div);
    container.scrollTop = container.scrollHeight;
}

function showTypingIndicator() {
    const id = 'typing-' + Date.now();
    const container = document.getElementById('chatMessages');
    const div = document.createElement('div');
    div.id = id;
    div.className = 'message ai-message typing';
    div.innerHTML = `
        <div class="message-avatar">...</div>
        <div class="message-content">
            <div class="typing-dots">
                <span></span><span></span><span></span>
            </div>
        </div>
    `;
    container.appendChild(div);
    container.scrollTop = container.scrollHeight;
    return id;
}

function removeMessage(id) {
    const el = document.getElementById(id);
    if (el) el.remove();
}

function toggleAIChat() {
    const modal = document.getElementById('aiChatModal');
    modal.classList.toggle('hidden');
    if (!modal.classList.contains('hidden')) {
        document.getElementById('chatInput').focus();
    }
}

// Handle quick question buttons
function sendQuickQuestion(question) {
    const input = document.getElementById('chatInput');
    input.value = question;
    sendMessage();
}
