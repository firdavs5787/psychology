/**
 * QUESTION EDITOR MODULE
 * ----------------------
 * Handles editing questions for a specific test.
 */

let currentEditingTest = null;

async function openQuestionEditor(testId) {
    const tests = await db.getTests();
    currentEditingTest = tests.find(t => t.id === testId);

    if (!currentEditingTest) return;

    // Switch to quiz page
    showPage('quiz');

    // Update header
    const navTitle = document.querySelector('#quizPage .nav-title');
    if (navTitle) navTitle.textContent = currentEditingTest.title;

    renderEditorQuestions();
    renderEditorSidebar();
}

function renderEditorQuestions() {
    const container = document.getElementById('questionsList');
    if (!container || !currentEditingTest) return;

    if (!currentEditingTest.questions || currentEditingTest.questions.length === 0) {
        container.innerHTML = `
            <div class="empty-state" style="text-align: center; padding: 60px 20px; color: #9ca3af;">
                <div class="empty-state-text" style="font-size: 16px; margin-bottom: 8px;">Savol qo'shish uchun bu yerga bosing</div>
                <div class="empty-state-subtext" style="font-size: 13px;">Birinchi savolingizni yaratishdan boshlang</div>
            </div>
        `;
        return;
    }

    container.innerHTML = currentEditingTest.questions.map((q, idx) => `
        <div class="question-card" data-id="${q.id}">
            <div class="question-header">
                <div style="flex: 1;">
                    <div class="question-number-text">${idx + 1}.</div>
                    <input 
                        type="text" 
                        class="question-input" 
                        placeholder="Savolingizni kiriting..."
                        value="${q.question || ''}"
                        onchange="updateEditorQuestion(${q.id}, 'question', this.value)"
                    />
                </div>
                <div class="question-actions">
                    <button class="action-btn delete" onclick="deleteEditorQuestion(${q.id})">
                        <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width: 20px; height: 20px;">
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        </svg>
                    </button>
                </div>
            </div>

            <div class="tabs">
                <button class="tab-btn green ${q.type !== 'tf' ? 'active' : ''}" onclick="changeEditorQuestionType(${q.id}, 'mcq')">Ko'p tanlov</button>
                <button class="tab-btn purple ${q.type === 'tf' ? 'active' : ''}" onclick="changeEditorQuestionType(${q.id}, 'tf')">To'g'ri/Noto'g'ri</button>
            </div>

            <label class="options-label">Variantlar</label>
            <div class="options-list">
                ${q.options.map((opt, oIdx) => `
                    <div class="option-item">
                        <div class="option-bullet" style="width: 10px; height: 10px; border-radius: 50%; background: #353E7E; flex-shrink: 0;"></div>
                        <input 
                            type="text" 
                            class="option-input" 
                            placeholder="Variant ${oIdx + 1}"
                            value="${opt}"
                            onchange="updateEditorOption(${q.id}, ${oIdx}, this.value)"
                        />
                    </div>
                `).join('')}
            </div>
        </div>
    `).join('');
}

function renderEditorSidebar() {
    const container = document.getElementById('sidebarContent');
    if (!container || !currentEditingTest) return;

    container.innerHTML = (currentEditingTest.questions || []).map((q, idx) => `
        <div class="sidebar-question-item">
            <span class="sidebar-question-text">${idx + 1}. ${q.question || 'Nomsiz savol'}</span>
        </div>
    `).join('');

    const reviewBtn = document.getElementById('reviewBtn');
    if (reviewBtn) reviewBtn.disabled = !currentEditingTest.questions || currentEditingTest.questions.length === 0;
}

window.updateEditorQuestion = (id, field, value) => {
    const q = currentEditingTest.questions.find(q => q.id === id);
    if (q) {
        q[field] = value;
        saveEditingTest();
    }
};

window.updateEditorOption = (id, oIdx, value) => {
    const q = currentEditingTest.questions.find(q => q.id === id);
    if (q) {
        q.options[oIdx] = value;
        saveEditingTest();
    }
};

window.setEditorCorrectAnswer = (id, oIdx) => {
    const q = currentEditingTest.questions.find(q => q.id === id);
    if (q) {
        q.correctAnswer = oIdx;
        renderEditorQuestions();
        saveEditingTest();
    }
};

window.deleteEditorQuestion = (id) => {
    currentEditingTest.questions = currentEditingTest.questions.filter(q => q.id !== id);
    renderEditorQuestions();
    renderEditorSidebar();
    saveEditingTest();
};

window.addEditorQuestion = () => {
    if (!currentEditingTest) return;
    if (!currentEditingTest.questions) currentEditingTest.questions = [];

    currentEditingTest.questions.push({
        id: Date.now(),
        question: '',
        options: ['', '', '', ''],
        correctAnswer: 0,
        type: 'mcq'
    });

    renderEditorQuestions();
    renderEditorSidebar();
    saveEditingTest();
};

