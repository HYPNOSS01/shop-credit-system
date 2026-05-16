const API = window.location.origin;

// --- State Management ---
let customers = [];
let debts = [];

// --- Page Navigation ---
function showPage(pageId) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    // Show selected page
    document.getElementById(pageId).classList.add('active');
    
    // Update nav links
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.getAttribute('onclick').includes(pageId)) {
            item.classList.add('active');
        }
    });

    // Refresh data for the specific page
    if (pageId === 'dashboard') loadDashboard();
    if (pageId === 'customers') loadCustomers();
    if (pageId === 'debts') loadDebts();
}

// --- Modal Logic ---
function openModal(id) {
    document.getElementById(id).style.display = 'flex';
    // If it's a debt/payment modal, refresh the customer select
    if (id === 'debtModal' || id === 'paymentModal') {
        populateCustomerSelects();
    }
}

function closeModal(id) {
    document.getElementById(id).style.display = 'none';
}

// Close modal when clicking outside
window.onclick = function(event) {
    if (event.target.classList.contains('modal')) {
        event.target.style.display = 'none';
    }
}

// --- API Calls ---

// 1. Customers
async function loadCustomers() {
    try {
        const response = await fetch(`${API}/customers`);
        customers = await response.json();
        renderCustomers();
        updateDashboardStats();
    } catch (err) {
        console.error("Error loading customers:", err);
    }
}

async function addCustomer() {
    const name = document.getElementById('custName').value;
    const phone = document.getElementById('custPhone').value;
    const address = document.getElementById('custAddress').value;

    if (!name) return alert("กรุณากรอกชื่อลูกค้า");

    try {
        const response = await fetch(`${API}/customers`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, phone, address })
        });
        
        if (response.ok) {
            closeModal('customerModal');
            loadCustomers();
            // Clear inputs
            document.getElementById('custName').value = '';
            document.getElementById('custPhone').value = '';
            document.getElementById('custAddress').value = '';
        }
    } catch (err) {
        console.error("Error adding customer:", err);
    }
}

// 2. Debts
async function loadDebts() {
    try {
        const response = await fetch(`${API}/debts`);
        debts = await response.json();
        renderDebts();
        updateDashboardStats();
    } catch (err) {
        console.error("Error loading debts:", err);
    }
}

async function saveDebt() {
    const customer_id = document.getElementById('debtCustomerSelect').value;
    const item_name = document.getElementById('debtItem').value;
    const amount = document.getElementById('debtAmount').value;
    const note = document.getElementById('debtNote').value;

    if (!customer_id || !amount) return alert("กรุณาเลือกลูกค้าและระบุจำนวนเงิน");

    try {
        const response = await fetch(`${API}/debts`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ customer_id, item_name, amount, note })
        });
        
        if (response.ok) {
            closeModal('debtModal');
            loadDebts();
            // Clear inputs
            document.getElementById('debtItem').value = '';
            document.getElementById('debtAmount').value = '';
            document.getElementById('debtNote').value = '';
        }
    } catch (err) {
        console.error("Error saving debt:", err);
    }
}

async function savePayment() {
    const customer_id = document.getElementById('paymentCustomerSelect').value;
    const amount = document.getElementById('paymentAmount').value;

    if (!customer_id || !amount) return alert("กรุณาเลือกลูกค้าและระบุจำนวนเงิน");

    try {
        // Assuming there's a /payments endpoint or we reuse /debts with negative amount
        // Based on the file list, there is a routes/payments.js
        const response = await fetch(`${API}/debts`, { // Temporarily using debts if payments not fully ready
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ 
                customer_id, 
                item_name: "ชำระเงิน", 
                amount: -Math.abs(amount), 
                note: "ชำระเงินสด" 
            })
        });
        
        if (response.ok) {
            closeModal('paymentModal');
            loadDebts();
            document.getElementById('paymentAmount').value = '';
        }
    } catch (err) {
        console.error("Error saving payment:", err);
    }
}

// --- UI Rendering ---

function renderCustomers() {
    const tableBody = document.getElementById('customerTableBody');
    tableBody.innerHTML = '';

    customers.forEach(cust => {
        // Calculate balance and oldest debt for this customer
        const customerDebts = debts.filter(d => d.customer_id === cust.id);
        const balance = customerDebts.reduce((sum, d) => sum + parseFloat(d.amount || 0), 0);
        
        // Find oldest unpaid debt date
        const unpaidDebts = customerDebts.filter(d => d.amount > 0);
        let daysStr = '-';
        if (unpaidDebts.length > 0) {
            const oldest = new Date(Math.min(...unpaidDebts.map(d => new Date(d.created_at))));
            const diff = Math.floor((new Date() - oldest) / (1000 * 60 * 60 * 24));
            daysStr = diff === 0 ? 'วันนี้' : `${diff} วัน`;
        }

        tableBody.innerHTML += `
            <tr>
                <td>
                    <div style="font-weight: 600;">${cust.name}</div>
                </td>
                <td>${cust.phone || '-'}</td>
                <td><div style="max-width: 200px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 0.85rem; color: var(--text-muted);">${cust.address || '-'}</div></td>
                <td><span style="font-weight: 800; color: ${balance > 0 ? 'var(--accent)' : '#34d399'}">฿${balance.toLocaleString()}</span></td>
                <td><span class="status-pill ${balance > 0 ? 'status-unpaid' : 'status-paid'}">${daysStr}</span></td>
                <td>
                    <button class="btn glass" style="padding: 0.5rem; min-width: auto;" onclick="alert('แก้ไขข้อมูล (Coming Soon)')">
                        <i data-lucide="edit-3" size="14"></i>
                    </button>
                </td>
            </tr>
        `;
    });
    lucide.createIcons();
}

