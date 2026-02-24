// Live Tracking JavaScript
let trackingMap;
let shuttleMarkers = {};
let stopMarkers = [];
let infoWindow;
let showTrafficLayer = false;
let trafficLayer;

// Initialize Tracking Map
function initTrackingMap() {
    const mapElement = document.getElementById('trackingMap');

    trackingMap = new google.maps.Map(mapElement, {
        center: { lat: 6.9271, lng: 79.8612 }, // Adjust as needed
        zoom: 13,
        styles: [
            {
                featureType: 'poi',
                elementType: 'labels',
                stylers: [{ visibility: 'off' }]
            }
        ]
    });

    infoWindow = new google.maps.InfoWindow();
    trafficLayer = new google.maps.TrafficLayer();

    // Load initial data
    loadShuttles();
    loadStops();

    // Update shuttles periodically
    setInterval(loadShuttles, 5000);

    // Listen for real-time updates
    socketClient.onLocationUpdate((data) => {
        updateShuttlePosition(data);
    });
}

// Load Active Shuttles
async function loadShuttles() {
    try {
        const shuttles = await api.getAllActiveLocations();
        
        document.getElementById('shuttleCount').textContent = shuttles.length;
        
        // Update shuttle list
        updateShuttleList(shuttles);
        
        // Update markers
        shuttles.forEach(shuttle => {
            if (!shuttle.currentLocation?.coordinates) return;

            const [lng, lat] = shuttle.currentLocation.coordinates;
            const position = { lat, lng };

            if (shuttleMarkers[shuttle._id]) {
                // Update existing marker
                shuttleMarkers[shuttle._id].marker.setPosition(position);
                shuttleMarkers[shuttle._id].data = shuttle;
            } else {
                // Create new marker
                createShuttleMarker(shuttle, position);
            }

            // Track for real-time updates
            socketClient.trackShuttle(shuttle._id);
        });

    } catch (error) {
        console.error('Error loading shuttles:', error);
    }
}

// Create Shuttle Marker
function createShuttleMarker(shuttle, position) {
    const marker = new google.maps.Marker({
        position,
        map: trackingMap,
        title: shuttle.vehicleNumber,
        icon: {
            path: google.maps.SymbolPath.CIRCLE,
            scale: 12,
            fillColor: '#3498db',
            fillOpacity: 1,
            strokeColor: '#ffffff',
            strokeWeight: 3
        },
        animation: google.maps.Animation.DROP
    });

    // Add click listener
    marker.addListener('click', () => {
        showShuttleInfoWindow(shuttle, marker);
    });

    shuttleMarkers[shuttle._id] = {
        marker,
        data: shuttle
    };
}

// Update Shuttle Position from Real-time Data
function updateShuttlePosition(data) {
    if (!shuttleMarkers[data.shuttleId]) return;

    const position = {
        lat: data.latitude,
        lng: data.longitude
    };

    const markerData = shuttleMarkers[data.shuttleId];
    markerData.marker.setPosition(position);
    
    // Update data
    markerData.data.speed = data.speed;
    markerData.data.heading = data.heading;
}

// Show Shuttle Info Window
function showShuttleInfoWindow(shuttle, marker) {
    const content = `
        <div style="padding: 15px; min-width: 250px;">
            <h3 style="margin: 0 0 15px 0; color: var(--dark-color);">
                <i class="fas fa-bus"></i> ${shuttle.vehicleNumber}
            </h3>
            <div style="margin-bottom: 10px;">
                <strong>Route:</strong> ${shuttle.assignedRoute?.routeName || 'N/A'}
            </div>
            <div style="margin-bottom: 10px;">
                <strong>Driver:</strong> ${
                    shuttle.assignedDriver 
                        ? `${shuttle.assignedDriver.firstName} ${shuttle.assignedDriver.lastName}` 
                        : 'N/A'
                }
            </div>
            <div style="margin-bottom: 10px;">
                <strong>Speed:</strong> <span style="color: var(--primary-color); font-weight: bold;">
                    ${Math.round(shuttle.speed || 0)} km/h
                </span>
            </div>
            <div style="margin-bottom: 10px;">
                <strong>Status:</strong> <span style="color: #27ae60; font-weight: bold; text-transform: capitalize;">
                    ${shuttle.status}
                </span>
            </div>
            <div style="margin-top: 15px;">
                <button onclick="centerOnShuttle('${shuttle._id}')" style="padding: 8px 15px; background: var(--primary-color); color: white; border: none; border-radius: 6px; cursor: pointer;">
                    Center on Map
                </button>
            </div>
        </div>
    `;

    infoWindow.setContent(content);
    infoWindow.open(trackingMap, marker);
}

