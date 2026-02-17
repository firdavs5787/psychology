// Enhanced Portal Page Logic with Full Functionality

// Check authentication
function checkAuth() {
    let userJson = localStorage.getItem('currentUser');
    let loginTime = localStorage.getItem('lastLoginTime');
    const now = Date.now();
    const sessionDuration = 24 * 60 * 60 * 1000; // 24 hours

    // Self-healing: Try to recover if currentUser is missing but other keys exist
    if (!userJson) {
        const googleUser = localStorage.getItem('googleUser');
        const registeredUser = localStorage.getItem('registeredUser');
        if (googleUser) {
            userJson = googleUser;
            localStorage.setItem('currentUser', googleUser);
            if (!loginTime) {
                loginTime = Date.now().toString();
                localStorage.setItem('lastLoginTime', loginTime);
            }
        } else if (registeredUser) {
            userJson = registeredUser;
            localStorage.setItem('currentUser', registeredUser);
            if (!loginTime) {
                loginTime = Date.now().toString();
                localStorage.setItem('lastLoginTime', loginTime);
            }
        }
    }

    if (!userJson || !loginTime || (now - parseInt(loginTime)) > sessionDuration) {
        // Clear everything to be safe
        localStorage.removeItem('currentUser');
        localStorage.removeItem('lastLoginTime');
        // Optional: clear others? No, keeps them for next auto-login attempt maybe.

        window.location.href = 'login.html';
        return null;
    }
    return JSON.parse(userJson);
}

document.addEventListener('DOMContentLoaded', () => {
    // Check authentication
    const currentUser = checkAuth();
    if (!currentUser) return;

    // Load User info
    loadUserInfo(currentUser);

    // Load tests
    loadTests(currentUser);

    // Initialize Settings Info
    initSettings(currentUser);

    // Add smooth animations
    addAnimations();
});

// Show Tab
function showTab(tab) {
    const testsGrid = document.getElementById('testsGrid');
    const completedTestsGrid = document.getElementById('completedTestsGrid');

    if (tab === 'active') {
        testsGrid.style.display = 'grid';
        completedTestsGrid.style.display = 'none';
    } else {
        testsGrid.style.display = 'none';
        completedTestsGrid.style.display = 'grid';
    }
}

// Load User Information
function loadUserInfo(user) {
    const userFullName = document.getElementById('userFullName');
    if (userFullName) {
        userFullName.textContent = `${user.name} ${user.family || ''}`;
    }

    // Update Header Profile Pic
    const headerPic = document.getElementById('headerProfilePic');
    const headerPlaceholder = document.querySelector('#userAvatarHeader .placeholder-svg');
    if (user.picture && headerPic) {
        headerPic.src = user.picture;
        headerPic.classList.remove('hidden');
        if (headerPlaceholder) headerPlaceholder.classList.add('hidden');
    }
}

// Global View State
function showView(view) {
    const testsGrid = document.getElementById('testsGrid');
    const settingsView = document.getElementById('settingsView');
    const contentTitle = document.querySelector('.content-title');

    if (view === 'settings') {
        testsGrid.classList.add('hidden');
        settingsView.classList.remove('hidden');
        if (contentTitle) contentTitle.classList.add('hidden');
    } else {
        settingsView.classList.add('hidden');
        testsGrid.classList.remove('hidden');
        if (contentTitle) contentTitle.classList.remove('hidden');
    }
}

// No local sampleTests here - using localStorage['tests'] as source

// Initialize tests in localStorage only if empty
function initializeTests() {
    const tests = localStorage.getItem('tests');
    if (!tests || JSON.parse(tests).length === 0) {
        // Fallback to local-storage-db.js INITIAL_DATA if needed
        // But local-storage-db.js already seeds this on load
        console.log('[Portal] Tests not found, waiting for DB adapter...');
    }
}

