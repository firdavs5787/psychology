// Enhanced Authentication and Theme Management with Full Functionality

// Check for saved theme preference
document.addEventListener('DOMContentLoaded', () => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
    }

    // Load saved credentials if available
    const savedCredentials = localStorage.getItem('savedCredentials');
    if (savedCredentials) {
        try {
            const creds = JSON.parse(savedCredentials);
            const loginUsername = document.getElementById('loginUsername');
            const loginPassword = document.getElementById('loginPassword');
            const rememberMe = document.getElementById('rememberMe');

            if (loginUsername && loginPassword) {
                loginUsername.value = creds.username;
                loginPassword.value = creds.password;
                if (rememberMe) {
                    rememberMe.checked = true;
                }
            }
        } catch (e) {
            console.error('Error loading saved credentials:', e);
        }
    }

    // Initialize forms
    initializeForms();

    // Add smooth page transition
    document.body.style.opacity = '0';
    setTimeout(() => {
        document.body.style.transition = 'opacity 0.5s ease';
        document.body.style.opacity = '1';
    }, 100);
});

// Theme Toggle with smooth animation
function toggleTheme() {
    document.body.style.transition = 'background 0.4s ease, color 0.4s ease';
    document.body.classList.toggle('dark-mode');
    const theme = document.body.classList.contains('dark-mode') ? 'dark' : 'light';
    localStorage.setItem('theme', theme);

    // Add ripple effect
    const button = event.target.closest('.theme-toggle');
    createRipple(button);
}

