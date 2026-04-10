document.addEventListener('DOMContentLoaded', () => {
    loadDashboardData();
    setupEventListeners();
});

function setupEventListeners() {
    // New Client Button
    const newClientBtn = document.querySelector('button.btn-gold');
    if (newClientBtn) {
        newClientBtn.onclick = openClientModal;
    }

    // Form Submission
    const form = document.getElementById('new-client-form');
    if (form) {
        form.onsubmit = handleNewClientSubmit;
    }
}

function openClientModal() {
    document.getElementById('client-modal').classList.remove('hidden');
}

function closeClientModal() {
    document.getElementById('client-modal').classList.add('hidden');
    document.getElementById('new-client-form').reset();
}

async function handleNewClientSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData.entries());

    try {
        const response = await fetch('/api/clients', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        const result = await response.json();
        if (response.ok) {
            closeClientModal();
            loadDashboardData(); // Refresh everything
        } else {
            alert('Error: ' + result.error);
        }
    } catch (error) {
        console.error('Submit error:', error);
        alert('Failed to save client.');
    }
}


function showSection(sectionId) {
    // Hide all sections
    document.querySelectorAll('.admin-section').forEach(section => {
        section.classList.add('hidden');
    });

    // Show the selected section
    document.getElementById(`${sectionId}-section`).classList.remove('hidden');

    // Update nav states
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.textContent.toLowerCase().includes(sectionId)) {
            link.classList.add('active');
        }
    });

    // Update title
    const titles = {
        'dashboard': 'Dashboard Overview',
        'clients': 'Clients Database',
        'bookings': 'Quote Requests',
        'billing': 'Billing & Invoices',
        'settings': 'Settings'
    }
    document.getElementById('section-title').textContent = titles[sectionId];
}

async function loadDashboardData() {
    try {
        console.log('Fetching dashboard data...');
        const clientsRes = await fetch('/api/clients');
        const clients = await clientsRes.json();
        
        const bookingsRes = await fetch('/api/bookings');
        const bookings = await bookingsRes.json();

        const invoicesRes = await fetch('/api/invoices');
        const invoices = await invoicesRes.json();

        console.log(`Synchronization complete: ${clients.length} clients, ${bookings.length} bookings, ${invoices.length} invoices.`);

        // Update stats
        document.getElementById('stat-total-clients').textContent = clients.length;
        document.getElementById('stat-pending-quotes').textContent = bookings.filter(b => b.status === 'PENDING').length;
        
        const revenueMTD = invoices
            .filter(i => i.status === 'PAID')
            .reduce((sum, i) => sum + (i.amount || 0), 0);
        const revenueEl = document.getElementById('stat-revenue-mtd');
        if (revenueEl) revenueEl.textContent = `£${revenueMTD.toFixed(2)}`;

        // Render tables
        renderClientsTable(clients);
        renderBookingsTable(bookings);
        renderInvoicesTable(invoices);
        renderActivity(clients, bookings);

    } catch (error) {
        console.error('Critical Dashboard Error:', error);
    }
}

function renderClientsTable(clients) {
    const tbody = document.getElementById('clients-table-body');
    if (!tbody) return;

    if (!clients || clients.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center text-slate-400 py-8 italic font-serif">Empty database. No fictional clients found.</td></tr>';
        return;
    }

    tbody.innerHTML = clients.map(client => `
        <tr class="hover:bg-slate-50 transition-colors">
            <td class="font-bold text-slate-400">#${client.id}</td>
            <td class="font-semibold">${client.firstName} ${client.lastName}</td>
            <td class="text-slate-500">${client.email}</td>
            <td class="text-slate-500">${client.phone}</td>
            <td class="text-sm font-medium"><span class="text-sage">${client.city}</span>, ${client.postcode}</td>
            <td class="text-xs italic text-slate-400 max-w-xs truncate">${client.notes || '-'}</td>
        </tr>
    `).join('');
}

