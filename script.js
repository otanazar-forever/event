// EventEase - Core Application
class EventEase {
    constructor() {
        this.events = [];
        this.users = [];
        this.registrations = [];
        this.currentUser = null;
        this.currentEventForRegistration = null;
        this.currentCheckinEvent = null;
        this.init();
    }

    init() {
        this.loadData();
        this.setupEventListeners();
        this.setupNavigation();
        this.setupPreloader();
        this.renderFeaturedEvents();
        this.renderAllEvents();
        this.updateStats();
        this.checkAuthState();
        this.setupDropdown();
    }

    loadData() {
        const storedEvents = localStorage.getItem('eventease_events');
        const storedUsers = localStorage.getItem('eventease_users');
        const storedRegistrations = localStorage.getItem('eventease_registrations');
        
        if (storedEvents) {
            this.events = JSON.parse(storedEvents);
        } else {
            this.events = [
                {
                    id: 1, name: "Tech Conference 2024", category: "Tech",
                    date: "2024-12-15", time: "09:00", location: "Tashkent City",
                    description: "The biggest tech conference of the year featuring industry leaders.",
                    capacity: 500, registered: 234, attended: 156, price: 50,
                    image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80"
                },
                {
                    id: 2, name: "Web Development Workshop", category: "Workshop",
                    date: "2024-12-20", time: "14:00", location: "IT Park",
                    description: "Hands-on workshop covering modern web development with React, Node.js.",
                    capacity: 50, registered: 45, attended: 38, price: 25,
                    image: "https://images.unsplash.com/photo-1591115765373-5207764f72e7?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80"
                },
                {
                    id: 3, name: "Startup Pitch Night", category: "Business",
                    date: "2024-12-18", time: "18:00", location: "Impact Hub",
                    description: "Watch innovative startups pitch their ideas to investors.",
                    capacity: 150, registered: 98, attended: 82, price: 15,
                    image: "https://images.unsplash.com/photo-1556761175-b413da4baf72?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80"
                },
                {
                    id: 4, name: "AI & Machine Learning Summit", category: "Tech",
                    date: "2025-01-10", time: "10:00", location: "Hyatt Regency",
                    description: "Explore the future of AI with experts from Google, Microsoft.",
                    capacity: 300, registered: 187, attended: 0, price: 75,
                    image: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80"
                },
                {
                    id: 5, name: "Design Thinking Workshop", category: "Workshop",
                    date: "2024-12-22", time: "11:00", location: "Creative Hub",
                    description: "Learn design thinking methodologies and apply them to real-world problems.",
                    capacity: 40, registered: 32, attended: 0, price: 30,
                    image: "https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80"
                },
                {
                    id: 6, name: "Networking Mixer", category: "Social",
                    date: "2024-12-28", time: "19:00", location: "Sky Lounge",
                    description: "Connect with professionals from various industries.",
                    capacity: 100, registered: 67, attended: 0, price: 40,
                    image: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80"
                }
            ];
            this.saveEvents();
        }
        
        if (storedUsers) {
            this.users = JSON.parse(storedUsers);
        } else {
            this.users = [{ id: 1, name: "Demo User", email: "demo@eventease.com", password: "demo123" }];
            this.saveUsers();
        }
        
        if (storedRegistrations) {
            this.registrations = JSON.parse(storedRegistrations);
        } else {
            this.registrations = [];
            this.saveRegistrations();
        }
    }

    saveEvents() { localStorage.setItem('eventease_events', JSON.stringify(this.events)); }
    saveUsers() { localStorage.setItem('eventease_users', JSON.stringify(this.users)); }
    saveRegistrations() { localStorage.setItem('eventease_registrations', JSON.stringify(this.registrations)); }

