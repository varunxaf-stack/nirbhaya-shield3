// ============================================
// ALERT HISTORY PAGE FUNCTIONALITY
// ============================================

let alerts = [];

document.addEventListener('DOMContentLoaded', async () => {
    document.getElementById('logoutBtn').addEventListener('click', logout);
    document.getElementById('floatingSosBtn').addEventListener('click', sosQuick);
    await loadAlertHistory();
});

async function loadAlertHistory() {
    try {
        const res = await fetch('/api/sos/history');
        const data = await res.json();
        if (data.success) {
            alerts = data.alerts;
            renderAlerts();
        }
    } catch (err) {
        console.error('Error loading alert history:', err);
    }
}

function renderAlerts() {
    const list = document.getElementById('historyList');

    if (alerts.length === 0) {
        list.innerHTML = '<p class="empty-state">No alerts recorded yet.</p>';
        return;
    }

    list.innerHTML = alerts.map(alert => {
        const date = new Date(alert.timestamp);
        const timeStr = date.toLocaleString();
        const statusBadge = alert.resolved ? 'resolved' : 'triggered';
        const statusText = alert.resolved ? 'Resolved' : 'Triggered';

        return `
            <div class="history-item" onclick="showAlertDetails('${alert._id}')">
                <div class="history-header">
                    <div class="history-time">${timeStr}</div>
                    <div class="history-badge ${statusBadge}">${statusText}</div>
                </div>
                <div class="history-detail">
                    <strong>Reason:</strong> ${alert.triggerReason === 'voice_detection' ? '🎤 Voice Detection' : '🆘 Manual Override'}
                </div>
                <div class="history-detail">
                    <strong>Location:</strong> ${alert.location.latitude.toFixed(4)}, ${alert.location.longitude.toFixed(4)}
                </div>
                <div class="history-detail">
                    <strong>Alerts Sent:</strong> ${alert.alerts.length}
                </div>
            </div>
        `;
    }).join('');
}

function showAlertDetails(alertId) {
    const alert = alerts.find(a => a._id === alertId);
    if (!alert) return;

    const date = new Date(alert.timestamp);
    const mapsLink = `https://maps.google.com/?q=${alert.location.latitude},${alert.location.longitude}`;

    const detailsHtml = `
        <div class="detail-row">
            <span class="detail-label">Triggered At:</span>
            <span class="detail-value">${date.toLocaleString()}</span>
        </div>
        <div class="detail-row">
            <span class="detail-label">Trigger Type:</span>
            <span class="detail-value">${alert.triggerReason === 'voice_detection' ? '🎤 Voice Detection' : '🆘 Manual Override'}</span>
        </div>
        <div class="detail-row">
            <span class="detail-label">Location:</span>
            <span class="detail-value"><a href="${mapsLink}" target="_blank">${alert.location.latitude.toFixed(4)}, ${alert.location.longitude.toFixed(4)}</a></span>
        </div>
        <div class="detail-row">
            <span class="detail-label">Status:</span>
            <span class="detail-value">${alert.resolved ? '✓ Resolved' : '⚠️ Active'}</span>
        </div>
        ${alert.resolvedAt ? `<div class="detail-row">
            <span class="detail-label">Resolved At:</span>
            <span class="detail-value">${new Date(alert.resolvedAt).toLocaleString()}</span>
        </div>` : ''}
        <div class="detail-row">
            <span class="detail-label">Alerts Sent:</span>
            <span class="detail-value">${alert.alerts.length}</span>
        </div>
        <div style="margin-top: var(--spacing-md); padding: var(--spacing-md); background-color: var(--light-gray); border-radius: 6px;">
            <strong>Alert Details:</strong>
            <ul style="margin-top: var(--spacing-sm); padding-left: var(--spacing-lg);">
                ${alert.alerts.map(a => `
                    <li style="margin-bottom: 6px; font-size: 13px;">
                        ${a.type.toUpperCase()} to ${a.recipient} - Sent at ${new Date(a.sentAt).toLocaleTimeString()} ${a.acknowledged ? '✓ Acknowledged' : ''}
                    </li>
                `).join('')}
            </ul>
        </div>
    `;

    document.getElementById('detailsContent').innerHTML = detailsHtml;
    document.getElementById('detailsModal').style.display = 'flex';
}

function closeDetailsModal() {
    document.getElementById('detailsModal').style.display = 'none';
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