// Load Tests
async function loadTests(user) {
    const testsGrid = document.getElementById('testsGrid');
    if (testsGrid) testsGrid.innerHTML = '<div class="loading-state">Testlar yuklanmoqda...</div>';

    try {
        // Ensure data is available
        initializeTests();

        // Load from localStorage as primary source for static site
        let tests = JSON.parse(localStorage.getItem('tests') || '[]');

        // Filter tests by grade
        const userTests = tests.filter(test => {
            if (!test.grade || test.grade === 'Barcha sinflar') return true;

            // Handle ranges or specific classes
            if (test.grade.includes('-')) {
                const range = test.grade.split(' ')[0].split('-');
                const min = parseInt(range[0]);
                const max = parseInt(range[1]);
                const userGrade = parseInt(user.class);
                return userGrade >= min && userGrade <= max;
            }

            // Allow comma-separated or space-separated classes too
            const gradeStr = String(test.grade).toLowerCase();
            const userGradeStr = String(user.class).toLowerCase();
            return gradeStr.includes(userGradeStr);
        });

        if (userTests.length === 0) {
            testsGrid.innerHTML = `
                <div style="grid-column: 1/-1; text-align: center; padding: 60px 20px;">
                    <svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="color: #cbd5e1; margin-bottom: 20px;">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                        <polyline points="14 2 14 8 20 8"></polyline>
                        <line x1="16" y1="13" x2="8" y2="13"></line>
                        <line x1="16" y1="17" x2="8" y2="17"></line>
                        <polyline points="10 9 9 9 8 9"></polyline>
                    </svg>
                    <h2 style="font-size: 24px; font-weight: 700; color: #94a3b8; margin-bottom: 10px;">Hozircha testlar yo'q</h2>
                    <p style="color: #cbd5e1; font-size: 16px;">Sizning sinfingiz uchun testlar tez orada qo'shiladi</p>
                </div>
            `;
            return;
        }

        testsGrid.innerHTML = userTests.map(test => createTestCard(test)).join('');

        // Add staggered animation
        const cards = testsGrid.querySelectorAll('.test-card');
        cards.forEach((card, index) => {
            card.style.animationDelay = `${index * 0.1}s`;
        });
    } catch (error) {
        console.error('Error loading tests:', error);
        if (testsGrid) testsGrid.innerHTML = '<div class="error-state">Xatolik yuz berdi. Sahifani yangilang.</div>';
    }
}

// Helper functions for category titles and descriptions
function getCategoryTitle(category) {
    const titles = {
        'shaxsiyat-tahlili': 'Shaxsiyat tahlili testi',
        'matematika': 'Matematika testi',
        'fizika': 'Fizika testi',
        'kimyo': 'Kimyo testi',
        'biologiya': 'Biologiya testi',
        'tarix': 'Tarix testi',
        'adabiyot': 'Adabiyot testi',
        'geografiya': 'Geografiya testi'
    };
    return titles[category] || `${category.charAt(0).toUpperCase() + category.slice(1)} testi`;
}

function getCategoryDescription(category) {
    const descriptions = {
        'shaxsiyat-tahlili': 'Shaxsiyatingizni chuqur tahlil qilish',
        'matematika': 'Matematika bilimlaringizni sinash',
        'fizika': 'Fizika qonunlarini bilish darajasini tekshirish',
        'kimyo': 'Kimyo fanidan bilimlarni baholash',
        'biologiya': 'Biologiya fanidan bilimlarni tekshirish',
        'tarix': 'Tarixiy voqealarni bilish darajasini aniqlash',
        'adabiyot': 'Adabiyotdan bilim va tahlil qobiliyatini baholash',
        'geografiya': 'Geografiya fanidan bilimlarni tekshirish'
    };
    return descriptions[category] || `${category} fanidan bilimlarni baholash`;
}

// Create Test Card HTML
function createTestCard(test) {
    // Sanitize data for XSS prevention
    const title = SecurityUtils.sanitizeHTML(test.title || 'Nomsiz Test');
    const grade = SecurityUtils.sanitizeHTML(test.grade.includes('sinflar') ? test.grade : test.grade + '-sinf');
    const duration = SecurityUtils.sanitizeHTML(String(test.duration || '0'));
    const qCount = SecurityUtils.sanitizeHTML(String(test.questionCount || '0'));

    return `
        <div class="test-card" onclick="startTest('${test.id}')">
            <div class="test-badge">Faol</div>
            <h3 class="test-title">${title}</h3>
            <div class="test-class">${grade}</div>
            
            <div class="test-meta">
                <div class="meta-item">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="12" r="10"></circle>
                        <polyline points="12 6 12 12 16 14"></polyline>
                    </svg>
                    ${duration} daqiqa
                </div>
                <div class="meta-item">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                        <polyline points="14 2 14 8 20 8"></polyline>
                        <line x1="16" y1="13" x2="8" y2="13"></line>
                        <line x1="16" y1="17" x2="8" y2="17"></line>
                    </svg>
                    ${qCount} savol
                </div>
            </div>
            
            <div class="test-subjects">
                <div class="subjects-label">Fanlar:</div>
                <div class="subject-tags">
                    ${test.categories.map(cat => `<span class="subject-tag">${cat}</span>`).join('')}
                </div>
            </div>
            
            <button class="test-button" onclick="event.stopPropagation(); startTest('${test.id}')">
                <svg viewBox="0 0 24 24" fill="currentColor">
                    <polygon points="5 3 19 12 5 21 5 3"></polygon>
                </svg>
                Testni boshlash
            </button>
        </div>
    `;
}

