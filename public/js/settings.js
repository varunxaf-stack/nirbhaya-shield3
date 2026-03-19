// ============================================
// SETTINGS PAGE FUNCTIONALITY
// ============================================

document.addEventListener('DOMContentLoaded', async () => {
    document.getElementById('logoutBtn').addEventListener('click', logout);
    document.getElementById('saveSettingsBtn').addEventListener('click', saveSettings);
    document.getElementById('setPinBtn').addEventListener('click', setEmergencyPIN);
    document.getElementById('floatingSosBtn').addEventListener('click', sosQuick);
    document.getElementById('deleteAccountBtn').addEventListener('click', () => {
        alert('⚠️ Account deletion not implemented in this demo.\n\nIn production: Would permanently delete all data.');
    });

    await loadSettings();
});

async function loadSettings() {
    try {
        const res = await fetch('/api/settings');
        const data = await res.json();
        if (data.success && data.settings) {
            const s = data.settings;
            document.getElementById('voiceSensitivity').value = s.voiceSensitivity || 0.6;
            document.getElementById('triggerDuration').value = (s.triggerDuration || 10000) / 1000;
            document.getElementById('falseAlarmProtection').checked = s.falseAlarmProtection !== false;
            document.getElementById('enableAutoCall').checked = s.enableAutoCall !== false;
        }
    } catch (err) {
        console.error('Error loading settings:', err);
    }
}

async function saveSettings() {
    const voiceSensitivity = parseFloat(document.getElementById('voiceSensitivity').value);
    const triggerDuration = parseInt(document.getElementById('triggerDuration').value) * 1000;
    const falseAlarmProtection = document.getElementById('falseAlarmProtection').checked;
    const enableAutoCall = document.getElementById('enableAutoCall').checked;

    try {
        const res = await fetch('/api/settings', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                voiceSensitivity,
                triggerDuration,
                falseAlarmProtection,
                enableAutoCall
            })
        });

        const data = await res.json();
        if (data.success) {
            // Update voice engine
            if (window.voiceEngine) {
                voiceEngine.setSettings(
                    voiceSensitivity,
                    triggerDuration,
                    data.settings.distressKeywords
                );
            }
            showSuccessMessage();
        }
    } catch (err) {
        alert('Error saving settings: ' + err.message);
    }
}

async function setEmergencyPIN() {
    const pin = document.getElementById('emergencyPin').value.trim();

    if (!pin || pin.length !== 4 || !/^\d{4}$/.test(pin)) {
        alert('PIN must be exactly 4 digits');
        return;
    }

    try {
        const res = await fetch('/api/settings/emergency-pin', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ pin })
        });

        const data = await res.json();
        if (data.success) {
            document.getElementById('emergencyPin').value = '';
            alert('✓ Emergency PIN set successfully');
        } else {
            alert('Error: ' + data.message);
        }
    } catch (err) {
        alert('Error: ' + err.message);
    }
}

function showSuccessMessage() {
    const msg = document.getElementById('successMsg');
    msg.style.display = 'block';
    setTimeout(() => {
        msg.style.display = 'none';
    }, 3000);
}

async function logout() {
    try {
        await fetch('/api/auth/logout', { method: 'POST' });
        window.location.href = '/login';
    } catch (err) {
        window.location.href = '/login';
    }
}

function sosQuick() {
    // Quick redirect to dashboard to trigger SOS
    window.location.href = '/dashboard?sos=true';
}
