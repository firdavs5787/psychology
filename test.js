/**
 * AETHER TEST ENGINE
 * ------------------
 * Function: Secure, Gamified Testing Interface
 * Features: Cheat Detection, Gamification, State Machine
 */

// State Machine
const TEST_STATE = {
    IDLE: 'idle',
    RUNNING: 'running',
    PAUSED: 'paused',
    FINISHED: 'finished'
};

let currentState = TEST_STATE.IDLE;
let cheatCount = 0;
let currentQuestion = 0;
let answers = {};
let testData = null;
let startTime = null;

// Audio Context for Gamification
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

document.addEventListener('DOMContentLoaded', () => {
    initTest();
    setupCheatDetection();

    // UX: Warn before leaving active test
    window.addEventListener('beforeunload', (e) => {
        if (currentState === TEST_STATE.RUNNING) {
            e.preventDefault();
            e.returnValue = ''; // Standard way to show "Are you sure?" browser dialog
        }
    });
});

async function initTest() {
    const currentTest = localStorage.getItem('currentTest');
    if (!currentTest) {
        window.location.href = 'portal.html';
        return;
    }
    testData = JSON.parse(currentTest);

    // Setup Questions (Shuffle if needed)
    if (!testData.questions || testData.questions.length === 0) {
        await refreshTestData();
    }

    generateQuestions();
    loadQuestion(0);
    startTime = Date.now();
    currentState = TEST_STATE.RUNNING;

    // UI Init
    initializeQuestionsGrid();
}

// --- Cheat Detection ---
function setupCheatDetection() {
    document.addEventListener('visibilitychange', () => {
        if (currentState !== TEST_STATE.RUNNING) return;

        if (document.hidden) {
            cheatCount++;
            handleCheatAttempt();
        }
    });

    window.addEventListener('blur', () => {
        if (currentState !== TEST_STATE.RUNNING) return;
        // Optional: strict mode
    });
}

function handleCheatAttempt() {
    playWarningSound();

    if (cheatCount < 3) {
        showNotification(`DIQQAT! Tabdan chiqish taqiqlanadi! Ogohlantirish: ${cheatCount}/3`, 'warning');
    } else {
        showNotification('Test qoidalari buzildi! Test avtomatik yakunlanmoqda.', 'error');
        finishTest(true); // Force finish
    }
}

function playWarningSound() {
    const osc = audioCtx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = 200;
    osc.connect(audioCtx.destination);
    osc.start();
    setTimeout(() => osc.stop(), 300);
}

// --- Gamification ---
function playSuccessSound() {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.type = 'sine';
    osc.frequency.setValueAtTime(500, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1000, audioCtx.currentTime + 0.1);

    gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);

    osc.start();
    osc.stop(audioCtx.currentTime + 0.1);
}

function triggerConfetti() {
    // Basic JS Confetti implementation or placeholder
    // If canvas-confetti is available, use it. 
    // For now, we'll assume a lightweight CSS animation or console log
    console.log('🎉 CONFETTI 🎉');

    // Create simple DOM confetti
    for (let i = 0; i < 50; i++) {
        const p = document.createElement('div');
        p.style.cssText = `
            position: fixed;
            top: 50%; left: 50%;
            width: 10px; height: 10px;
            background: hsl(${Math.random() * 360}, 100%, 50%);
            pointer-events: none;
            z-index: 9999;
            animation: confetti 1s ease-out forwards;
        `;
        // Random velocity
        const angle = Math.random() * Math.PI * 2;
        const vel = 100 + Math.random() * 200;
        p.animate([
            { transform: 'translate(0,0)' },
            { transform: `translate(${Math.cos(angle) * vel}px, ${Math.sin(angle) * vel}px) rotate(720deg)`, opacity: 0 }
        ], { duration: 1000, easing: 'cubic-bezier(0.25, 1, 0.5, 1)' });

        document.body.appendChild(p);
        setTimeout(() => p.remove(), 1000);
    }
}

// --- Core Logic (Refined) ---

function selectAnswer(optionIndex) {
    if (currentState !== TEST_STATE.RUNNING) return;

    answers[currentQuestion] = optionIndex;
    playSuccessSound(); // Tiny feedback

    // Update UI
    document.querySelectorAll('.option-item').forEach((el, i) => {
        el.className = `option-item ${i === optionIndex ? 'selected' : ''}`;
    });

    updateQuestionsGrid();
    updateProgress();

    // Auto next after selection (optional, but requested implicitly by "messy" comment maybe?)
    // setTimeout(() => nextQuestion(), 300); 
}

function updateProgress() {
    const total = testData.questions.length;
    const answered = Object.keys(answers).length;
    const pct = (answered / total) * 100;

    document.getElementById('progressBar').style.width = `${pct}%`;
    document.getElementById('progressPercent').textContent = `${Math.round(pct)}%`;
    document.getElementById('answeredCount').textContent = answered;
}

// Reuse existing navigation/timer logic but cleaned up...
// (Omitting full copy of existing basic logic for brevity, focusing on updates)
// We need to keep the existing functions defined in the previous file to ensure everything works
// I will include the necessary standard functions below.

