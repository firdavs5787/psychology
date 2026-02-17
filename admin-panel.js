/**
 * AETHER ADMIN COCKPIT
 * --------------------
 * Function: Real-Time Command Center
 * Integration: Socket.io + Chart.js
 */

const socket = io(); // Auto-connects to same origin

// Global State
let dashboardChart = null;
let realtimeStats = {
    activeUsers: 0,
    totalUsers: 0,
    totalTests: 0,
    complaints: 0
};

document.addEventListener('DOMContentLoaded', () => {
    checkAdminAuth();
    initializeAdminPanel();
    setupRealTimeListeners();
});

// --- Auth & Init ---

function checkAdminAuth() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');

    // Simplified check for development/access restoration
    if (currentUser.role !== 'admin') {
        console.warn('[AUTH] Admin access denied - redirecting to login');
        localStorage.removeItem('currentUser');
        localStorage.removeItem('adminToken');
        window.location.href = 'admin.html';
    }
}

async function initializeAdminPanel() {
    console.log('[AETHER] Admin Cockpit Initializing...');

    setupThemeToggle();
    setupSidebar();

    // Initial Data Load
    await Promise.all([
        refreshDashboard(),
        loadNews(),
        loadUsers(),
        loadComplaints(),
        loadTests(),
        loadClasses()
    ]);
}

// --- Real-Time Engine ---

function setupRealTimeListeners() {
    socket.emit('admin:subscribe');

    // 1. Live Stats
    socket.on('stats:update', (data) => {
        realtimeStats.activeUsers = data.activeUsers;
        updateLiveBadge();
    });

    // 2. Notifications
    socket.on('notification', (data) => {
        showNotification(data.message, 'info');
        // Refresh relevant data
        if (data.type === 'user') loadUsers();
        if (data.type === 'result') loadResults();
    });

    // 3. Urgent Alerts
    socket.on('urgent:complaint', (complaint) => {
        playAlertSound();
        showNotification(`Yangi Shikoyat: ${complaint.user}`, 'error');
        loadComplaints();
    });

    // 4. Content Sync
    socket.on('data:users', (users) => {
        renderUsersTable(users);
        updateDashboardCounters(users.length);
    });
}

function updateLiveBadge() {
    const badge = document.getElementById('activeUsersBadge');
    if (badge) {
        badge.innerText = `${realtimeStats.activeUsers} Online`;
        badge.className = realtimeStats.activeUsers > 0 ? 'badge green blink' : 'badge gray';
    }
}

function playAlertSound() {
    // Subtle beep
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = 800; // Hz
    gain.gain.value = 0.1;
    osc.start();
    setTimeout(() => osc.stop(), 200);
}

// --- UI Logic ---

async function refreshDashboard() {
    try {
        const users = await db.getUsers();
        const tests = await db.getTests();

        // Update Counters
        updateDashboardCounters(users.length, tests.length);

        // Render Charts
        renderDemographicsChart(users);
        renderSubjectsChart(); // Mock data for now
    } catch (e) {
        console.error('Dashboard Error:', e);
    }
}

function updateDashboardCounters(userCount, testCount) {
    if (userCount !== undefined) realtimeStats.totalUsers = userCount;
    if (testCount !== undefined) realtimeStats.totalTests = testCount;
    // Update DOM elements if they exist
}

function renderDemographicsChart(users) {
    const ctx = document.getElementById('studentsChart');
    if (!ctx) return;

    const male = users.filter(u => !u.gender || u.gender === 'male').length; // Mock gender
    const female = users.length - male;

    if (dashboardChart) dashboardChart.destroy();

    dashboardChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Erkaklar', 'Ayollar'],
            datasets: [{
                data: [male, female],
                backgroundColor: ['#3b82f6', '#ec4899'],
                borderWidth: 0
            }]
        },
        options: {
            cutout: '70%',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            }
        }
    });
}

function renderSubjectsChart() {
    const ctx = document.getElementById('subjectsChart');
    if (!ctx) return;

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Matematika', 'Fizika', 'Ingliz tili', 'Ona tili'],
            datasets: [{
                label: 'Score',
                data: [82, 75, 91, 88],
                backgroundColor: '#3b82f6',
                borderRadius: 4
            }]
        },
        options: {
            scales: {
                y: { beginAtZero: true, grid: { display: false } },
                x: { grid: { display: false } }
            },
            plugins: { legend: { display: false } }
        }
    });
}

// --- Generic Loaders & Renderers (Restored from previous version) ---

