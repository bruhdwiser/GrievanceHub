/* ============================
   GrievanceHub — Common JavaScript
   API calls, auth, theme, utils
   ============================ */

const API_BASE = 'http://localhost:8080';

// ─── API Helper ───
async function apiCall(endpoint, options = {}) {
    const token = localStorage.getItem('token');
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };

    if (token) {
        headers['Authorization'] = 'Bearer ' + token;
    }

    try {
        const response = await fetch(API_BASE + endpoint, {
            ...options,
            headers
        });

        // Handle 401 — token expired or invalid
        if (response.status === 401) {
            localStorage.clear();
            window.location.href = 'login.html';
            return null;
        }

        // Handle 429 — rate limited
        if (response.status === 429) {
            const data = await response.json();
            showToast('Too many requests. Please wait ' + data.retryAfterSeconds + ' seconds.', 'error');
            return null;
        }

        return response;
    } catch (error) {
        console.error('API Error:', error);
        showToast('Network error. Please check your connection.', 'error');
        return null;
    }
}

// ─── Auth Functions ───
function getUser() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
}

function checkAuth() {
    const user = getUser();
    const token = localStorage.getItem('token');
    if (!user || !token) {
        window.location.href = 'login.html';
        return null;
    }
    return user;
}

function checkRole(requiredRole) {
    const user = checkAuth();
    if (user && user.role !== requiredRole) {
        window.location.href = user.role === 'ADMIN' ? 'admin-dashboard.html' : 'student-dashboard.html';
        return null;
    }
    return user;
}

async function login(username, password) {
    const response = await apiCall('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password })
    });

    if (!response) return null;

    if (response.ok) {
        const data = await response.json();
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify({
            id: data.id,
            username: data.username,
            fullName: data.fullName,
            email: data.email,
            role: data.role
        }));
        return data;
    } else {
        const err = await response.json();
        throw new Error(err.error || 'Invalid username or password');
    }
}

async function register(userData) {
    const response = await apiCall('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(userData)
    });

    if (!response) return null;

    if (response.ok || response.status === 201) {
        return await response.json();
    } else {
        const err = await response.json();
        throw new Error(err.error || 'Registration failed');
    }
}

function logout() {
    localStorage.clear();
    window.location.href = 'login.html';
}

// ─── API Calls ───
async function getCategories() {
    const res = await apiCall('/api/categories');
    if (res && res.ok) return await res.json();
    return [];
}

async function getGrievances() {
    const res = await apiCall('/api/grievances');
    if (res && res.ok) return await res.json();
    return [];
}

async function getMyGrievances(userId) {
    const res = await apiCall('/api/grievances/user/' + userId);
    if (res && res.ok) return await res.json();
    return [];
}

async function getGrievanceById(id) {
    const res = await apiCall('/api/grievances/' + id);
    if (res && res.ok) return await res.json();
    return null;
}

async function createGrievance(data) {
    const res = await apiCall('/api/grievances', {
        method: 'POST',
        body: JSON.stringify(data)
    });
    if (!res) return null;
    if (res.ok || res.status === 201) return await res.json();
    const err = await res.json();
    throw new Error(err.error || 'Failed to create grievance');
}

async function updateGrievanceStatus(grievanceId, data) {
    const res = await apiCall('/api/grievances/' + grievanceId + '/status', {
        method: 'PUT',
        body: JSON.stringify(data)
    });
    if (!res) return null;
    if (res.ok) return await res.json();
    const err = await res.json();
    throw new Error(err.error || 'Failed to update status');
}

async function submitFeedback(data) {
    const res = await apiCall('/api/feedback', {
        method: 'POST',
        body: JSON.stringify(data)
    });
    if (!res) return null;
    if (res.ok || res.status === 201) return await res.json();
    const err = await res.json();
    throw new Error(err.error || 'Failed to submit feedback');
}

// ─── Theme Toggle ───
function initTheme() {
    const saved = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', saved);
    updateThemeIcon(saved);
}

function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
    updateThemeIcon(next);
}

function updateThemeIcon(theme) {
    const btn = document.getElementById('themeToggle');
    if (btn) {
        btn.textContent = theme === 'dark' ? '☀️' : '🌙';
        btn.title = theme === 'dark' ? 'Switch to Day Mode' : 'Switch to Night Mode';
    }
}

// ─── Toast Notification ───
function showToast(message, type = 'info') {
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }

    const icons = { success: '✓', error: '✕', info: 'ℹ' };
    const toast = document.createElement('div');
    toast.className = 'toast ' + type;
    toast.innerHTML = '<span>' + (icons[type] || '') + '</span> ' + message;
    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100px)';
        setTimeout(() => toast.remove(), 300);
    }, 3500);
}

// ─── Utilities ───
function formatDate(dateStr) {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    const day = d.getDate().toString().padStart(2, '0');
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const month = months[d.getMonth()];
    const year = d.getFullYear();
    const hours = d.getHours().toString().padStart(2, '0');
    const mins = d.getMinutes().toString().padStart(2, '0');
    return day + ' ' + month + ' ' + year + ', ' + hours + ':' + mins;
}

function getStatusBadge(status) {
    const s = (status || '').toUpperCase().replace(' ', '_');
    const map = {
        'PENDING': '<span class="badge-status badge-pending">Pending</span>',
        'IN_PROGRESS': '<span class="badge-status badge-in-progress">In Progress</span>',
        'RESOLVED': '<span class="badge-status badge-resolved">Resolved</span>',
        'CLOSED': '<span class="badge-status badge-closed">Closed</span>'
    };
    return map[s] || '<span class="badge-status">' + status + '</span>';
}

function getPriorityBadge(priority) {
    const p = (priority || '').toUpperCase();
    const map = {
        'LOW': '<span class="badge-priority badge-low">Low</span>',
        'MEDIUM': '<span class="badge-priority badge-medium">Medium</span>',
        'HIGH': '<span class="badge-priority badge-high">High</span>'
    };
    return map[p] || '<span class="badge-priority">' + priority + '</span>';
}

function escapeHtml(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

// ─── Setup navbar user info ───
function setupNavbar() {
    const user = getUser();
    if (!user) return;

    const nameEl = document.getElementById('navUserName');
    if (nameEl) {
        nameEl.innerHTML = 'Welcome, <strong>' + escapeHtml(user.fullName) + '</strong>';
    }

    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }
}

// ─── Init on page load ───
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
});
