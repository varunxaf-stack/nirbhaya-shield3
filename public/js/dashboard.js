// ============================================
// DASHBOARD FUNCTIONALITY
// ============================================

let currentAlertId = null;
let countdownInterval = null;

document.addEventListener('DOMContentLoaded', async () => {
    // Initialize voice detection
    const initialized = await voiceEngine.initialize();
    if (initialized) {
        voiceEngine.start();
        voiceEngine.onDistressDetected = handleDistressDetected;
    }

    // Load settings
    await loadSettings();

    // Event listeners
    document.getElementById('sosBtn').addEventListener('click', triggerSOS);
    document.getElementById('floatingSosBtn').addEventListener('click', triggerSOS);
    document.getElementById('toggleVoiceBtn').addEventListener('click', toggleVoiceDetection);
    document.getElementById('logoutBtn').addEventListener('click', logout);
    document.getElementById('cancelSosBtn').addEventListener('click', showPINModal);
    document.getElementById('closePinModal').addEventListener('click', closePINModal);
    document.getElementById('submitPinBtn').addEventListener('click', submitPIN);
    document.getElementById('callPoliceBtn').addEventListener('click', () => {
        alert('📞 Calling police (mock)...\n\nIn production: Would initiate emergency call');
        console.log('[CALL] Initiating emergency call to 112');
    });
});

async function loadSettings() {
    try {
        const res = await fetch('/api/settings', { method: 'GET' });
        const data = await res.json();
        if (data.success && data.settings) {
            voiceEngine.setSettings(
                data.settings.voiceSensitivity,
                data.settings.triggerDuration,
                data.settings.distressKeywords
            );
        }
    } catch (err) {
        console.error('Error loading settings:', err);
    }
}

async function handleDistressDetected(event) {
    console.log('🚨 Distress detected:', event);
    updateStatusBadge('alert');
    triggerSOS();
}

async function triggerSOS() {
    // Get location
    let location = { latitude: 28.6139, longitude: 77.2090 }; // Default (Delhi)
    
    try {
        location = await getLocation();
    } catch (err) {
        console.warn('Could not get location:', err);
    }

    // Show emergency banner
    document.getElementById('emergencyBanner').style.display = 'block';

    // Show SOS modal
    document.getElementById('sosModal').style.display = 'flex';
    updateLocationInModal(location);

    // Update alert statuses
    updateAlertStatuses('sent');

    // Start countdown
    startCountdown();

    // Send SOS to backend
    try {
        const res = await fetch('/api/sos/trigger', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ location, triggerReason: 'voice_detection' })
        });

        const data = await res.json();
        if (data.success) {
            currentAlertId = data.alertId;
            console.log('✓ SOS sent to server:', data);

            // Update contact statuses
            updateAlertStatuses('sent');
            
            // Show success checkmarks
            document.querySelectorAll('.alert-item').forEach(item => {
                item.classList.add('sent');
            });
        }
    } catch (err) {
        console.error('Error sending SOS:', err);
    }

    // Stop voice detection when SOS triggered
    voiceEngine.stop();
}

function updateLocationInModal(location) {
    const text = `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`;
    const mapsLink = `https://maps.google.com/?q=${location.latitude},${location.longitude}`;
    document.getElementById('locationText').innerHTML = `<a href="${mapsLink}" target="_blank">${text} 📍</a>`;
}

function updateAlertStatuses(status) {
    const statusMap = {
        'sent': { text: '✓ Alert Sent', class: 'active' },
        'acknowledged': { text: '✓ Acknowledged', class: 'active' },
        'pending': { text: 'Pending...', class: '' }
    };

    document.getElementById('policeStatus').textContent = statusMap[status].text;
    document.getElementById('ambulanceStatus').textContent = statusMap[status].text;
    document.getElementById('contactsStatus').textContent = statusMap[status].text;

    if (status === 'sent' || status === 'acknowledged') {
        document.getElementById('policeStatus').classList.add('active');
        document.getElementById('ambulanceStatus').classList.add('active');
        document.getElementById('contactsStatus').classList.add('active');
    }
}

function startCountdown() {
    let remaining = 60;
    document.getElementById('countdownContainer').style.display = 'block';
    document.getElementById('countdownTimer').textContent = remaining;

    countdownInterval = setInterval(() => {
        remaining--;
        document.getElementById('countdownTimer').textContent = remaining;

        if (remaining <= 0) {
            clearInterval(countdownInterval);
            document.getElementById('countdownContainer').style.display = 'none';
        }
    }, 1000);
}

function updateStatusBadge(status) {
    const badge = document.getElementById('statusBadge');
    badge.className = 'status-badge ' + status;
    
    if (status === 'listening') {
        badge.innerHTML = '<span class="dot"></span> Listening';
    } else if (status === 'alert') {
        badge.innerHTML = '<span class="dot"></span> EMERGENCY';
    }
}

function showPINModal() {
    document.getElementById('pinModal').style.display = 'flex';
}

function closePINModal() {
    document.getElementById('pinModal').style.display = 'none';
    document.getElementById('pinInput').value = '';
    document.getElementById('pinError').textContent = '';
}

async function submitPIN() {
    const pin = document.getElementById('pinInput').value;
    const pinError = document.getElementById('pinError');

    if (!pin || pin.length !== 4) {
        pinError.textContent = 'PIN must be 4 digits';
        return;
    }

    try {
        const res = await fetch('/api/sos/cancel', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ alertId: currentAlertId, pin })
        });

        const data = await res.json();
        if (data.success) {
            closePINModal();
            document.getElementById('sosModal').style.display = 'none';
            document.getElementById('emergencyBanner').style.display = 'none';
            document.getElementById('countdownContainer').style.display = 'none';
            updateStatusBadge('listening');
            voiceEngine.start();
            alert('✓ SOS cancelled successfully');
        } else {
            pinError.textContent = data.message || 'Invalid PIN';
        }
    } catch (err) {
        pinError.textContent = 'Error: ' + err.message;
    }
}

async function toggleVoiceDetection() {
    const btn = document.getElementById('toggleVoiceBtn');
    if (voiceEngine.isListening) {
        voiceEngine.stop();
        btn.textContent = 'Resume Detection';
        document.getElementById('listeningText').textContent = 'Voice detection paused';
    } else {
        voiceEngine.start();
        btn.textContent = 'Pause Detection';
        document.getElementById('listeningText').textContent = 'System listening for distress sounds...';
    }
}

function getLocation() {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
            return reject(new Error('Geolocation not supported'));
        }
        navigator.geolocation.getCurrentPosition(
            pos => resolve({ latitude: pos.coords.latitude, longitude: pos.coords.longitude }),
            err => reject(err),
            { enableHighAccuracy: true, timeout: 8000 }
        );
    });
}

async function logout() {
    try {
        await fetch('/api/auth/logout', { method: 'POST' });
        window.location.href = '/login';
    } catch (err) {
        console.error('Logout error:', err);
        window.location.href = '/login';
    }
}