// News
async function loadNews() {
    const grid = document.getElementById('newsGrid');
    if (grid) grid.innerHTML = '<div class="loading">Yuklanmoqda...</div>';

    try {
        const list = await db.getNews();
        renderNewsGrid(list);
    } catch (error) {
        console.error('Error loading news:', error);
        if (grid) grid.innerHTML = '<div class="error">Xatolik yuz berdi.</div>';
    }
}
function renderNewsGrid(newsList) {
    const grid = document.getElementById('newsGrid');
    if (!grid) return;
    grid.innerHTML = '';

    if (!newsList.length) {
        grid.innerHTML = '<p>Yangiliklar yo\'q</p>';
        return;
    }

    newsList.forEach(n => {
        const card = document.createElement('div');
        card.className = 'news-card';

        const imgDiv = document.createElement('div');
        imgDiv.className = 'news-image';
        imgDiv.innerHTML = '<div style="width:100%;height:100%;background:#eee;"></div>';

        const contentDiv = document.createElement('div');
        contentDiv.className = 'news-content';

        const h3 = document.createElement('h3');
        h3.textContent = SecurityUtils.sanitizeHTML(n.title);

        const p = document.createElement('p');
        p.textContent = SecurityUtils.sanitizeHTML(n.content || '');

        const delBtn = document.createElement('button');
        delBtn.textContent = 'O\'chirish';
        delBtn.style.color = 'red';
        delBtn.onclick = () => {
            const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
            deleteNews(n.id, currentUser.token);
        };

        contentDiv.appendChild(h3);
        contentDiv.appendChild(p);
        contentDiv.appendChild(delBtn);

        card.appendChild(imgDiv);
        card.appendChild(contentDiv);
        grid.appendChild(card);
    });
}
window.deleteNews = async (id, token) => {
    UI.confirm('O\'chirish', 'Ushbu yangilikni o\'chirishga ishonchingiz komilmi?', async () => {
        await db.deleteNews(id, token);
        loadNews();
        showNotification('Yangilik o\'chirildi', 'success');
    }, null, { confirmStyle: 'danger' });
};
// Complaints
async function loadComplaints() {
    const grid = document.getElementById('complaintsGrid');
    if (grid) grid.innerHTML = '<div class="loading">Yuklanmoqda...</div>';

    try {
        const list = await db.getComplaints();
        grid.innerHTML = '';
        if (!list.length) {
            grid.innerHTML = '<p>Shikoyatlar yo\'q</p>';
            return;
        }

        list.forEach(c => {
            const card = document.createElement('div');
            card.className = 'complaint-card';

            const h4 = document.createElement('h4');
            h4.textContent = SecurityUtils.sanitizeHTML(c.user) + ' ';
            const small = document.createElement('small');
            small.textContent = SecurityUtils.sanitizeHTML(c.type);
            h4.appendChild(small);

            const p = document.createElement('p');
            p.textContent = SecurityUtils.sanitizeHTML(c.text);

            const btn = document.createElement('button');
            btn.textContent = 'Resolve';
            btn.onclick = () => window.deleteComplaint(c.id);

            card.appendChild(h4);
            card.appendChild(p);
            card.appendChild(btn);
            grid.appendChild(card);
        });
    } catch (error) {
        console.error('Error loading complaints:', error);
        if (grid) grid.innerHTML = '<div class="error">Xatolik yuz berdi.</div>';
    }
}
window.deleteComplaint = async (id) => {
    UI.confirm('Homiylikni bekor qilish', 'Ushbu shikoyatni obar olingan (Resolved) deb belgilamoqchimisiz?', async () => {
        const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
        await db.deleteComplaint(id, currentUser.token);
        loadComplaints();
        showNotification('Shikoyat ko\'rib chiqildi', 'success');
    }, null, { confirmStyle: 'primary' });
};

// Tests
async function loadTests() {
    const list = document.getElementById('questionsList');
    if (list) list.innerHTML = '<div class="loading">Yuklanmoqda...</div>';

    try {
        const tests = await db.getTests();
        if (!list) return;
        list.innerHTML = tests.map(t => `
            <div class="question-card" style="cursor: pointer;" onclick="openQuestionEditor('${t.id}')">
                <div class="question-header">
                    <strong id="testTitle_${t.id}"></strong>
                    <span class="badge ${t.status === 'active' ? 'success' : 'warning'}">${t.status}</span>
                </div>
                <p id="testDesc_${t.id}"></p>
                <div class="meta-info" style="margin-top: 10px; font-size: 0.85rem; color: #666;">
                    <span id="testCount_${t.id}"></span>
                    <span style="margin-left: 10px;">✨ Psixologik test</span>
                </div>
                <div class="actions" style="margin-top: 10px; display: flex; justify-content: flex-end; gap: 10px;">
                    <button onclick="event.stopPropagation(); deleteTest('${t.id}')" class="btn-sm btn-danger">O'chirish</button>
                </div>
            </div>
        `).join('');

        // Secure display
        tests.forEach(t => {
            const titleEl = document.getElementById(`testTitle_${t.id}`);
            const descEl = document.getElementById(`testDesc_${t.id}`);
            const countEl = document.getElementById(`testCount_${t.id}`);
            if (titleEl) titleEl.textContent = t.title;
            if (descEl) descEl.textContent = t.description || '';
            if (countEl) countEl.textContent = `📚 ${t.questions ? t.questions.length : 0} ta savol`;
        });
    } catch (error) {
        console.error('Error loading tests:', error);
        if (list) list.innerHTML = '<div class="error">Xatolik yuz berdi.</div>';
    }
}
window.deleteTest = async (id) => {
    UI.confirm('O\'chirish', 'Ushbu testni o\'chirishga ishonchingiz komilmi?', async () => {
        const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
        await db.deleteTest(id, currentUser.token);
        loadTests();
        showNotification('Test o\'chirildi', 'success');
    }, null, { confirmStyle: 'danger' });
};

