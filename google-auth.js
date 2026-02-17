// Google Authentication Handler

// Tab switching
function switchTab(tab, event) {
    const buttons = document.querySelectorAll('.tab-btn');
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');

    buttons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');

    if (tab === 'login') {
        loginForm.classList.remove('hidden');
        registerForm.classList.add('hidden');
    } else {
        loginForm.classList.add('hidden');
        registerForm.classList.remove('hidden');
    }
}

// Google Sign-In Handler (Demo version)
function handleGoogleSignIn() {
    // Demo: Simulate Google Sign-In
    showNotification('Google orqali kirish...', 'info');

    // Simulate loading
    setTimeout(() => {
        // Create demo Google user
        const googleUser = {
            id: 'google_' + Date.now(),
            name: 'Google',
            family: 'User',
            firstName: 'Google',
            lastName: 'User',
            username: 'google.user',
            email: 'google.user@gmail.com',
            picture: 'https://ui-avatars.com/api/?name=Google+User&background=4285F4&color=fff',
            class: '5',
            school: 'Google Sign-In',
            role: 'student',
            googleAuth: true,
            registeredAt: new Date().toISOString()
        };

        // Save to localStorage
        localStorage.setItem('currentUser', JSON.stringify(googleUser));
        localStorage.setItem('googleUser', JSON.stringify(googleUser));
        localStorage.setItem('lastLoginTime', Date.now().toString()); // Critical for portal.js

        // Save Google credentials
        localStorage.setItem('savedCredentials', JSON.stringify({
            email: googleUser.email,
            googleAuth: true
        }));

        // Save to users list
        const users = JSON.parse(localStorage.getItem('users')) || [];
        const existingIdx = users.findIndex(u => u.email === googleUser.email);

        if (existingIdx === -1) {
            users.push(googleUser);
        } else {
            // Update existing user with Google data
            users[existingIdx] = { ...users[existingIdx], ...googleUser };
        }
        localStorage.setItem('users', JSON.stringify(users));

        showNotification('Google orqali muvaffaqiyatli kirdingiz!', 'success');

        setTimeout(() => {
            window.location.href = 'portal.html';
        }, 1500);
    }, 1500);
}

// Form submissions
document.addEventListener('DOMContentLoaded', function () {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');

    if (loginForm) {
        loginForm.addEventListener('submit', function (e) {
            e.preventDefault();

            const username = document.getElementById('loginUsername').value.trim();
            const password = document.getElementById('loginPassword').value;

            if (!username || !password) {
                showNotification('Barcha maydonlarni to\'ldiring!', 'error');
                return;
            }

            // Call handleLogin from auth.js
            handleLogin(e);
        });
    }

    if (registerForm) {
        registerForm.addEventListener('submit', function (e) {
            e.preventDefault();

            const firstName = document.getElementById('registerFirstName').value.trim();
            const lastName = document.getElementById('registerLastName').value.trim();
            const email = document.getElementById('registerEmail').value.trim();
            const classNum = document.getElementById('registerClass').value;
            const password = document.getElementById('registerPassword').value;

            if (!firstName || !lastName || !email || !classNum || !password) {
                showNotification('Barcha maydonlarni to\'ldiring!', 'error');
                return;
            }

            if (password.length < 8) {
                showNotification('Parol kamida 8 ta belgidan iborat bo\'lishi kerak!', 'error');
                return;
            }

            // Create new user
            const username = email.split('@')[0];
            const newUser = {
                id: Date.now().toString(),
                firstName,
                lastName,
                username,
                email,
                class: classNum,
                school: 'ITMA',
                password,
                role: 'student',
                registeredAt: new Date().toISOString()
            };

            const users = JSON.parse(localStorage.getItem('users')) || [];

            // Check if email exists
            if (users.some(u => u.email === email)) {
                showNotification('Bu email allaqachon ro\'yxatdan o\'tgan!', 'error');
                return;
            }

            users.push(newUser);
            localStorage.setItem('users', JSON.stringify(users));

            showNotification('Ro\'yxatdan o\'tish muvaffaqiyatli!', 'success');

            setTimeout(() => {
                // Switch to login tab
                document.querySelector('.tab-btn').click();
                document.getElementById('loginUsername').value = username;
            }, 1500);
        });
    }
});

// Real Google Sign-In Implementation (for production)
/*
function initGoogleSignIn() {
    google.accounts.id.initialize({
        client_id: 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com',
        callback: handleGoogleCallback,
        auto_select: false,
        cancel_on_tap_outside: true
    });
}

function handleGoogleCallback(response) {
    try {
        // Decode JWT token
        const credential = response.credential;
        const base64Url = credential.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const payload = JSON.parse(window.atob(base64));
        
        // Create user from Google data
        const googleUser = {
            id: payload.sub,
            firstName: payload.given_name || 'Google',
            lastName: payload.family_name || 'User',
            username: payload.email.split('@')[0],
            email: payload.email,
            picture: payload.picture,
            class: '5',
            school: 'Google Sign-In',
            role: 'student',
            googleAuth: true,
            registeredAt: new Date().toISOString()
        };
        
        // Save user
        localStorage.setItem('currentUser', JSON.stringify(googleUser));
        
        const users = JSON.parse(localStorage.getItem('users')) || [];
        const existingUser = users.find(u => u.email === googleUser.email);
        
        if (!existingUser) {
            users.push(googleUser);
            localStorage.setItem('users', JSON.stringify(users));
        }
        
        showNotification(`Xush kelibsiz, ${googleUser.firstName}!`, 'success');
        
        setTimeout(() => {
            window.location.href = 'portal.html';
        }, 1500);
        
    } catch (error) {
        console.error('Google Sign-In error:', error);
        showNotification('Google orqali kirishda xatolik yuz berdi!', 'error');
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    if (typeof google !== 'undefined') {
        initGoogleSignIn();
    }
});
*/
