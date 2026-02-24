// API Client
class APIClient {
    constructor() {
        this.baseURL = API_BASE_URL;
        this.token = localStorage.getItem(AUTH_TOKEN_KEY);
    }

    async request(endpoint, options = {}) {
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };

        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }

        try {
            const response = await fetch(`${this.baseURL}${endpoint}`, {
                ...options,
                headers
            });

            if (!response.ok) {
                if (response.status === 401) {
                    this.handleUnauthorized();
                }
                const error = await response.json();
                throw new Error(error.message || 'Request failed');
            }

            return await response.json();
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }

    handleUnauthorized() {
        localStorage.removeItem(AUTH_TOKEN_KEY);
        localStorage.removeItem(USER_DATA_KEY);
        window.location.href = 'login.html';
    }

    // Auth
    async login(email, password) {
        const data = await this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });
        
        this.token = data.token;
        localStorage.setItem(AUTH_TOKEN_KEY, data.token);
        localStorage.setItem(USER_DATA_KEY, JSON.stringify(data));
        
        return data;
    }

    async getProfile() {
        return await this.request('/auth/me');
    }

    // Routes
    async getRoutes() {
        return await this.request('/routes');
    }

    async getRoute(id) {
        return await this.request(`/routes/${id}`);
    }

    async createRoute(data) {
        return await this.request('/routes', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    async updateRoute(id, data) {
        return await this.request(`/routes/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    }

    async deleteRoute(id) {
        return await this.request(`/routes/${id}`, {
            method: 'DELETE'
        });
    }

    // Shuttles
    async getShuttles() {
        return await this.request('/shuttles');
    }

    async getShuttle(id) {
        return await this.request(`/shuttles/${id}`);
    }

    async createShuttle(data) {
        return await this.request('/shuttles', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    async updateShuttle(id, data) {
        return await this.request(`/shuttles/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    }

    async deleteShuttle(id) {
        return await this.request(`/shuttles/${id}`, {
            method: 'DELETE'
        });
    }

    async getActiveShuttles() {
        return await this.request('/shuttles/status/active');
    }

    // Drivers
    async getDrivers() {
        return await this.request('/drivers');
    }

    async getDriver(id) {
        return await this.request(`/drivers/${id}`);
    }

    async updateDriver(id, data) {
        return await this.request(`/drivers/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    }

    async deleteDriver(id) {
        return await this.request(`/drivers/${id}`, {
            method: 'DELETE'
        });
    }

    // Stops
    async getStops() {
        return await this.request('/stops');
    }

    async getStop(id) {
        return await this.request(`/stops/${id}`);
    }

    async createStop(data) {
        return await this.request('/stops', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    async updateStop(id, data) {
        return await this.request(`/stops/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    }

    async deleteStop(id) {
        return await this.request(`/stops/${id}`, {
            method: 'DELETE'
        });
    }

    // Trips
    async getTrips(status = null, date = null) {
        let url = '/trips';
        const params = new URLSearchParams();
        
        if (status) params.append('status', status);
        if (date) params.append('date', date);
        
        if (params.toString()) url += `?${params.toString()}`;
        
        return await this.request(url);
    }

    async getTrip(id) {
        return await this.request(`/trips/${id}`);
    }

    async createTrip(data) {
        return await this.request('/trips', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    async updateTrip(id, data) {
        return await this.request(`/trips/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    }

    async startTrip(id) {
        return await this.request(`/trips/${id}/start`, {
            method: 'PUT'
        });
    }

    async completeTrip(id) {
        return await this.request(`/trips/${id}/complete`, {
            method: 'PUT'
        });
    }

    async getActiveTrips() {
        return await this.request('/trips/status/active');
    }

    // Tracking
    async getAllActiveLocations() {
        return await this.request('/tracking/active');
    }

    async getShuttleCurrentLocation(id) {
        return await this.request(`/tracking/shuttle/${id}/current`);
    }

    async getShuttleTracking(id, startTime = null, endTime = null) {
        let url = `/tracking/shuttle/${id}`;
        const params = new URLSearchParams();
        
        if (startTime) params.append('startTime', startTime);
        if (endTime) params.append('endTime', endTime);
        
        if (params.toString()) url += `?${params.toString()}`;
        
        return await this.request(url);
    }
}

const api = new APIClient();

// Socket.IO Client
class SocketClient {
    constructor() {
        this.socket = null;
    }

    connect() {
        const token = localStorage.getItem(AUTH_TOKEN_KEY);
        
        this.socket = io(SOCKET_URL, {
            auth: { token }
        });

        this.socket.on('connect', () => {
            console.log('Socket connected:', this.socket.id);
        });

        this.socket.on('disconnect', () => {
            console.log('Socket disconnected');
        });

        this.socket.on('connect_error', (error) => {
            console.error('Socket connection error:', error);
        });
    }

    disconnect() {
        if (this.socket) {
            this.socket.disconnect();
        }
    }

    trackShuttle(shuttleId) {
        if (this.socket) {
            this.socket.emit('track_shuttle', shuttleId);
        }
    }

    stopTracking(shuttleId) {
        if (this.socket) {
            this.socket.emit('stop_tracking', shuttleId);
        }
    }

    onLocationUpdate(callback) {
        if (this.socket) {
            this.socket.on('location_update', callback);
        }
    }

    offLocationUpdate() {
        if (this.socket) {
            this.socket.off('location_update');
        }
    }
}

const socketClient = new SocketClient();

// Utility Functions
function formatDate(date) {
    return new Date(date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function formatTime(date) {
    return new Date(date).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
    });
}

function formatDateTime(date) {
    return `${formatDate(date)} ${formatTime(date)}`;
}

function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
    }, 100);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

function confirmAction(message) {
    return confirm(message);
}

function logout() {
    if (confirmAction('Are you sure you want to logout?')) {
        localStorage.removeItem(AUTH_TOKEN_KEY);
        localStorage.removeItem(USER_DATA_KEY);
        socketClient.disconnect();
        window.location.href = 'login.html';
    }
}

// Check authentication
function checkAuth() {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    if (!token && !window.location.href.includes('login.html')) {
        window.location.href = 'login.html';
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    
    // Load user info
    const userData = JSON.parse(localStorage.getItem(USER_DATA_KEY) || '{}');
    const userNameElement = document.getElementById('userName');
    if (userNameElement && userData.firstName) {
        userNameElement.textContent = `${userData.firstName} ${userData.lastName}`;
    }

    // Initialize socket
    if (localStorage.getItem(AUTH_TOKEN_KEY)) {
        socketClient.connect();
    }

    // Sidebar toggle
    const sidebarToggle = document.getElementById('sidebarToggle');
    const sidebar = document.getElementById('sidebar');
    
    if (sidebarToggle && sidebar) {
        sidebarToggle.addEventListener('click', () => {
            sidebar.classList.toggle('collapsed');
        });
    }
});