// Classes
async function loadClasses() {
    // Placeholder for classes logic if needed
}

// Users
async function loadUsers() {
    const tbody = document.getElementById('usersTableBody');
    if (tbody) tbody.innerHTML = '<tr><td colspan="6" style="text-align:center">Yuklanmoqda...</td></tr>';

    try {
        const users = await db.getUsers();
        renderUsersTable(users);
    } catch (error) {
        console.error('Error loading users:', error);
        if (tbody) tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:red">Xatolik yuz berdi.</td></tr>';
    }
}
function renderUsersTable(users) {
    const tbody = document.getElementById('usersTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    users.forEach((u, i) => {
        const tr = document.createElement('tr');

        const tdIndex = document.createElement('td');
        tdIndex.textContent = i + 1;

        const tdName = document.createElement('td');
        tdName.textContent = `${u.name} ${u.family || ''}`;

        const tdClass = document.createElement('td');
        tdClass.textContent = u.class || '-';

        const tdEmail = document.createElement('td');
        tdEmail.textContent = u.email;

        const tdDate = document.createElement('td');
        tdDate.textContent = new Date(u.registeredAt).toLocaleDateString();

        const tdActions = document.createElement('td');
        const delBtn = document.createElement('button');
        delBtn.textContent = '🗑️';
        delBtn.onclick = () => deleteUser(u.id);
        tdActions.appendChild(delBtn);

        tr.appendChild(tdIndex);
        tr.appendChild(tdName);
        tr.appendChild(tdClass);
        tr.appendChild(tdEmail);
        tr.appendChild(tdDate);
        tr.appendChild(tdActions);

        tbody.appendChild(tr);
    });
}
window.deleteUser = async (id) => {
    UI.confirm('O\'chirish', 'Ushbu foydalanuvchini o\'chirishga ishonchingiz komilmi?', async () => {
        const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
        await db.deleteUser(id, currentUser.token);
        loadUsers();
        showNotification('Foydalanuvchi o\'chirildi', 'success');
    }, null, { confirmStyle: 'danger' });
};

window.addUser = () => {
    UI.prompt('Yangi foydalanuvchi', 'Foydalanuvchi ismini kiriting:', '', (name) => {
        if (!name) return;
        UI.prompt('Yangi foydalanuvchi', 'Foydalanuvchi familiyasini kiriting:', '', (family) => {
            UI.prompt('Yangi foydalanuvchi', 'Email kiriting:', '', (email) => {
                UI.prompt('Yangi foydalanuvchi', 'Parol kiriting:', '123456', async (password) => {
                    try {
                        await db.addUser({
                            name,
                            family,
                            email,
                            password,
                            role: 'user',
                            class: 'Noma\'lum'
                        });
                        loadUsers();
                        showNotification('Foydalanuvchi muvaffaqiyatli qo\'shildi', 'success');
                    } catch (e) {
                        showNotification(e.message, 'error');
                    }
                });
            });
        });
    });
};

window.addNews = () => {
    UI.prompt('Yangi yangilik', 'Sarlavhani kiriting:', '', (title) => {
        if (!title) return;
        UI.prompt('Yangi yangilik', 'Batafsil ma\'lumotni kiriting:', '', async (content) => {
            if (!content) return;
            try {
                const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
                await db.addNews({ title, content }, currentUser.token);
                loadNews();
                showNotification('Yangilik qo\'shildi', 'success');
            } catch (e) {
                showNotification(e.message, 'error');
            }
        });
    });
};

window.addTest = () => {
    UI.prompt('Yangi test', 'Test sarlavhasini kiriting:', '', (title) => {
        if (!title) return;
        UI.prompt('Yangi test', 'Tavsifni kiriting:', '', async (description) => {
            if (!description) return;
            try {
                const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
                await db.addTest({ title, description, questions: [] }, currentUser.token);
                loadTests();
                showNotification('Test muvaffaqiyatli qo\'shildi', 'success');
            } catch (e) {
                showNotification(e.message, 'error');
            }
        });
    });
};