async function saveEditingTest() {
    const tests = await db.getTests();
    const idx = tests.findIndex(t => t.id === currentEditingTest.id);
    if (idx !== -1) {
        tests[idx] = currentEditingTest;
        localStorage.setItem('tests', JSON.stringify(tests));
    }
}

window.importQuestionsFile = async (event) => {
    const file = event.target.files[0];
    if (!file || !currentEditingTest) return;

    try {
        let questions = [];
        const fileName = file.name.toLowerCase();

        if (fileName.endsWith('.json')) {
            questions = await parseJsonFile(file);
        } else if (fileName.endsWith('.docx')) {
            questions = await parseDocxFile(file);
        } else if (fileName.endsWith('.pdf')) {
            questions = await parsePdfFile(file);
        } else {
            showNotification('Fayl formati qo\'llab-quvvatlanmaydi (.json, .docx, .pdf)', 'error');
            return;
        }

        if (questions.length === 0) {
            showNotification('Faylda savollar topilmadi', 'error');
            return;
        }

        // Add to test
        if (!currentEditingTest.questions) currentEditingTest.questions = [];
        currentEditingTest.questions = [...currentEditingTest.questions, ...questions];

        saveEditingTest();
        renderEditorQuestions();
        renderEditorSidebar();

        showNotification(`${questions.length} ta savol muvaffaqiyatli import qilindi`, 'success');
    } catch (err) {
        console.error(err);
        showNotification('Import xatoligi: ' + err.message, 'error');
    }

    // Reset input
    event.target.value = '';
};

// --- Parsers ---

function parseJsonFile(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                const rawQuestions = Array.isArray(data) ? data : (data.questions || []);
                const normalized = rawQuestions.map(q => ({
                    id: Date.now() + Math.random(),
                    question: q.question || '',
                    options: q.options || ['', '', '', ''],
                    correctAnswer: q.correctAnswer || 0,
                    type: q.type || 'mcq'
                }));
                resolve(normalized);
            } catch (err) {
                reject(err);
            }
        };
        reader.onerror = reject;
        reader.readAsText(file);
    });
}

async function parseDocxFile(file) {
    if (!window.mammoth) throw new Error('Mammoth library not loaded');
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer: arrayBuffer });
    return parseTextToQuestions(result.value);
}

async function parsePdfFile(file) {
    if (!window.pdfjsLib) throw new Error('PDF.js library not loaded');
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
    let fullText = '';

    for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        // Add simple sorting for better text flow if needed, but standard usually works for simple docs
        const pageText = textContent.items.map(item => item.str).join(' ');
        fullText += pageText + '\n\n';
    }

    return parseTextToQuestions(fullText);
}

function parseTextToQuestions(text) {
    // Simple Heuristic Parser
    // Assumptions:
    // 1. Questions start with a number followed by dot or paren (e.g. "1.", "1)")
    // 2. Options start with a letter followed by dot or paren (e.g. "a)", "A.")

    const lines = text.split(/\r?\n/).map(l => l.trim()).filter(l => l);
    const questions = [];
    let currentQ = null;

    const questionRegex = /^(\d+)[\.)]\s*(.+)/;
    const optionRegex = /^([a-dA-D])[\.)]\s*(.+)/;

    lines.forEach(line => {
        const qMatch = line.match(questionRegex);
        const oMatch = line.match(optionRegex);

        if (qMatch) {
            // New Question
            if (currentQ) questions.push(currentQ);
            currentQ = {
                id: Date.now() + Math.random(),
                question: qMatch[2],
                options: [],
                correctAnswer: 0, // Default
                type: 'mcq'
            };
        } else if (oMatch && currentQ) {
            // Option
            currentQ.options.push(oMatch[2]);
        } else if (currentQ) {
            // Continuation of question or option?
            // For simplicity, append to question if no options yet, else ignore or append to last option
            if (currentQ.options.length === 0) {
                currentQ.question += ' ' + line;
            } else {
                currentQ.options[currentQ.options.length - 1] += ' ' + line;
            }
        }
    });

    if (currentQ) questions.push(currentQ);

    // Validate and pad options
    return questions.map(q => {
        // Ensure at least 2 options, pad to 4
        while (q.options.length < 4) q.options.push('');
        return q;
    });
}

// Hook up UI buttons
document.addEventListener('DOMContentLoaded', () => {
    const addBtn = document.getElementById('addQuestionBtn');
    if (addBtn) addBtn.onclick = window.addEditorQuestion;

    const addBtnBottom = document.getElementById('addQuestionBtnBottom');
    if (addBtnBottom) addBtnBottom.onclick = window.addEditorQuestion;
});