// Load Bus Stops
async function loadStops() {
    try {
        const stops = await api.getStops();

        stops.forEach(stop => {
            const [lng, lat] = stop.location.coordinates;
            const position = { lat, lng };

            const marker = new google.maps.Marker({
                position,
                map: trackingMap,
                title: stop.name,
                icon: {
                    path: google.maps.SymbolPath.CIRCLE,
                    scale: 8,
                    fillColor: '#2ecc71',
                    fillOpacity: 1,
                    strokeColor: '#ffffff',
                    strokeWeight: 2
                }
            });

            marker.addListener('click', () => {
                infoWindow.setContent(`
                    <div style="padding: 10px;">
                        <h4 style="margin: 0 0 10px 0;">${stop.name}</h4>
                        <p style="margin: 5px 0; color: #666;">${stop.address}</p>
                    </div>
                `);
                infoWindow.open(trackingMap, marker);
            });

            stopMarkers.push(marker);
        });

    } catch (error) {
        console.error('Error loading stops:', error);
    }
}

// Update Shuttle List
function updateShuttleList(shuttles) {
    const container = document.getElementById('shuttleListContainer');
    
    if (shuttles.length === 0) {
        container.innerHTML = '<div style="padding: 15px; text-align: center; color: #999;">No active shuttles</div>';
        return;
    }

    container.innerHTML = shuttles.map(shuttle => `
        <div class="shuttle-list-item" onclick="focusOnShuttle('${shuttle._id}')">
            <div class="shuttle-number">${shuttle.vehicleNumber}</div>
            <div class="shuttle-route">${shuttle.assignedRoute?.routeName || 'No route assigned'}</div>
        </div>
    `).join('');
}

// Focus on Shuttle
function focusOnShuttle(shuttleId) {
    const markerData = shuttleMarkers[shuttleId];
    if (!markerData) return;

    const position = markerData.marker.getPosition();
    trackingMap.setCenter(position);
    trackingMap.setZoom(16);
    
    showShuttleInfoWindow(markerData.data, markerData.marker);

    // Highlight in list
    document.querySelectorAll('.shuttle-list-item').forEach(item => {
        item.classList.remove('active');
    });
    event.target.closest('.shuttle-list-item')?.classList.add('active');
}

// Center on Shuttle (from info window)
function centerOnShuttle(shuttleId) {
    focusOnShuttle(shuttleId);
}

// Center Map
function centerMap() {
    const bounds = new google.maps.LatLngBounds();
    let hasMarkers = false;

    Object.values(shuttleMarkers).forEach(({ marker }) => {
        bounds.extend(marker.getPosition());
        hasMarkers = true;
    });

    if (hasMarkers) {
        trackingMap.fitBounds(bounds);
    } else {
        trackingMap.setCenter({ lat: 6.9271, lng: 79.8612 });
        trackingMap.setZoom(13);
    }
}

// Toggle Traffic Layer
function toggleTraffic() {
    showTrafficLayer = !showTrafficLayer;
    
    if (showTrafficLayer) {
        trafficLayer.setMap(trackingMap);
    } else {
        trafficLayer.setMap(null);
    }
}

// Refresh Shuttles
async function refreshShuttles() {
    const btn = event.target.closest('.control-btn');
    const icon = btn.querySelector('i');
    
    icon.classList.add('fa-spin');
    
    await loadShuttles();
    
    setTimeout(() => {
        icon.classList.remove('fa-spin');
    }, 1000);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    initTrackingMap();
});