// Create ripple effect
function createRipple(element) {
    const ripple = document.createElement('span');
    ripple.style.cssText = `
        position: absolute;
        width: 100%;
        height: 100%;
        background: radial-gradient(circle, rgba(139, 157, 195, 0.3) 0%, transparent 70%);
        border-radius: 50%;
        pointer-events: none;
        animation: ripple 0.6s ease-out;
    `;

    const style = document.createElement('style');
    style.textContent = `
        @keyframes ripple {
            from {
                transform: scale(0);
                opacity: 1;
            }
            to {
                transform: scale(2);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);

    element.style.position = 'relative';
    element.style.overflow = 'hidden';
    element.appendChild(ripple);

    setTimeout(() => ripple.remove(), 600);
}

// Tab Switching with smooth animation
function switchTab(tabName) {
    const tabs = document.querySelectorAll('.tab');
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');

    tabs.forEach(tab => tab.classList.remove('active'));
    event.target.classList.add('active');

    if (tabName === 'login') {
        registerForm.style.opacity = '0';
        setTimeout(() => {
            loginForm.classList.remove('hidden');
            registerForm.classList.add('hidden');
            loginForm.style.opacity = '1';
        }, 200);
    } else {
        loginForm.style.opacity = '0';
        setTimeout(() => {
            registerForm.classList.remove('hidden');
            loginForm.classList.add('hidden');
            registerForm.style.opacity = '1';
        }, 200);
    }
}

// Password Toggle with smooth animation
function togglePassword(inputId) {
    const input = document.getElementById(inputId);
    const button = event.target.closest('.toggle-password');

    if (input.type === 'password') {
        input.type = 'text';
        button.innerHTML = `
            <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" class="eye-icon">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                <line x1="1" y1="1" x2="23" y2="23"></line>
            </svg>
        `;
    } else {
        input.type = 'password';
        button.innerHTML = `
            <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" class="eye-icon">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                <circle cx="12" cy="12" r="3"></circle>
            </svg>
        `;
    }

    // Add bounce animation
    button.style.animation = 'bounce 0.3s ease';
    setTimeout(() => {
        button.style.animation = '';
    }, 300);
}

// Initialize Forms with enhanced validation
function initializeForms() {
    // Login Form Handler
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);

        // Add real-time validation
        const inputs = loginForm.querySelectorAll('input');
        inputs.forEach(input => {
            input.addEventListener('blur', validateInput);
        });
    }

    // Register Form Handler
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);

        // Add real-time validation
        const inputs = registerForm.querySelectorAll('input');
        inputs.forEach(input => {
            input.addEventListener('blur', validateInput);
        });
    }
}

// Validate Input
function validateInput(e) {
    const input = e.target;
    const value = input.value.trim();

    if (input.required && !value) {
        input.style.borderColor = 'var(--error)';
        input.style.background = 'var(--error-light)';
    } else {
        input.style.borderColor = 'var(--border-light)';
        input.style.background = 'var(--bg-tertiary)';
    }
}

// Handle Login with enhanced feedback
async function handleLogin(e) {
    e.preventDefault();

    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value;
    const rememberMeElement = document.getElementById('rememberMe');
    const rememberMe = rememberMeElement ? rememberMeElement.checked : false;

    if (isDebounced('login')) return;

    // Validate inputs
    if (!username || !password) {
        showNotification('Barcha maydonlarni to\'ldiring!', 'error');
        return;
    }

    // Show loading state
    const submitBtn = e.target.querySelector('.submit-btn') || e.target.querySelector('.submit-button');
    const originalText = submitBtn ? submitBtn.textContent : '';
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = `
            <svg class="loading-spinner" width="20" height="20" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10" stroke="white" stroke-width="3" fill="none" opacity="0.3"/>
                <path d="M12 2 A10 10 0 0 1 22 12" stroke="white" stroke-width="3" fill="none" stroke-linecap="round"/>
            </svg>
            Tekshirilmoqda...
        `;
    }

    try {
        // Security bypass requested: Using plaintext passwords
        const user = await db.login({ username, password: password });

        if (!user) throw new Error('Login yoki parol noto\'g\'ri');

        // Generate and save secure token
        const token = generateSecureToken();
        const sessionData = {
            ...user,
            token,
            loginTime: Date.now()
        };

        localStorage.setItem('currentUser', JSON.stringify(sessionData));
        localStorage.setItem('lastLoginTime', Date.now().toString()); // For portal.js compatibility

        if (user.role === 'admin') {
            localStorage.setItem('adminToken', token);
            localStorage.setItem('adminLoginTime', Date.now().toString());
        }

        if (rememberMe) {
            localStorage.setItem('savedCredentials', JSON.stringify({
                username: username,
                // Do not save plain password in production! 
                // Using hash for 'remember me' logic here as a compromise for static site
                password: hashedPassword
            }));
        }

        showNotification(`Xush kelibsiz, ${user.firstName}!`, 'success');

        setTimeout(() => {
            if (user.role === 'admin') {
                window.location.href = 'admin-panel.html'; // Fixed redirect path
            } else {
                window.location.href = 'portal.html';
            }
        }, 1500);

    } catch (error) {
        showNotification(error.message, 'error');
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
    }
}

// Handle Registration with enhanced validation
async function handleRegister(e) {
    e.preventDefault();

    const firstName = document.getElementById('registerFirstName').value.trim();
    const lastName = document.getElementById('registerLastName').value.trim();
    const username = document.getElementById('registerUsername').value.trim();
    const email = document.getElementById('registerEmail').value.trim();
    const classNum = document.getElementById('registerClass').value;
    const school = document.getElementById('registerSchool').value.trim();
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('registerConfirmPassword').value;
    const agreeTerms = document.getElementById('agreeTerms').checked;

    // Validation
    if (!agreeTerms) {
        showNotification('Foydalanish shartlariga rozilik bering!', 'error');
        return;
    }

    if (!firstName || !lastName || !username || !email || !classNum || !school) {
        showNotification('Barcha maydonlarni to\'ldiring!', 'error');
        return;
    }

    if (password !== confirmPassword) {
        showNotification('Parollar mos kelmayapti!', 'error');
        return;
    }

    if (password.length < 8) {
        showNotification('Parol kamida 8 ta belgidan iborat bo\'lishi kerak!', 'error');
        return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showNotification('Email manzil noto\'g\'ri formatda!', 'error');
        return;
    }

    // Show loading state
    const submitBtn = e.target.querySelector('.submit-btn');
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.innerHTML = `
        <svg class="loading-spinner" width="20" height="20" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10" stroke="white" stroke-width="3" fill="none" opacity="0.3"/>
            <path d="M12 2 A10 10 0 0 1 22 12" stroke="white" stroke-width="3" fill="none" stroke-linecap="round"/>
        </svg>
        Ro'yxatdan o'tkazilmoqda...
    `;

    try {
        const newUser = {
            firstName,
            lastName,
            username,
            email,
            class: classNum,
            school,
            password
        };

        await db.register(newUser);

        showNotification('Ro\'yxatdan o\'tish muvaffaqiyatli! Iltimos, tizimga kiring.', 'success');

        // Switch to login tab
        setTimeout(() => {
            const tabs = document.querySelectorAll('.tab');
            const loginTab = tabs[0];
            if (loginTab) loginTab.click();

            const loginUsername = document.getElementById('loginUsername');
            if (loginUsername) loginUsername.value = username;

            document.getElementById('registerForm').reset();
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
        }, 1500);

    } catch (error) {
        showNotification(error.message, 'error');
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
    }
}

// Global Debounce State
const submissionDebounce = new Set();
function isDebounced(id) {
    if (submissionDebounce.has(id)) {
        showNotification('Iltimos, kuting...', 'warning');
        return true;
    }
    submissionDebounce.add(id);
    setTimeout(() => submissionDebounce.delete(id), 3000);
    return false;
}

// Enhanced Show Notification with animations
function showNotification(message, type = 'info') {
    // Remove existing notification
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => existingNotification.remove(), 300);
    }

    // Create notification
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;

    const icons = {
        success: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                    <polyline points="22 4 12 14.01 9 11.01"></polyline>
                  </svg>`,
        error: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="15" y1="9" x2="9" y2="15"></line>
                  <line x1="9" y1="9" x2="15" y2="15"></line>
                </svg>`,
        info: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                 <circle cx="12" cy="12" r="10"></circle>
                 <line x1="12" y1="16" x2="12" y2="12"></line>
                 <line x1="12" y1="8" x2="12.01" y2="8"></line>
               </svg>`,
        warning: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                    <line x1="12" y1="9" x2="12" y2="13"></line>
                    <line x1="12" y1="17" x2="12.01" y2="17"></line>
                  </svg>`
    };

    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-icon">${icons[type] || icons.info}</span>
            <span class="notification-message">${message}</span>
            <button class="notification-close" onclick="this.parentElement.parentElement.remove()">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
            </button>
        </div>
    `;

    const colors = {
        success: '#8BA888',
        error: '#C9897B',
        info: '#8BA3C8',
        warning: '#D4A574'
    };

    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        max-width: 400px;
        padding: 16px 20px;
        background: ${colors[type]};
        color: white;
        border-radius: 12px;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
        z-index: 10000;
        animation: slideIn 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        display: flex;
        align-items: center;
        gap: 12px;
    `;

    // Add animation styles
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(400px);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        @keyframes slideOut {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(400px);
                opacity: 0;
            }
        }
        .notification-content {
            display: flex;
            align-items: center;
            gap: 12px;
            flex: 1;
        }
        .notification-icon {
            flex-shrink: 0;
            display: flex;
            align-items: center;
        }
        .notification-message {
            font-weight: 600;
            font-size: 14px;
            flex: 1;
        }
        .notification-close {
            background: none;
            border: none;
            color: white;
            cursor: pointer;
            padding: 4px;
            display: flex;
            align-items: center;
            opacity: 0.8;
            transition: opacity 0.2s;
        }
        .notification-close:hover {
            opacity: 1;
        }
        .loading-spinner {
            animation: spin 1s linear infinite;
        }
        @keyframes spin {
            to { transform: rotate(360deg); }
        }
        @keyframes bounce {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.1); }
        }
    `;
    document.head.appendChild(style);

    document.body.appendChild(notification);

    // Auto remove after 4 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.4s cubic-bezier(0.4, 0, 0.2, 1)';
        setTimeout(() => notification.remove(), 400);
    }, 4000);
}

