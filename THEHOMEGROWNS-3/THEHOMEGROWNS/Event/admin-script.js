const bookingsTableBody = document.getElementById('bookingsTableBody');
const noBookings = document.getElementById('noBookings');
const statusFilter = document.getElementById('statusFilter');
const dateFilter = document.getElementById('dateFilter');
const clearFiltersBtn = document.getElementById('clearFilters');

const pendingCountEl = document.getElementById('pendingCount');
const approvedCountEl = document.getElementById('approvedCount');
const rejectedCountEl = document.getElementById('rejectedCount');
const totalCountEl = document.getElementById('totalCount');

const detailsModal = document.getElementById('detailsModal');
const bookingDetailsContent = document.getElementById('bookingDetailsContent');
const actionButtons = document.getElementById('actionButtons');
const approveBtn = document.getElementById('approveBtn');
const rejectBtn = document.getElementById('rejectBtn');
const closeDetailsBtn = document.getElementById('closeDetailsBtn');

let bookings = JSON.parse(localStorage.getItem('eventBookings')) || {};
let selectedBooking = null;
let selectedDate = null;

function saveBookings() {
    localStorage.setItem('eventBookings', JSON.stringify(bookings));
    renderBookings();
    updateStats();
}

function getAllBookings() {
    let allBookings = [];
    
    for (const [date, dateBookings] of Object.entries(bookings)) {
        dateBookings.forEach(booking => {
            allBookings.push({
                ...booking,
                date: date
            });
        });
    }
    
    allBookings.sort((a, b) => new Date(b.submittedDate) - new Date(a.submittedDate));
    
    return allBookings;
}

function updateStats() {
    const allBookings = getAllBookings();
    
    const pending = allBookings.filter(b => b.status === 'pending').length;
    const approved = allBookings.filter(b => b.status === 'approved').length;
    const rejected = allBookings.filter(b => b.status === 'rejected').length;
    const total = allBookings.length;
    
    pendingCountEl.innerText = pending;
    approvedCountEl.innerText = approved;
    rejectedCountEl.innerText = rejected;
    totalCountEl.innerText = total;
}

function renderBookings() {
    const allBookings = getAllBookings();
    const statusValue = statusFilter.value;
    const dateValue = dateFilter.value;
    
    let filteredBookings = allBookings;
    
    if (statusValue !== 'all') {
        filteredBookings = filteredBookings.filter(b => b.status === statusValue);
    }
    
    if (dateValue) {
        filteredBookings = filteredBookings.filter(b => b.date === dateValue);
    }
    
    bookingsTableBody.innerHTML = '';
    
    if (filteredBookings.length === 0) {
        noBookings.style.display = 'block';
        return;
    }
    
    noBookings.style.display = 'none';
    
    filteredBookings.forEach(booking => {
        const row = document.createElement('tr');
        
        const statusClass = booking.status;
        const statusText = booking.status.charAt(0).toUpperCase() + booking.status.slice(1);
        
        row.innerHTML = `
            <td>#${booking.id}</td>
            <td>${booking.date}</td>
            <td>${booking.start} - ${booking.end}</td>
            <td>${booking.type}</td>
            <td>${booking.pax}</td>
            <td><span class="status-badge ${statusClass}">${statusText}</span></td>
            <td>${booking.submittedDate}</td>
            <td>
                <button class="action-btn btn-view" onclick="viewBooking(${booking.id}, '${booking.date}')">View</button>
                ${booking.status === 'pending' ? `
                    <button class="action-btn btn-approve" onclick="approveBooking(${booking.id}, '${booking.date}')">✓</button>
                    <button class="action-btn btn-reject" onclick="rejectBooking(${booking.id}, '${booking.date}')">✗</button>
                ` : ''}
                <button class="action-btn btn-delete" onclick="deleteBooking(${booking.id}, '${booking.date}')">🗑</button>
            </td>
        `;
        
        bookingsTableBody.appendChild(row);
    });
}