    setupEventListeners() {
        document.getElementById('createEventForm')?.addEventListener('submit', (e) => { e.preventDefault(); this.createEvent(); });
        document.getElementById('registrationForm')?.addEventListener('submit', (e) => { e.preventDefault(); this.registerForEvent(); });
        document.getElementById('loginForm')?.addEventListener('submit', (e) => { e.preventDefault(); this.login(); });
        document.getElementById('registerUserForm')?.addEventListener('submit', (e) => { e.preventDefault(); this.registerUser(); });
        document.getElementById('newsletterForm')?.addEventListener('submit', (e) => { e.preventDefault(); this.showNotification('Subscribed!', 'success'); e.target.reset(); });
        document.getElementById('regTickets')?.addEventListener('change', () => this.updateTotalPrice());
        document.getElementById('searchEvents')?.addEventListener('input', () => this.filterEvents());
        document.getElementById('categoryFilter')?.addEventListener('change', () => this.filterEvents());
        document.getElementById('dateFilter')?.addEventListener('change', () => this.filterEvents());
    }

    setupNavigation() {
        document.querySelectorAll('[data-page]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = link.getAttribute('data-page');
                if (page) this.navigateToPage(page);
            });
        });
        
        window.addEventListener('popstate', (e) => this.showPage(e.state?.page || 'home'));
        window.addEventListener('scroll', () => {
            const navbar = document.getElementById('navbar');
            if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 100);
        });
    }

    setupDropdown() {
        const userBtn = document.getElementById('userBtn');
        const dropdown = document.getElementById('userDropdown');
        if (userBtn && dropdown) {
            userBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                dropdown.classList.toggle('show');
            });
            document.addEventListener('click', () => dropdown.classList.remove('show'));
        }
    }

    setupPreloader() {
        const preloader = document.getElementById('loadingOverlay');
        if (preloader) {
            setTimeout(() => {
                preloader.style.opacity = '0';
                setTimeout(() => preloader.style.display = 'none', 500);
            }, 1500);
        }
    }

    navigateToPage(page) {
        history.pushState({ page }, '', `#${page}`);
        this.showPage(page);
        const mobileMenu = document.getElementById('navLinks');
        if (mobileMenu) mobileMenu.classList.remove('active');
    }

    showPage(page) {
        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        const activePage = document.getElementById(`${page}Page`);
        if (activePage) activePage.classList.add('active');
        else document.getElementById('homePage')?.classList.add('active');
        
        document.querySelectorAll('[data-page]').forEach(link => {
            link.classList.toggle('active', link.getAttribute('data-page') === page);
        });
        
        if (page === 'events') this.renderAllEvents();
        else if (page === 'my-events') this.renderMyEvents();
        else if (page === 'attendance') this.renderAttendance();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    renderFeaturedEvents() {
        const container = document.getElementById('featuredEventsGrid');
        if (container) {
            container.innerHTML = this.events.slice(0, 3).map(e => this.createEventCardHTML(e)).join('');
            this.attachEventCardListeners();
        }
    }

    renderAllEvents() {
        const container = document.getElementById('allEventsGrid');
        if (!container) return;
        
        const search = (document.getElementById('searchEvents')?.value || '').toLowerCase();
        const category = document.getElementById('categoryFilter')?.value || 'all';
        const dateFilter = document.getElementById('dateFilter')?.value || 'all';
        
        let filtered = this.events.filter(event => {
            if (search && !event.name.toLowerCase().includes(search) && !event.description.toLowerCase().includes(search)) return false;
            if (category !== 'all' && event.category !== category) return false;
            if (dateFilter !== 'all') {
                const eventDate = new Date(event.date);
                const today = new Date();
                if (dateFilter === 'today' && eventDate.toDateString() !== today.toDateString()) return false;
                if (dateFilter === 'week') {
                    const weekEnd = new Date(); weekEnd.setDate(today.getDate() + 7);
                    if (eventDate < today || eventDate > weekEnd) return false;
                }
                if (dateFilter === 'month') {
                    const monthEnd = new Date(); monthEnd.setDate(today.getDate() + 30);
                    if (eventDate < today || eventDate > monthEnd) return false;
                }
            }
            return true;
        });
        
        const noMsg = document.getElementById('noEventsMessage');
        if (filtered.length === 0) {
            noMsg?.classList.remove('hidden');
            container.innerHTML = '';
        } else {
            noMsg?.classList.add('hidden');
            container.innerHTML = filtered.map(e => this.createEventCardHTML(e)).join('');
            this.attachEventCardListeners();
        }
    }

    renderMyEvents() {
        const container = document.getElementById('myEventsGrid');
        if (!container) return;
        
        if (!this.currentUser) {
            document.getElementById('noMyEventsMessage')?.classList.remove('hidden');
            container.innerHTML = '';
            return;
        }
        
        const userRegs = this.registrations.filter(r => r.userId === this.currentUser.id);
        const registeredEvents = userRegs.map(reg => this.events.find(e => e.id === reg.eventId)).filter(e => e);
        
        const noMsg = document.getElementById('noMyEventsMessage');
        if (registeredEvents.length === 0) {
            noMsg?.classList.remove('hidden');
            container.innerHTML = '';
        } else {
            noMsg?.classList.add('hidden');
            container.innerHTML = registeredEvents.map(e => this.createEventCardHTML(e, true, userRegs.find(r => r.eventId === e.id))).join('');
            this.attachEventCardListeners();
        }
    }

    renderAttendance() {
        const tbody = document.getElementById('attendanceTableBody');
        if (!tbody) return;
        
        let totalAttended = 0, totalRegistered = 0;
        tbody.innerHTML = this.events.map(event => {
            totalRegistered += event.registered;
            totalAttended += event.attended;
            const rate = event.registered > 0 ? (event.attended / event.registered * 100).toFixed(1) : 0;
            let rateClass = rate >= 70 ? 'rate-high' : rate >= 40 ? 'rate-medium' : 'rate-low';
            return `<tr><td>${event.name}</td><td>${event.date}</td><td>${event.registered}</td><td>${event.attended}</td>
                    <td><span class="attendance-rate ${rateClass}">${rate}%</span></td>
                    <td><button class="checkin-btn" onclick="eventEase.openCheckinModal(${event.id})">Check-in</button></td></tr>`;
        }).join('');
        
        document.getElementById('totalEventsStat').textContent = this.events.length;
        document.getElementById('totalAttendeesStat').textContent = totalAttended;
        document.getElementById('avgAttendanceStat').textContent = totalRegistered > 0 ? (totalAttended / totalRegistered * 100).toFixed(1) + '%' : '0%';
    }

    createEventCardHTML(event, showRegisterBtn = true, registration = null) {
        const isPast = new Date(event.date) < new Date();
        const available = event.capacity - event.registered;
        const isRegistered = registration !== null;
        
        return `
            <div class="event-card" data-event-id="${event.id}">
                <div class="event-card-image">
                    <img src="${event.image || 'https://via.placeholder.com/400x200/6366F1/FFFFFF?text=Event'}" alt="${event.name}">
                    <span class="event-badge">${event.category}</span>
                    <span class="event-price">${event.price > 0 ? `$${event.price}` : 'Free'}</span>
                </div>
                <div class="event-card-content">
                    <h3>${event.name}</h3>
                    <div class="event-date"><i class="fas fa-calendar"></i> ${event.date} at ${event.time}</div>
                    <div class="event-location"><i class="fas fa-map-marker-alt"></i> ${event.location}</div>
                    <p>${event.description.substring(0, 80)}${event.description.length > 80 ? '...' : ''}</p>
                    <div class="event-footer">
                        <div class="event-capacity"><i class="fas fa-users"></i> ${event.registered}/${event.capacity}</div>
                        ${showRegisterBtn && !isPast && available > 0 && !isRegistered ? 
                            `<button class="event-btn" onclick="event.stopPropagation(); eventEase.openRegisterModal(${event.id})">Register Now</button>` : 
                            (isRegistered ? '<span class="registered-badge"><i class="fas fa-check-circle"></i> Registered</span>' : 
                            (isPast ? '<span>Past Event</span>' : '<span>Sold Out</span>'))}
                    </div>
                </div>
            </div>
        `;
    }

    attachEventCardListeners() {
        document.querySelectorAll('.event-card').forEach(card => {
            card.addEventListener('click', (e) => {
                if (!e.target.classList.contains('event-btn')) {
                    this.showEventDetails(parseInt(card.dataset.eventId));
                }
            });
        });
    }

    showEventDetails(eventId) {
        const event = this.events.find(e => e.id === eventId);
        if (!event) return;
        
        const isPast = new Date(event.date) < new Date();
        const available = event.capacity - event.registered;
        const isRegistered = this.currentUser && this.registrations.some(r => r.userId === this.currentUser.id && r.eventId === eventId);
        
        document.getElementById('eventModalContent').innerHTML = `
            <div class="event-modal-content">
                <img src="${event.image || 'https://via.placeholder.com/800x400/6366F1/FFFFFF?text=Event'}" alt="${event.name}" style="width:100%; height:250px; object-fit:cover;">
                <div style="padding:1.5rem">
                    <span class="event-category">${event.category}</span>
                    <h2>${event.name}</h2>
                    <div class="event-details" style="display:grid; grid-template-columns:1fr 1fr; gap:1rem; margin:1rem 0; padding:1rem; background:#f9fafb; border-radius:12px;">
                        <div><i class="fas fa-calendar"></i> ${event.date} at ${event.time}</div>
                        <div><i class="fas fa-map-marker-alt"></i> ${event.location}</div>
                        <div><i class="fas fa-users"></i> ${event.registered}/${event.capacity} attendees</div>
                        <div><i class="fas fa-tag"></i> ${event.price > 0 ? `$${event.price}` : 'Free'}</div>
                    </div>
                    <h3>About this event</h3>
                    <p>${event.description}</p>
                    ${!isPast && available > 0 && !isRegistered ? 
                        `<button class="btn-primary full-width" style="margin-top:1rem" onclick="eventEase.openRegisterModal(${event.id}); closeEventModal()">Register Now</button>` :
                        (isRegistered ? '<div class="registered-message">You are already registered</div>' :
                        (isPast ? '<div>This event has passed</div>' : '<div>Sold Out</div>'))}
                </div>
            </div>
        `;
        document.getElementById('eventModal').style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }

    openRegisterModal(eventId) {
        if (!this.currentUser) {
            this.showNotification('Please login to register', 'info');
            this.showLoginModal();
            return;
        }
        
        const event = this.events.find(e => e.id === eventId);
        if (event) {
            this.currentEventForRegistration = event;
            document.getElementById('registerEventName').textContent = event.name;
            document.getElementById('regTickets').max = Math.min(10, event.capacity - event.registered);
            this.updateTotalPrice();
            document.getElementById('registerModal').style.display = 'flex';
            document.body.style.overflow = 'hidden';
        }
    }

    registerForEvent() {
        const name = document.getElementById('regFullName').value;
        const email = document.getElementById('regEmail').value;
        const phone = document.getElementById('regPhone').value;
        const tickets = parseInt(document.getElementById('regTickets').value);
        
        if (!name || !email || !phone) return this.showNotification('Fill all fields', 'error');
        if (!this.validateEmail(email)) return this.showNotification('Invalid email', 'error');
        if (!this.validatePhone(phone)) return this.showNotification('Invalid phone', 'error');
        
        const event = this.currentEventForRegistration;
        if (!event) return;
        if (tickets > (event.capacity - event.registered)) return this.showNotification('Not enough spots', 'error');
        
        this.registrations.push({
            id: Date.now(), userId: this.currentUser.id, eventId: event.id,
            userName: name, userEmail: email, userPhone: phone, tickets: tickets,
            specialRequests: document.getElementById('regRequests').value,
            registeredAt: new Date().toISOString(), checkedIn: false
        });
        this.saveRegistrations();
        
        event.registered += tickets;
        this.saveEvents();
        
        this.showNotification(`Registered for ${event.name}!`, 'success');
        this.closeRegisterModal();
        this.renderAllEvents();
        this.renderMyEvents();
        this.updateStats();
    }

    createEvent() {
        const name = document.getElementById('eventName').value;
        const category = document.getElementById('eventCategory').value;
        const date = document.getElementById('eventDate').value;
        const time = document.getElementById('eventTime').value;
        const location = document.getElementById('eventLocation').value;
        const description = document.getElementById('eventDescription').value;
        const capacity = parseInt(document.getElementById('eventCapacity').value);
        const price = parseFloat(document.getElementById('eventPrice').value);
        
        if (!name || !category || !date || !time || !location || !description || !capacity) {
            return this.showNotification('Fill all required fields', 'error');
        }
        
        this.events.push({
            id: this.events.length + 1, name, category, date, time, location, description,
            capacity, registered: 0, attended: 0, price: price || 0,
            image: document.getElementById('eventImage').value || null
        });
        this.saveEvents();
        
        this.showNotification('Event created!', 'success');
        this.closeCreateEventModal();
        this.renderAllEvents();
        this.renderFeaturedEvents();
        this.updateStats();
    }

    login() {
        const user = this.users.find(u => u.email === document.getElementById('loginEmail').value && u.password === document.getElementById('loginPassword').value);
        if (user) {
            this.currentUser = user;
            localStorage.setItem('eventease_current_user', JSON.stringify(user));
            this.showNotification(`Welcome ${user.name}!`, 'success');
            this.closeLoginModal();
            this.updateAuthUI();
            this.renderMyEvents();
        } else {
            this.showNotification('Invalid credentials', 'error');
        }
    }

    registerUser() {
        const name = document.getElementById('regUserName').value;
        const email = document.getElementById('regUserEmail').value;
        const password = document.getElementById('regUserPassword').value;
        const confirm = document.getElementById('regUserConfirmPassword').value;
        
        if (!name || !email || !password) return this.showNotification('Fill all fields', 'error');
        if (!this.validateEmail(email)) return this.showNotification('Invalid email', 'error');
        if (password !== confirm) return this.showNotification('Passwords do not match', 'error');
        if (this.users.find(u => u.email === email)) return this.showNotification('Email already registered', 'error');
        
        this.users.push({ id: this.users.length + 1, name, email, password });
        this.saveUsers();
        this.showNotification('Account created! Please login.', 'success');
        this.closeRegisterUserModal();
        this.showLoginModal();
    }

    logout() {
        this.currentUser = null;
        localStorage.removeItem('eventease_current_user');
        this.updateAuthUI();
        this.showNotification('Logged out', 'success');
        this.navigateToPage('home');
    }

    updateAuthUI() {
        const authBtns = document.getElementById('authButtons');
        const userInfo = document.getElementById('userInfo');
        const myEventsLink = document.getElementById('myEventsLink');
        const userNameSpan = document.getElementById('userName');
        
        if (this.currentUser) {
            authBtns.style.display = 'none';
            userInfo.style.display = 'block';
            myEventsLink.style.display = 'flex';
            userNameSpan.textContent = this.currentUser.name.split(' ')[0];
        } else {
            authBtns.style.display = 'flex';
            userInfo.style.display = 'none';
            myEventsLink.style.display = 'none';
        }
    }

    checkAuthState() {
        const stored = localStorage.getItem('eventease_current_user');
        if (stored) {
            this.currentUser = JSON.parse(stored);
            this.updateAuthUI();
        }
    }

    openCheckinModal(eventId) {
        this.currentCheckinEvent = this.events.find(e => e.id === eventId);
        document.getElementById('checkinModal').style.display = 'flex';
        document.getElementById('checkinEmail').value = '';
        document.body.style.overflow = 'hidden';
    }

    checkinAttendee() {
        const email = document.getElementById('checkinEmail').value;
        if (!email) return this.showNotification('Enter email', 'error');
        
        const reg = this.registrations.find(r => r.userEmail === email && r.eventId === this.currentCheckinEvent.id);
        if (!reg) return this.showNotification('No registration found', 'error');
        if (reg.checkedIn) return this.showNotification('Already checked in', 'info');
        
        reg.checkedIn = true;
        reg.checkedInAt = new Date().toISOString();
        this.saveRegistrations();
        
        this.currentCheckinEvent.attended++;
        this.saveEvents();
        
        this.showNotification(`Checked in ${reg.userName}!`, 'success');
        this.closeCheckinModal();
        this.renderAttendance();
        this.renderAllEvents();
        this.updateStats();
    }

    updateStats() {
        document.getElementById('heroEventCount').textContent = this.events.length;
        const total = this.events.reduce((s, e) => s + e.registered, 0);
        document.getElementById('heroAttendeeCount').textContent = total;
    }

    updateTotalPrice() {
        const tickets = parseInt(document.getElementById('regTickets')?.value || 1);
        const event = this.currentEventForRegistration;
        if (event) {
            const total = event.price * tickets;
            document.getElementById('totalPrice').textContent = total > 0 ? `$${total}` : 'Free';
        }
    }

    filterEvents() { this.renderAllEvents(); }
    validateEmail(email) { return /^[^\s@]+@([^\s@]+\.)+[^\s@]+$/.test(email); }
    validatePhone(phone) { return phone.length >= 9; }

    showNotification(msg, type) {
        const notif = document.createElement('div');
        notif.className = `notification notification-${type}`;
        notif.innerHTML = `<i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i><span>${msg}</span>`;
        document.body.appendChild(notif);
        setTimeout(() => { notif.style.opacity = '0'; setTimeout(() => notif.remove(), 300); }, 3000);
    }

    showLoginModal() { this.showModal('loginModal'); }
    closeLoginModal() { this.hideModal('loginModal'); }
    showRegisterModal() { this.showModal('registerUserModal'); }
    closeRegisterUserModal() { this.hideModal('registerUserModal'); }
    closeRegisterModal() { this.hideModal('registerModal'); this.currentEventForRegistration = null; }
    closeEventModal() { this.hideModal('eventModal'); }
    showCreateEventModal() { this.showModal('createEventModal'); }
    closeCreateEventModal() { this.hideModal('createEventModal'); }
    closeCheckinModal() { this.hideModal('checkinModal'); }
    
    showModal(id) { const m = document.getElementById(id); if(m){ m.style.display='flex'; document.body.style.overflow='hidden'; } }
    hideModal(id) { const m = document.getElementById(id); if(m){ m.style.display='none'; document.body.style.overflow='auto'; } }
}