// Format Date
function formatDate(dateString) {
    const date = new Date(dateString);
    const months = ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun',
        'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr'];

    const day = date.getDate();
    const month = months[date.getMonth()];
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');

    return `${day} ${month}, ${hours}:${minutes}`;
}

// Start Test
// Start Test
async function startTest(testId) {
    try {
        // Load tests from localStorage
        const tests = JSON.parse(localStorage.getItem('tests') || '[]');
        const test = tests.find(t => t.id === testId);

        if (!test) {
            showNotification('Test topilmadi!', 'error');
            return;
        }

        // Show loading
        showNotification('Test yuklanmoqda...', 'info');

        // Store current test in localStorage for test.html to pick up
        localStorage.setItem('currentTest', JSON.stringify(test));

        // Redirect to test page
        setTimeout(() => {
            window.location.href = 'test.html';
        }, 800);

    } catch (error) {
        showNotification('Xatolik yuz berdi', 'error');
        console.error('Start test error:', error);
    }
}

// Animation placeholder - implemented below
function initAnimations() {
    addAnimations();
}

// Load Completed Tests
// Load Completed Tests
async function loadCompletedTests(user) {
    const completedTestsGrid = document.getElementById('completedTestsGrid');

    try {
        const allResults = JSON.parse(localStorage.getItem('testResults') || '[]');
        const testResults = allResults.filter(r => r.userId === user.id);

        if (testResults.length === 0) {
            completedTestsGrid.innerHTML = `
                <div style="grid-column: 1/-1; text-align: center; padding: 60px 20px;">
                    <svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="color: #cbd5e1; margin-bottom: 20px;">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                        <polyline points="14 2 14 8 20 8"></polyline>
                        <line x1="16" y1="13" x2="8" y2="13"></line>
                        <line x1="16" y1="17" x2="8" y2="17"></line>
                        <polyline points="10 9 9 9 8 9"></polyline>
                    </svg>
                    <h2 style="font-size: 24px; font-weight: 700; color: #94a3b8; margin-bottom: 10px;">Hozircha yakunlangan testlar yo'q</h2>
                    <p style="color: #cbd5e1; font-size: 16px;">Test topshiring va natijalarni ko'ring</p>
                </div>
            `;
            return;
        }

        completedTestsGrid.innerHTML = testResults.map((result, index) => `
            <div class="test-card" style="border: 2px solid #10b981;">
                <div class="card-header">
                    <div class="test-info">
                        <h2>${SecurityUtils.sanitizeHTML(result.testTitle)}</h2>
                        <span class="test-grade" style="background-color: #d1fae5; color: #047857;">✓ Yakunlangan</span>
                    </div>
                    <div class="status-badge active">${SecurityUtils.sanitizeHTML(String(result.score))}%</div>
                </div>

                <div class="stats-row">
                    <div class="stat-item">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M9 11l3 3L22 4"></path>
                            <path d="M20 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h11"></path>
                        </svg>
                        ${result.correctAnswers}/${result.totalQuestions}
                    </div>
                    <div class="stat-item">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <circle cx="12" cy="12" r="10"></circle>
                            <polyline points="12 6 12 12 16 14"></polyline>
                        </svg>
                        ${Math.floor(result.timeSpent / 60)} min
                    </div>
                    <div class="stat-item">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                            <line x1="16" y1="2" x2="16" y2="6"></line>
                            <line x1="8" y1="2" x2="8" y2="6"></line>
                            <line x1="3" y1="10" x2="21" y2="10"></line>
                        </svg>
                        ${new Date(result.date || Date.now()).toLocaleDateString('uz-UZ')}
                    </div>
                </div>

                <p class="test-description" style="margin: 16px 0; color: #64748b;">
                    <strong>Natija:</strong> ${result.score >= 85 ? 'A\'lo' : result.score >= 70 ? 'Yaxshi' : 'Qayta tayyorlash tavsiya etiladi'}
                </p>

                <div style="display: flex; gap: 8px;">
                    <button onclick="viewResult('${result.id}')" class="action-btn" style="flex: 1; padding: 12px; background-color: #10b981; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 600;">
                        Batafsil ko'rish
                    </button>
                    <button onclick="deleteResult('${result.id}')" class="action-btn" style="flex: 1; padding: 12px; background-color: #ef4444; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 600;">
                        O'chirish
                    </button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading results:', error);
    }
}

// View Result
function viewResult(resultId) {
    window.location.href = `results.html?id=${resultId}`;
}

// Delete Result
// Delete Result
async function deleteResult(resultId) {
    if (confirm('Bu natijani o\'chirmoqchisiz?')) {
        try {
            const results = JSON.parse(localStorage.getItem('testResults') || '[]');
            const updatedResults = results.filter(r => r.id !== resultId);
            localStorage.setItem('testResults', JSON.stringify(updatedResults));
            location.reload();
        } catch (error) {
            showNotification(error.message, 'error');
        }
    }
}
// Add smooth animations
function addAnimations() {
    // Observe elements for scroll animations
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, {
        threshold: 0.1
    });

    const cards = document.querySelectorAll('.test-card');
    cards.forEach(card => {
        observer.observe(card);
    });
}

// Refresh tests button
async function refreshTests() {
    const currentUser = checkAuth();
    if (!currentUser) return;

    showNotification('Testlar yangilanmoqda...', 'info');

    try {
        await loadTests(currentUser);
        showNotification('Testlar yangilandi!', 'success');
    } catch (error) {
        showNotification('Yangilashda xatolik', 'error');
    }
}

// AI Chat logic is handled by ai-chat.js
// Settings Logic
function initSettings(user) {
    document.getElementById('setFirstName').value = user.name || '';
    document.getElementById('setLastName').value = user.family || '';
    document.getElementById('setEmail').value = user.email || '';
    document.getElementById('currentPassword').value = user.password || '';

    // Load profile pic if exists
    if (user.picture) {
        const pic = document.getElementById('currentProfilePic');
        const placeholder = document.getElementById('profilePlaceholder');
        pic.src = user.picture;
        pic.classList.remove('hidden');
        placeholder.classList.add('hidden');
    }
}

function togglePassVisibility(id) {
    const input = document.getElementById(id);
    input.type = input.type === 'password' ? 'text' : 'password';
}

function previewImage(input) {
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = function (e) {
            const pic = document.getElementById('currentProfilePic');
            const placeholder = document.getElementById('profilePlaceholder');
            pic.src = e.target.result;
            pic.classList.remove('hidden');
            placeholder.classList.add('hidden');

            // Save to currentUser for immediate feedback (will be committed on updateProfile)
            window.tempProfilePic = e.target.result;
        }
        reader.readAsDataURL(input.files[0]);
    }
}

async function updateProfile(e) {
    e.preventDefault();
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    const users = JSON.parse(localStorage.getItem('users') || '[]');

    const updatedUser = {
        ...currentUser,
        name: document.getElementById('setFirstName').value,
        family: document.getElementById('setLastName').value,
        email: document.getElementById('setEmail').value,
        picture: window.tempProfilePic || currentUser.picture
    };

    // Update in users array
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    if (userIndex !== -1) {
        users[userIndex] = updatedUser;
    } else {
        users.push(updatedUser);
    }

    localStorage.setItem('users', JSON.stringify(users));
    localStorage.setItem('currentUser', JSON.stringify(updatedUser));

    showNotification('Profil ma\'lumotlari yangilandi!', 'success');
    loadUserInfo(updatedUser);
}

async function updatePassword(e) {
    e.preventDefault();
    const newPass = document.getElementById('newPassword').value;

    if (newPass.length < 8) {
        showNotification('Yangi parol kamida 8 ta belgidan iborat bo\'lishi kerak!', 'error');
        return;
    }

    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    const users = JSON.parse(localStorage.getItem('users') || '[]');

    currentUser.password = newPass;
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    if (userIndex !== -1) {
        users[userIndex].password = newPass;
    }

    localStorage.setItem('users', JSON.stringify(users));
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    document.getElementById('currentPassword').value = newPass;
    document.getElementById('newPassword').value = '';

    showNotification('Parol muvaffaqiyatli o\'zgartirildi!', 'success');
}