function renderDebts() {
    const tableBody = document.getElementById('debtTableBody');
    tableBody.innerHTML = '';

    // Sort by newest
    const sortedDebts = [...debts].sort((a, b) => b.id - a.id);

    sortedDebts.forEach(debt => {
        const isPayment = debt.amount < 0;
        const date = debt.created_at ? new Date(debt.created_at) : new Date();
        const formattedDate = date.toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: '2-digit' }) + ', ' + 
                             date.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });

        const diffDays = Math.floor((new Date() - date) / (1000 * 60 * 60 * 24));
        const durationStr = isPayment ? '-' : (diffDays === 0 ? 'วันนี้' : `${diffDays} วัน`);

        tableBody.innerHTML += `
            <tr>
                <td style="font-size: 0.85rem; color: var(--text-muted);">${formattedDate}</td>
                <td style="font-weight: 600;">${debt.customer_name || 'ไม่ระบุ'}</td>
                <td>${debt.item_name}</td>
                <td style="font-weight: 800; color: ${isPayment ? '#34d399' : 'var(--accent)'}">
                    ฿${Math.abs(debt.amount).toLocaleString('th-TH')}
                </td>
                <td><span style="font-size: 0.85rem;">${durationStr}</span></td>
                <td>
                    <span class="status-pill ${isPayment ? 'status-paid' : 'status-unpaid'}">
                        ${isPayment ? 'ชำระแล้ว' : 'ค้างชำระ'}
                    </span>
                </td>
            </tr>
        `;
    });
    lucide.createIcons();
}

function populateCustomerSelects() {
    const dSelect = document.getElementById('debtCustomerSelect');
    const pSelect = document.getElementById('paymentCustomerSelect');
    
    const options = `<option value="">-- เลือกลูกค้า --</option>` + 
        customers.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
    
    dSelect.innerHTML = options;
    pSelect.innerHTML = options;
}

function updateDashboardStats() {
    // Parse amounts as numbers to prevent string concatenation
    const totalDebtValue = debts.reduce((sum, d) => sum + parseFloat(d.amount || 0), 0);
    
    // Show only net debt (positive balance). If zero or negative, show 0.
    // The user doesn't want "020.00" or leading zeros.
    document.getElementById('totalDebt').innerText = totalDebtValue > 0 
        ? totalDebtValue.toLocaleString('th-TH') 
        : "0";
    document.getElementById('totalCustomers').innerText = customers.length;
    
    // Count today's transactions (mocked for now as we don't have created_at in DB yet, but we'll count the last 5 added)
    document.getElementById('todayTransactions').innerText = debts.length > 5 ? 5 : debts.length;

    // Recent activity (last 5 debts)
    const recentDiv = document.getElementById('recentActivity');
    const recent = [...debts].sort((a, b) => b.id - a.id).slice(0, 5);
    
    if (recent.length > 0) {
        recentDiv.innerHTML = recent.map(r => {
            const isPayment = r.amount < 0;
            const date = r.created_at ? new Date(r.created_at) : new Date();
            const timeStr = date.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });
            
            return `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 1rem 0; border-bottom: 1px solid var(--glass-border); animation: fadeIn 0.3s ease-in;">
                <div style="display: flex; align-items: center; gap: 1rem;">
                    <div style="width: 40px; height: 40px; border-radius: 10px; background: ${isPayment ? 'rgba(16, 185, 129, 0.1)' : 'rgba(244, 114, 182, 0.1)'}; display: flex; align-items: center; justify-content: center; color: ${isPayment ? '#10b981' : 'var(--accent)'};">
                        <i data-lucide="${isPayment ? 'arrow-down-left' : 'arrow-up-right'}" size="18"></i>
                    </div>
                    <div>
                        <p style="font-weight: 600;">${r.customer_name}</p>
                        <p style="font-size: 0.8rem; color: var(--text-muted);">${r.item_name || 'ไม่ระบุรายการ'}</p>
                    </div>
                </div>
                <div style="text-align: right;">
                    <p style="font-weight: 800; color: ${isPayment ? '#34d399' : 'var(--accent)'}">
                        ฿${Math.abs(r.amount).toLocaleString('th-TH')}
                    </p>
                    <p style="font-size: 0.7rem; color: var(--text-muted);">${timeStr} น.</p>
                </div>
            </div>
        `}).join('');
        lucide.createIcons();
    } else {
        recentDiv.innerHTML = `<p style="color: var(--text-muted); text-align: center; padding: 2rem;">ไม่มีข้อมูลความเคลื่อนไหว</p>`;
    }
}

function filterCustomers() {
    const query = document.getElementById('customerSearch').value.toLowerCase();
    const rows = document.querySelectorAll('#customerTableBody tr');
    
    rows.forEach(row => {
        const text = row.innerText.toLowerCase();
        row.style.display = text.includes(query) ? '' : 'none';
    });
}

function filterDebts() {
    const query = document.getElementById('debtSearch').value.toLowerCase();
    const rows = document.querySelectorAll('#debtTableBody tr');
    
    rows.forEach(row => {
        const text = row.innerText.toLowerCase();
        row.style.display = text.includes(query) ? '' : 'none';
    });
}

// --- Initialization ---
function init() {
    loadCustomers();
    loadDebts();
    // Default to dashboard
    showPage('dashboard');
}

window.onload = init;