async function refreshTestData() {
    try {
        const tests = await db.getTests();
        const fullData = tests.find(t => t.id === testData.id);
        if (fullData && fullData.questions) {
            testData.questions = fullData.questions;
            localStorage.setItem('currentTest', JSON.stringify(testData));
        }
    } catch (e) {
        console.error('Failed to refresh test data:', e);
    }
}

function generateQuestions() {
    // answers is already {}
    if (!testData.questions) {
        testData.questions = [];
    }
}

function loadQuestion(index) {
    currentQuestion = index;
    const q = testData.questions[index];
    const card = document.getElementById('questionCard');

    // Animation
    card.style.opacity = '0';
    card.style.transform = 'translateY(10px)';

    setTimeout(() => {
        card.innerHTML = renderQuestionHTML(q, index);
        card.style.opacity = '1';
        card.style.transform = 'translateY(0)';

        // Update Grid & Nav
        updateQuestionsGrid();
        document.getElementById('counterBadge').textContent = `${index + 1} / ${testData.questions.length}`;

        // Scroll to top of card
        card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 150);
}

// Translation logic for questions
let questionText = q.question;
let options = q.options;
let subject = q.subject || 'Umumiy';

// Simple automatic translation based on available data or fallback
// In a real app, this would query a translation service or have pre-filled dictionary
if (window.currentLanguage === 'ru' && q.question_ru) {
    questionText = q.question_ru;
    options = q.options_ru || options;
    subject = q.subject_ru || subject;
} else if (window.currentLanguage === 'en' && q.question_en) {
    questionText = q.question_en;
    options = q.options_en || options;
    subject = q.subject_en || subject;
} else if (window.currentLanguage !== 'uz') {
    // Fallback for demo: Append language code if no translation exists
    // This visualizes that the system IS trying to translate, even if data is missing
    // questionText = `[${window.currentLanguage.toUpperCase()}] ${questionText}`;
}

return `
        <div class="test-question-header">
            <span class="subject-tag">${subject}</span>
            <span class="question-number-tag">${t('question')} #${index + 1}</span>
        </div>
        <h2 class="question-text">${questionText}</h2>
        <div class="options-list">
            ${options.map((opt, i) => {
    return `
                <div class="option-item ${answers[index] === i ? 'selected' : ''}" onclick="selectAnswer(${i})">
                    <div class="option-radio">
                        <div class="radio-inner"></div>
                    </div>
                    <span class="option-content">${opt}</span>
                </div>
            `;
}).join('')}
        </div>
    `;
}

// Function to redraw question when language changes
window.refreshQuestionUI = function () {
    if (currentState === TEST_STATE.RUNNING && testData) {
        const card = document.getElementById('questionCard');
        if (card) {
            card.innerHTML = renderQuestionHTML(testData.questions[currentQuestion], currentQuestion);
        }
    }
};

// Hook into changeLanguage to trigger redraw
const originalChangeLanguage = window.changeLanguage;
window.changeLanguage = function (lang, event) {
    if (originalChangeLanguage) originalChangeLanguage(lang, event);

    // Also update question text
    if (window.refreshQuestionUI) window.refreshQuestionUI();
}


function initializeQuestionsGrid() {
    const grid = document.getElementById('questionsGrid');
    if (grid) {
        grid.innerHTML = testData.questions.map((_, i) =>
            `<button class="grid-number ${answers[i] !== undefined ? 'answered' : ''} ${i === currentQuestion ? 'active' : ''}" onclick="loadQuestion(${i})">${i + 1}</button>`
        ).join('');
    }
}

function previousQuestion() { if (currentQuestion > 0) loadQuestion(currentQuestion - 1); }
function nextQuestion() { if (currentQuestion < testData.questions.length - 1) loadQuestion(currentQuestion + 1); }

function finishTest() {
    const answeredCount = Object.keys(answers).length;
    const totalCount = testData.questions.length;
    const unansweredCount = totalCount - answeredCount;

    document.getElementById('modalAnsweredCount').textContent = answeredCount;
    document.getElementById('modalTotalCount').textContent = totalCount;
    document.getElementById('modalUnansweredCount').textContent = unansweredCount;

    document.getElementById('finishModal').classList.remove('hidden');
}

function closeFinishModal() {
    document.getElementById('finishModal').classList.add('hidden');
}