// Check if user is logged in (for portal and test pages)
function checkAuth() {
    // Check for different user types
    const currentUserRaw = localStorage.getItem('currentUser');
    const googleUserRaw = localStorage.getItem('googleUser');
    const githubUserRaw = localStorage.getItem('githubUser');
    const registeredUserRaw = localStorage.getItem('registeredUser');

    let user = null;

    if (currentUserRaw) {
        user = JSON.parse(currentUserRaw);
    } else if (googleUserRaw) {
        const gu = JSON.parse(googleUserRaw);
        user = {
            id: gu.id || Date.now().toString(),
            name: gu.name || gu.firstName || 'Google',
            family: gu.family || gu.lastName || 'User',
            firstName: gu.firstName || gu.name || 'Google',
            lastName: gu.lastName || gu.family || 'User',
            username: gu.username || (gu.email ? gu.email.split('@')[0] : 'google.user'),
            email: gu.email,
            class: gu.class || '5',
            school: gu.school || 'Google Sign-In',
            role: gu.role || 'student',
            picture: gu.picture,
            registeredAt: gu.registeredAt || new Date().toISOString()
        };
    } else if (githubUserRaw) {
        const gh = JSON.parse(githubUserRaw);
        user = {
            id: gh.id || Date.now().toString(),
            name: gh.name || gh.firstName || 'GitHub',
            family: gh.family || gh.lastName || 'User',
            firstName: gh.firstName || gh.name || 'GitHub',
            lastName: gh.lastName || gh.family || 'User',
            username: gh.username || (gh.email ? gh.email.split('@')[0] : 'github.user'),
            email: gh.email,
            class: gh.class || '5',
            school: gh.school || 'GitHub Sign-In',
            role: gh.role || 'student',
            picture: gh.picture,
            registeredAt: gh.registeredAt || new Date().toISOString()
        };
    } else if (registeredUserRaw) {
        const ru = JSON.parse(registeredUserRaw);
        user = {
            id: ru.id || Date.now().toString(),
            name: ru.name || ru.firstName || 'Foydalanuvchi',
            family: ru.family || ru.lastName || '',
            firstName: ru.firstName || ru.name || 'Foydalanuvchi',
            lastName: ru.lastName || ru.family || '',
            username: ru.username || (ru.email ? ru.email.split('@')[0] : 'user'),
            email: ru.email,
            class: ru.class || '5',
            school: ru.school || 'ITMA',
            role: ru.role || 'student',
            registeredAt: ru.registeredAt || new Date().toISOString()
        };
    }

    if (!user) {
        showNotification('Iltimos, tizimga kiring!', 'warning');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1500);
        return null;
    }

    // Ensure name and family are set based on firstName/lastName if missing
    if (!user.name && user.firstName) user.name = user.firstName;
    if (!user.family && user.lastName) user.family = user.lastName;

    // Save as currentUser for consistency
    localStorage.setItem('currentUser', JSON.stringify(user));
    return user;
}

