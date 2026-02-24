// Dashboard JavaScript
let map;
let markers = {};
let infoWindow;

// Initialize Dashboard
async function initDashboard() {
    try {
        await Promise.all([
            loadStats(),
            loadActiveTrips(),
            initMap()
        ]);

        // Update data periodically
        setInterval(loadStats, 30000); // Every 30 seconds
        setInterval(loadActiveTrips, 10000); // Every 10 seconds
        setInterval(updateMapMarkers, 5000); // Every 5 seconds

        // Listen for real-time updates
        socketClient.onLocationUpdate((data) => {
            updateShuttleMarker(data);
        });

    } catch (error) {
        console.error('Error initializing dashboard:', error);
        showNotification('Failed to load dashboard data', 'error');
    }
}

// Load Statistics
async function loadStats() {
    try {
        const [shuttles, routes, drivers, trips] = await Promise.all([
            api.getActiveShuttles(),
            api.getRoutes(),
            api.getDrivers(),
            api.getTrips(null, new Date().toISOString().split('T')[0])
        ]);

        document.getElementById('activeShuttles').textContent = shuttles.length;
        document.getElementById('totalRoutes').textContent = routes.length;
        
        const activeDrivers = drivers.filter(d => d.status === 'active' && d.onDuty);
        document.getElementById('activeDrivers').textContent = activeDrivers.length;
        
        document.getElementById('todayTrips').textContent = trips.length;

    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

// Load Active Trips
async function loadActiveTrips() {
    try {
        const trips = await api.getActiveTrips();
        const tbody = document.querySelector('#activeTripsTable tbody');
        
        if (trips.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center">No active trips</td></tr>';
            return;
        }

        tbody.innerHTML = trips.map(trip => `
            <tr>
                <td>${trip.tripNumber}</td>
                <td>${trip.route.routeName}</td>
                <td>${trip.shuttle.vehicleNumber}</td>
                <td>${trip.driver.firstName} ${trip.driver.lastName}</td>
                <td><span class="status-badge status-${trip.status}">${trip.status}</span></td>
                <td>${trip.eta?.nextStop?.estimatedArrival ? formatTime(trip.eta.nextStop.estimatedArrival) : 'N/A'}</td>
            </tr>
        `).join('');

    } catch (error) {
        console.error('Error loading active trips:', error);
    }
}

// Initialize Google Maps
function initMap() {
    const mapElement = document.getElementById('map');
    if (!mapElement) return;

    map = new google.maps.Map(mapElement, {
        center: { lat: 6.9271, lng: 79.8612 }, // Colombo, Sri Lanka (adjust as needed)
        zoom: 12,
        styles: [
            {
                featureType: 'poi',
                elementType: 'labels',
                stylers: [{ visibility: 'off' }]
            }
        ]
    });

    infoWindow = new google.maps.InfoWindow();

    // Load and display active shuttles
    updateMapMarkers();
}

// Update Map Markers
async function updateMapMarkers() {
    if (!map) return;

    try {
        const shuttles = await api.getAllActiveLocations();

        shuttles.forEach(shuttle => {
            if (!shuttle.currentLocation || !shuttle.currentLocation.coordinates) return;

            const [lng, lat] = shuttle.currentLocation.coordinates;
            const position = { lat, lng };

            if (markers[shuttle._id]) {
                // Update existing marker
                markers[shuttle._id].setPosition(position);
            } else {
                // Create new marker
                const marker = new google.maps.Marker({
                    position,
                    map,
                    title: shuttle.vehicleNumber,
                    icon: {
                        path: google.maps.SymbolPath.CIRCLE,
                        scale: 10,
                        fillColor: '#3498db',
                        fillOpacity: 1,
                        strokeColor: '#ffffff',
                        strokeWeight: 2
                    }
                });

                marker.addListener('click', () => {
                    showShuttleInfo(shuttle, marker);
                });

                markers[shuttle._id] = marker;
            }

            // Track shuttle for real-time updates
            socketClient.trackShuttle(shuttle._id);
        });

    } catch (error) {
        console.error('Error updating map markers:', error);
    }
}

// Update Shuttle Marker from Socket
function updateShuttleMarker(data) {
    if (!markers[data.shuttleId]) return;

    const position = {
        lat: data.latitude,
        lng: data.longitude
    };

    markers[data.shuttleId].setPosition(position);
}

// Show Shuttle Info Window
function showShuttleInfo(shuttle, marker) {
    const content = `
        <div style="padding: 10px;">
            <h3 style="margin: 0 0 10px 0;">${shuttle.vehicleNumber}</h3>
            <p style="margin: 5px 0;"><strong>Route:</strong> ${shuttle.assignedRoute?.routeName || 'N/A'}</p>
            <p style="margin: 5px 0;"><strong>Driver:</strong> ${shuttle.assignedDriver ? `${shuttle.assignedDriver.firstName} ${shuttle.assignedDriver.lastName}` : 'N/A'}</p>
            <p style="margin: 5px 0;"><strong>Speed:</strong> ${Math.round(shuttle.speed || 0)} km/h</p>
            <p style="margin: 5px 0;"><strong>Status:</strong> <span style="color: #27ae60; font-weight: bold;">${shuttle.status}</span></p>
        </div>
    `;

    infoWindow.setContent(content);
    infoWindow.open(map, marker);
}

// Initialize dashboard on page load
document.addEventListener('DOMContentLoaded', () => {
    initDashboard();
});