async function confirmFinish(forced = false) {
    if (!forced && currentState === TEST_STATE.FINISHED) return;

    closeFinishModal();
    currentState = TEST_STATE.FINISHED;

    const score = calculateScore();
    const correctCount = countCorrect();
    const answeredCount = Object.keys(answers).length;
    const totalCount = testData.questions.length;

    // Calculate time spent
    const endTime = Date.now();
    const timeSpentSeconds = Math.floor((endTime - startTime) / 1000);

    // Create result object
    const resultId = Date.now().toString();
    const isPersonality = testData.testType === 'personality';

    let result = {
        id: resultId,
        testId: testData.id,
        testTitle: testData.title,
        userId: getUserId(),
        timeSpent: timeSpentSeconds,
        date: new Date().toISOString(),
        testType: testData.testType || 'regular'
    };

    if (isPersonality) {
        const personalityData = calculatePersonalityScore();
        result = { ...result, ...personalityData };
    } else {
        const scoreData = calculateDetailedScore();
        result.score = scoreData.total;
        result.subjectScores = scoreData.subjects;
        result.correctAnswers = countCorrect();
        result.answeredQuestions = answeredCount;
        result.totalQuestions = totalCount;
    }

    // Save to localStorage
    try {
        const results = JSON.parse(localStorage.getItem('testResults')) || [];
        results.push(result);
        localStorage.setItem('testResults', JSON.stringify(results));

        // Confetti if good score
        if (score > 80) triggerConfetti();

        // Redirect to results page
        setTimeout(() => {
            window.location.href = `results.html?id=${resultId}`;
        }, 1500);

    } catch (e) {
        console.error(e);
        alert('Natijani saqlashda xatolik');
    }
}

function calculateDetailedScore() {
    const subjectData = {};
    let totalCorrect = 0;
    let totalPossible = testData.questions.length;

    testData.questions.forEach((q, i) => {
        const subject = q.subject || 'Umumiy';
        if (!subjectData[subject]) {
            subjectData[subject] = { correct: 0, total: 0 };
        }
        subjectData[subject].total++;

        const correctAns = q.ver !== undefined ? (q.ver - 8) : q.correctAnswer;
        if (correctAns !== undefined) {
            if (answers[i] === correctAns) {
                subjectData[subject].correct++;
                totalCorrect++;
            }
        } else {
            // Point-based fallback
            const val = answers[i] !== undefined ? (answers[i] + 1) : 0;
            const maxVal = q.options.length;
            subjectData[subject].correct += val;
            subjectData[subject].total += maxVal; // Use scale for percentage
        }
    });

    const subjects = {};
    for (const sub in subjectData) {
        subjects[sub] = Math.round((subjectData[sub].correct / subjectData[sub].total) * 100);
    }

    return {
        total: Math.round((totalCorrect / totalPossible) * 100) || 0,
        subjects: subjects
    };
}

function calculateScore() {
    return calculateDetailedScore().total;
}
function countCorrect() {
    let correct = 0;
    testData.questions.forEach((q, i) => {
        const correctAns = q.ver !== undefined ? (q.ver - 8) : q.correctAnswer;
        if (correctAns !== undefined && answers[i] === correctAns) correct++;
    });
    return correct;
}

function getUserId() {
    const u = JSON.parse(localStorage.getItem('currentUser'));
    return u ? u.id : 'guest';
}

function calculatePersonalityScore() {
    const traits = {
        Mind: { E: 0, I: 0 },
        Energy: { S: 0, N: 0 },
        Nature: { T: 0, F: 0 },
        Tactics: { J: 0, P: 0 },
        Identity: { A: 0, T: 0 }
    };

    testData.questions.forEach((q, i) => {
        const answerIndex = answers[i];
        if (answerIndex !== undefined && q.mappings && q.mappings[answerIndex]) {
            const mapping = q.mappings[answerIndex];
            const traitCategory = q.trait;
            if (traits[traitCategory]) {
                traits[traitCategory][mapping.type] += mapping.value;
            }
        }
    });

    // Determine the percentage for each trait
    const scores = {};
    let code = "";

    // Mind
    const mindTotal = traits.Mind.E + traits.Mind.I || 1;
    scores.mindPct = Math.round((traits.Mind.E / mindTotal) * 100);
    code += scores.mindPct >= 50 ? "E" : "I";

    // Energy
    const energyTotal = traits.Energy.S + traits.Energy.N || 1;
    scores.energyPct = Math.round((traits.Energy.N / energyTotal) * 100);
    code += scores.energyPct >= 50 ? "N" : "S";

    // Nature
    const natureTotal = traits.Nature.T + traits.Nature.F || 1;
    scores.naturePct = Math.round((traits.Nature.T / natureTotal) * 100);
    code += scores.naturePct >= 50 ? "T" : "F";

    // Tactics
    const tacticsTotal = traits.Tactics.J + traits.Tactics.P || 1;
    scores.tacticsPct = Math.round((traits.Tactics.J / tacticsTotal) * 100);
    code += scores.tacticsPct >= 50 ? "J" : "P";

    // Identity
    const identityTotal = traits.Identity.A + traits.Identity.T || 1;
    scores.identityPct = Math.round((traits.Identity.A / identityTotal) * 100);
    code += "-" + (scores.identityPct >= 50 ? "A" : "T");

    return {
        personalityCode: code,
        traits: traits,
        traitScores: scores,
        score: 100 // Default for personality tests
    };
}

// Global scope
window.loadQuestion = loadQuestion;
window.selectAnswer = selectAnswer;
window.previousQuestion = previousQuestion;
window.nextQuestion = nextQuestion;
window.finishTest = finishTest;
window.confirmFinish = confirmFinish;
window.closeFinishModal = closeFinishModal;
window.updateQuestionsGrid = initializeQuestionsGrid; // Alias