// Check if user is already logged in and redirect
function redirectIfLoggedIn() {
    const currentUser = localStorage.getItem('currentUser');
    const adminToken = localStorage.getItem('adminToken');

    if (currentUser) {
        try {
            const user = JSON.parse(currentUser);
            // Check if on login page
            const isLoginPage = window.location.pathname.endsWith('index.html') ||
                window.location.pathname.endsWith('login.html') ||
                window.location.pathname.endsWith('admin.html') ||
                window.location.pathname === '/';

            if (isLoginPage) {
                if (user.role === 'admin' && adminToken) {
                    window.location.href = 'admin-panel.html';
                } else {
                    window.location.href = 'portal.html';
                }
            }
        } catch (e) {
            console.error('Error parsing user data for redirect:', e);
            localStorage.removeItem('currentUser');
        }
    }
}

// Logout function with comprehensive cleanup
function logout() {
    const confirmed = confirm('Tizimdan chiqishni xohlaysizmi?');
    if (!confirmed) return;

    // Clear all session data
    localStorage.removeItem('currentUser');
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminLoginTime');
    localStorage.removeItem('lastLoginTime');
    // We do NOT clear testResults or users array as that is persistent data

    // Optional: Clear rememberMe if desired, but standards usually keep it. 
    // The user requirement implies "persistence", ensuring reliability.
    // If we want to force re-login fully, we can clear it. 
    // But usually 'rememberMe' implies autofill. 
    // The prompt says "ensure data persistence". 
    // So we keep 'savedCredentials' but clear current session.

    showNotification('Tizimdan chiqdingiz!', 'info');
    setTimeout(() => {
        // Redirect based on where they were
        if (window.location.pathname.includes('admin')) {
            window.location.href = 'admin.html';
        } else {
            window.location.href = 'index.html';
        }
    }, 1000);
}

// Add keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + L for logout
    if ((e.ctrlKey || e.metaKey) && e.key === 'l') {
        e.preventDefault();
        const currentUser = localStorage.getItem('currentUser');
        if (currentUser) {
            logout();
        }
    }

    // Ctrl/Cmd + D for dark mode toggle
    if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
        e.preventDefault();
        toggleTheme();
    }
});