// Global functions
let eventEase;
function toggleMobileMenu() { document.getElementById('navLinks')?.classList.toggle('active'); }
function navigateToPage(page) { eventEase?.navigateToPage(page); }
function showLoginModal() { eventEase?.showLoginModal(); }
function closeLoginModal() { eventEase?.closeLoginModal(); }
function showRegisterModal() { eventEase?.showRegisterModal(); }
function closeRegisterUserModal() { eventEase?.closeRegisterUserModal(); }
function closeRegisterModal() { eventEase?.closeRegisterModal(); }
function closeEventModal() { eventEase?.closeEventModal(); }
function showCreateEventModal() { eventEase?.showCreateEventModal(); }
function closeCreateEventModal() { eventEase?.closeCreateEventModal(); }
function logout() { eventEase?.logout(); }
function filterEvents() { eventEase?.filterEvents(); }
function switchToRegister() { eventEase?.closeLoginModal(); eventEase?.showRegisterModal(); }
function switchToLogin() { eventEase?.closeRegisterUserModal(); eventEase?.showLoginModal(); }
function checkinAttendee() { eventEase?.checkinAttendee(); }
function closeCheckinModal() { eventEase?.closeCheckinModal(); }

document.addEventListener('DOMContentLoaded', () => { eventEase = new EventEase(); });