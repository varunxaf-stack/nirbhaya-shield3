// Main app.js for PWA initialization
document.addEventListener('DOMContentLoaded', () => {
    // Register Service Worker for PWA functionality
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('✓ Service Worker registered successfully');
            })
            .catch(error => {
                console.warn('Service Worker registration failed:', error);
            });
    }

    // Request persistent storage permission
    if (navigator.storage && navigator.storage.persist) {
        navigator.storage.persist().then(persistent => {
            if (persistent) {
                console.log('✓ Persistent storage granted');
            }
        });
    }

    // Request notification permission
    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission().then(permission => {
            if (permission === 'granted') {
                console.log('✓ Notification permission granted');
            }
        });
    }
});

// Global logout handler
async function logout() {
    try {
        await fetch('/api/auth/logout', { method: 'POST' });
        window.location.href = '/login';
    } catch (err) {
        console.error('Logout error:', err);
        window.location.href = '/login';
    }
}