function renderBookingsTable(bookings) {
    const tbody = document.getElementById('bookings-table-body');
    if (bookings.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center text-slate-400 py-8 italic font-serif">No quote requests yet from the website.</td></tr>';
        return;
    }
    tbody.innerHTML = bookings.map(booking => `
        <tr class="hover:bg-slate-50 transition-colors">
            <td class="text-sm text-slate-500">${new Date(booking.createdAt).toLocaleDateString()}</td>
            <td class="font-semibold">${booking.name}</td>
            <td><span class="px-2 py-1 bg-navy/10 rounded text-[10px] uppercase font-bold text-navy">${booking.serviceType}</span></td>
            <td class="text-slate-600">${booking.frequency}</td>
            <td><span class="status-badge status-${booking.status.toLowerCase()}">${booking.status}</span></td>
            <td>
                <button class="text-gold text-sm font-bold hover:underline" onclick="viewBooking(${booking.id})">Details</button>
            </td>
        </tr>
    `).join('');
}

function renderInvoicesTable(invoices) {
    const tbody = document.getElementById('invoices-table-body');
    if (!tbody) return;
    if (!invoices || invoices.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center text-slate-400 py-8 italic font-serif">No invoices yet.</td></tr>';
        return;
    }
    const statusStyles = {
        'PAID':        'background:#D1FAE5;color:#065F46',
        'OUTSTANDING': 'background:#FEF3C7;color:#92400E',
        'OVERDUE':     'background:#FEE2E2;color:#991B1B',
        'DRAFT':       'background:#F1F5F9;color:#475569',
    };
    tbody.innerHTML = invoices.map(inv => {
        const style = statusStyles[inv.status] || statusStyles['DRAFT'];
        return `
        <tr class="hover:bg-slate-50 transition-colors">
            <td class="font-bold text-navy text-sm">${inv.invoiceRef}</td>
            <td class="font-semibold">${inv.clientName}</td>
            <td class="text-slate-500 text-sm max-w-xs truncate">${inv.description}</td>
            <td class="font-bold">£${Number(inv.amount).toFixed(2)}</td>
            <td class="text-sm text-slate-500">${inv.dueDate}</td>
            <td><span class="status-badge" style="${style}">${inv.status}</span></td>
        </tr>`;
    }).join('');
}

function renderActivity(clients, bookings) {
    const list = document.getElementById('activity-list');
    const combined = [
        ...clients.map(c => ({ ...c, type: 'client', timestamp: new Date(c.createdAt) })),
        ...bookings.map(b => ({ ...b, type: 'booking', timestamp: new Date(b.createdAt) }))
    ].sort((a, b) => b.timestamp - a.timestamp).slice(0, 5);

    if (combined.length === 0) {
        list.innerHTML = '<p class="text-slate-400 italic text-sm">No recent activity.</p>';
        return;
    }

    list.innerHTML = combined.map(item => {
        if (item.type === 'client') {
            return `
                <div class="flex items-center gap-4 p-4 border-b border-slate-100 last:border-0">
                    <div class="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-lg">👤</div>
                    <div>
                        <p class="text-sm text-navy"><strong>${item.firstName} ${item.lastName}</strong> joined the service.</p>
                        <p class="text-xs text-slate-400">${item.timestamp.toLocaleString()}</p>
                    </div>
                </div>
            `;
        } else {
            return `
                <div class="flex items-center gap-4 p-4 border-b border-slate-100 last:border-0">
                    <div class="w-10 h-10 rounded-full bg-gold/10 flex items-center justify-center text-lg">✨</div>
                    <div>
                        <p class="text-sm text-navy">New quote request from <strong>${item.name}</strong>.</p>
                        <p class="text-xs text-slate-400">${item.timestamp.toLocaleString()}</p>
                    </div>
                </div>
            `;
        }
    }).join('');
}

function viewBooking(id) {
    alert('Feature coming soon: Detailed booking view for ID ' + id);
}
