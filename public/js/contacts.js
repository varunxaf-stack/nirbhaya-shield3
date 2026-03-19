// ============================================
// CONTACTS PAGE FUNCTIONALITY
// ============================================

let contacts = [];
let editingContactId = null;

document.addEventListener('DOMContentLoaded', async () => {
    document.getElementById('logoutBtn').addEventListener('click', logout);
    document.getElementById('addContactBtn').addEventListener('click', () => openContactModal());
    document.getElementById('saveContactBtn').addEventListener('click', saveContact);
    document.getElementById('floatingSosBtn').addEventListener('click', sosQuick);

    await loadContacts();
});

async function loadContacts() {
    try {
        const res = await fetch('/api/contacts');
        const data = await res.json();
        if (data.success) {
            contacts = data.contacts;
            renderContacts();
        }
    } catch (err) {
        console.error('Error loading contacts:', err);
    }
}

function renderContacts() {
    const list = document.getElementById('contactsList');
    
    if (contacts.length === 0) {
        list.innerHTML = '<p class="empty-state">No contacts added yet. Add your trusted contacts to ensure quick response during emergencies.</p>';
        return;
    }

    list.innerHTML = contacts.map(c => `
        <div class="contact-item">
            <div class="contact-name">${c.name}</div>
            <div class="contact-detail">
                <strong>Phone:</strong> ${c.phone}
            </div>
            ${c.email ? `<div class="contact-detail">
                <strong>Email:</strong> ${c.email}
            </div>` : ''}
            <div class="contact-detail">
                <strong>Relation:</strong> ${c.relationship}
            </div>
            <div class="contact-detail">
                <strong>Method:</strong> ${c.alertMethod}
            </div>
            <div class="contact-detail">
                <strong>Priority:</strong> #${c.priority || 99}
            </div>
            <div class="contact-actions">
                <button class="edit-btn" onclick="editContact('${c._id}')">Edit</button>
                <button class="delete-btn" onclick="deleteContact('${c._id}')">Delete</button>
            </div>
        </div>
    `).join('');
}

function openContactModal(contactId = null) {
    editingContactId = contactId;
    const modal = document.getElementById('contactModal');
    const form = document.getElementById('contactForm');

    if (contactId) {
        const contact = contacts.find(c => c._id === contactId);
        document.getElementById('modalTitle').textContent = 'Edit Contact';
        document.getElementById('contactName').value = contact.name;
        document.getElementById('contactPhone').value = contact.phone;
        document.getElementById('contactEmail').value = contact.email || '';
        document.getElementById('contactRelationship').value = contact.relationship;
        document.getElementById('contactMethod').value = contact.alertMethod;
    } else {
        document.getElementById('modalTitle').textContent = 'Add Contact';
        form.reset();
    }

    modal.style.display = 'flex';
}

function closeContactModal() {
    document.getElementById('contactModal').style.display = 'none';
    editingContactId = null;
}

async function saveContact() {
    const name = document.getElementById('contactName').value.trim();
    const phone = document.getElementById('contactPhone').value.trim();
    const email = document.getElementById('contactEmail').value.trim();
    const relationship = document.getElementById('contactRelationship').value;
    const alertMethod = document.getElementById('contactMethod').value;
    const errorDiv = document.getElementById('contactError');

    errorDiv.textContent = '';

    if (!name || !phone) {
        errorDiv.textContent = 'Name and phone are required';
        return;
    }

    try {
        const method = editingContactId ? 'PUT' : 'POST';
        const url = editingContactId ? `/api/contacts/${editingContactId}` : '/api/contacts';

        const res = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, phone, email, relationship, alertMethod })
        });

        const data = await res.json();
        if (data.success) {
            closeContactModal();
            await loadContacts();
            alert(editingContactId ? '✓ Contact updated' : '✓ Contact added');
        } else {
            errorDiv.textContent = data.message || 'Error saving contact';
        }
    } catch (err) {
        errorDiv.textContent = 'Server error: ' + err.message;
    }
}

function editContact(contactId) {
    openContactModal(contactId);
}

async function deleteContact(contactId) {
    if (!confirm('Are you sure you want to delete this contact?')) return;

    try {
        const res = await fetch(`/api/contacts/${contactId}`, { method: 'DELETE' });
        const data = await res.json();
        if (data.success) {
            await loadContacts();
            alert('✓ Contact deleted');
        } else {
            alert('Error: ' + data.message);
        }
    } catch (err) {
        alert('Error: ' + err.message);
    }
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