function viewBooking(bookingId, date) {
    const dateBookings = bookings[date];
    const booking = dateBookings.find(b => b.id === bookingId);
    
    if (!booking) return;
    
    selectedBooking = booking;
    selectedDate = date;
    
    const statusClass = booking.status;
    const statusText = booking.status.charAt(0).toUpperCase() + booking.status.slice(1);
    
    bookingDetailsContent.innerHTML = `
        <div class="detail-row">
            <label>Booking ID:</label>
            <span>#${booking.id}</span>
        </div>
        <div class="detail-row">
            <label>Date:</label>
            <span>${booking.date}</span>
        </div>
        <div class="detail-row">
            <label>Time:</label>
            <span>${booking.start} - ${booking.end}</span>
        </div>
        <div class="detail-row">
            <label>Event Type:</label>
            <span>${booking.type}</span>
        </div>
        <div class="detail-row">
            <label>Number of Pax:</label>
            <span>${booking.pax}</span>
        </div>
        <div class="detail-row">
            <label>Description:</label>
            <span>${booking.description || 'No description'}</span>
        </div>
        <div class="detail-row">
            <label>Status:</label>
            <span class="status-badge ${statusClass}">${statusText}</span>
        </div>
        <div class="detail-row">
            <label>Submitted:</label>
            <span>${booking.submittedDate}</span>
        </div>
    `;
    
    if (booking.status === 'pending') {
        actionButtons.style.display = 'flex';
    } else {
        actionButtons.style.display = 'none';
    }
    
    detailsModal.style.display = 'flex';
}

function approveBooking(bookingId, date) {
    if (!confirm('Are you sure you want to approve this booking?')) return;
    
    const dateBookings = bookings[date];
    const booking = dateBookings.find(b => b.id === bookingId);
    
    if (booking) {
        booking.status = 'approved';
        booking.approvedDate = new Date().toLocaleString();
        saveBookings();
        
        alert('Booking approved successfully!');
        detailsModal.style.display = 'none';
    }
}

function rejectBooking(bookingId, date) {
    const reason = prompt('Enter reason for rejection (optional):');
    
    const dateBookings = bookings[date];
    const booking = dateBookings.find(b => b.id === bookingId);
    
    if (booking) {
        booking.status = 'rejected';
        booking.rejectedDate = new Date().toLocaleString();
        booking.rejectionReason = reason || 'No reason provided';
        saveBookings();
        
        alert('Booking rejected!');
        detailsModal.style.display = 'none';
    }
}

function deleteBooking(bookingId, date) {
    if (!confirm('Are you sure you want to delete this booking permanently?')) return;
    
    const dateBookings = bookings[date];
    const bookingIndex = dateBookings.findIndex(b => b.id === bookingId);
    
    if (bookingIndex > -1) {
        dateBookings.splice(bookingIndex, 1);
        
        if (dateBookings.length === 0) {
            delete bookings[date];
        }
        
        saveBookings();
        alert('Booking deleted!');
    }
}

function closeDetailsModal() {
    detailsModal.style.display = 'none';
    selectedBooking = null;
    selectedDate = null;
}

statusFilter.addEventListener('change', renderBookings);
dateFilter.addEventListener('change', renderBookings);

clearFiltersBtn.addEventListener('click', () => {
    statusFilter.value = 'all';
    dateFilter.value = '';
    renderBookings();
});

closeDetailsBtn.addEventListener('click', closeDetailsModal);

window.addEventListener('click', (e) => {
    if (e.target === detailsModal) {
        closeDetailsModal();
    }
});

approveBtn.addEventListener('click', () => {
    if (selectedBooking && selectedDate) {
        approveBooking(selectedBooking.id, selectedDate);
    }
});

rejectBtn.addEventListener('click', () => {
    if (selectedBooking && selectedDate) {
        rejectBooking(selectedBooking.id, selectedDate);
    }
});

window.viewBooking = viewBooking;
window.approveBooking = approveBooking;
window.rejectBooking = rejectBooking;
window.deleteBooking = deleteBooking;
renderBookings();
updateStats();