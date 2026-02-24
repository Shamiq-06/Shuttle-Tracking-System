# API Documentation

Base URL: `http://localhost:5000/api`

## Authentication

All protected endpoints require JWT token in header:
```
Authorization: Bearer <token>
```

### Register Driver
```http
POST /api/auth/register
Content-Type: application/json

{
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "password": "password123",
    "phone": "0771234567",
    "licenseNumber": "DL123456",
    "role": "driver"
}
```

**Response (201)**:
```json
{
    "success": true,
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "data": {
        "_id": "64abc123...",
        "firstName": "John",
        "lastName": "Doe",
        "email": "john@example.com",
        "role": "driver"
    }
}
```

### Login
```http
POST /api/auth/login
Content-Type: application/json

{
    "email": "admin@shuttle.com",
    "password": "admin123"
}
```

**Response (200)**:
```json
{
    "success": true,
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "data": {
        "_id": "64abc123...",
        "firstName": "Admin",
        "lastName": "User",
        "email": "admin@shuttle.com",
        "role": "admin"
    }
}
```

### Get Current User
```http
GET /api/auth/me
Authorization: Bearer <token>
```

## Routes

### Get All Routes
```http
GET /api/routes
```

**Response (200)**:
```json
{
    "success": true,
    "data": [
        {
            "_id": "64abc123...",
            "routeName": "Campus Loop",
            "routeNumber": "R1",
            "stops": [
                {
                    "stop": {
                        "_id": "64def456...",
                        "name": "Main Campus",
                        "location": {
                            "type": "Point",
                            "coordinates": [79.8612, 6.9271]
                        }
                    },
                    "arrivalTime": "08:00",
                    "order": 0
                }
            ],
            "isActive": true
        }
    ]
}
```

### Get Route by ID
```http
GET /api/routes/:id
```

### Create Route (Admin Only)
```http
POST /api/routes
Authorization: Bearer <admin-token>
Content-Type: application/json

{
    "routeName": "City Express",
    "routeNumber": "R2",
    "stops": [
        {
            "stop": "64def456...",
            "arrivalTime": "09:00",
            "order": 0
        },
        {
            "stop": "64def789...",
            "arrivalTime": "09:15",
            "order": 1
        }
    ],
    "isActive": true
}
```

### Update Route (Admin Only)
```http
PUT /api/routes/:id
Authorization: Bearer <admin-token>
Content-Type: application/json

{
    "routeName": "Updated Route Name",
    "isActive": false
}
```

### Delete Route (Admin Only)
```http
DELETE /api/routes/:id
Authorization: Bearer <admin-token>
```

## Stops

### Get All Stops
```http
GET /api/stops
```

### Create Stop (Admin Only)
```http
POST /api/stops
Authorization: Bearer <admin-token>
Content-Type: application/json

{
    "name": "Central Station",
    "address": "123 Main St, Colombo",
    "location": {
        "type": "Point",
        "coordinates": [79.8612, 6.9271]
    }
}
```

### Get Nearby Stops
```http
GET /api/stops/nearby?latitude=6.9271&longitude=79.8612&radius=1000
```

Query parameters:
- `latitude` (required): Latitude coordinate
- `longitude` (required): Longitude coordinate
- `radius` (optional): Radius in meters (default: 500)

## Shuttles

### Get All Shuttles
```http
GET /api/shuttles
```

**Response (200)**:
```json
{
    "success": true,
    "data": [
        {
            "_id": "64abc123...",
            "vehicleNumber": "BUS-001",
            "model": "Mercedes Sprinter",
            "capacity": {
                "total": 20,
                "seated": 15,
                "standing": 5
            },
            "status": "active",
            "assignedRoute": {
                "_id": "64def456...",
                "routeName": "Campus Loop"
            },
            "assignedDriver": {
                "_id": "64ghi789...",
                "firstName": "John",
                "lastName": "Doe"
            }
        }
    ]
}
```

### Create Shuttle (Admin Only)
```http
POST /api/shuttles
Authorization: Bearer <admin-token>
Content-Type: application/json

{
    "vehicleNumber": "BUS-002",
    "model": "Toyota Coaster",
    "capacity": {
        "total": 25,
        "seated": 20,
        "standing": 5
    },
    "status": "available"
}
```

### Assign Route to Shuttle (Admin Only)
```http
PUT /api/shuttles/:id/assign-route
Authorization: Bearer <admin-token>
Content-Type: application/json

{
    "routeId": "64def456..."
}
```

### Assign Driver to Shuttle (Admin Only)
```http
PUT /api/shuttles/:id/assign-driver
Authorization: Bearer <admin-token>
Content-Type: application/json

{
    "driverId": "64ghi789..."
}
```

## Trips

### Get All Trips
```http
GET /api/trips
```

### Get Active Trips
```http
GET /api/trips/active
```

### Create Trip (Admin Only)
```http
POST /api/trips
Authorization: Bearer <admin-token>
Content-Type: application/json

{
    "route": "64def456...",
    "shuttle": "64abc123...",
    "driver": "64ghi789...",
    "scheduledStartTime": "2024-01-15T08:00:00Z",
    "scheduledEndTime": "2024-01-15T09:00:00Z"
}
```

### Start Trip (Driver)
```http
PUT /api/trips/:id/start
Authorization: Bearer <driver-token>
```

**Response (200)**:
```json
{
    "success": true,
    "data": {
        "_id": "64jkl012...",
        "status": "in-progress",
        "actualStartTime": "2024-01-15T08:05:00Z"
    }
}
```

### Complete Trip (Driver)
```http
PUT /api/trips/:id/complete
Authorization: Bearer <driver-token>
```

## Tracking

### Update Shuttle Location (Driver)
```http
POST /api/tracking/location
Authorization: Bearer <driver-token>
Content-Type: application/json

{
    "shuttleId": "64abc123...",
    "latitude": 6.9271,
    "longitude": 79.8612,
    "speed": 45,
    "heading": 180
}
```

**Response (200)**:
```json
{
    "success": true,
    "data": {
        "shuttle": "64abc123...",
        "location": {
            "type": "Point",
            "coordinates": [79.8612, 6.9271]
        },
        "speed": 45,
        "heading": 180,
        "eta": 15,
        "status": "on-time",
        "timestamp": "2024-01-15T08:30:00Z"
    }
}
```

ETA calculation is automatic based on:
- Distance to next stop (Haversine formula)
- Current speed
- Scheduled arrival time

### Get Shuttle Location
```http
GET /api/tracking/shuttle/:shuttleId
```

### Get All Active Locations
```http
GET /api/tracking/active
```

Returns locations of all active shuttles with recent updates.

### Get Route Tracking
```http
GET /api/tracking/route/:routeId
```

Returns all shuttles currently on the specified route.

## Drivers

### Get All Drivers (Admin Only)
```http
GET /api/drivers
Authorization: Bearer <admin-token>
```

### Get Driver by ID (Admin Only)
```http
GET /api/drivers/:id
Authorization: Bearer <admin-token>
```

### Update Driver (Admin Only)
```http
PUT /api/drivers/:id
Authorization: Bearer <admin-token>
Content-Type: application/json

{
    "status": "inactive",
    "phone": "0771234567"
}
```

### Delete Driver (Admin Only)
```http
DELETE /api/drivers/:id
Authorization: Bearer <admin-token>
```

## WebSocket Events

Connect to: `ws://localhost:5000`

### Client → Server Events

**Track Shuttle**
```javascript
socket.emit('track_shuttle', { shuttleId: '64abc123...' });
```

**Stop Tracking**
```javascript
socket.emit('stop_tracking', { shuttleId: '64abc123...' });
```

**Update Location** (from driver app)
```javascript
socket.emit('update_location', {
    shuttleId: '64abc123...',
    latitude: 6.9271,
    longitude: 79.8612,
    speed: 45,
    heading: 180
});
```

### Server → Client Events

**Location Update**
```javascript
socket.on('location_update', (data) => {
    console.log(data);
    // {
    //     shuttleId: '64abc123...',
    //     latitude: 6.9271,
    //     longitude: 79.8612,
    //     speed: 45,
    //     heading: 180,
    //     eta: 15,
    //     status: 'on-time'
    // }
});
```

**Trip Started**
```javascript
socket.on('trip_started', (data) => {
    // { tripId, shuttleId, routeId }
});
```

**Trip Completed**
```javascript
socket.on('trip_completed', (data) => {
    // { tripId, shuttleId }
});
```

## Error Responses

All endpoints follow this error format:

**400 Bad Request**
```json
{
    "success": false,
    "error": "Validation failed",
    "message": "Please provide all required fields"
}
```

**401 Unauthorized**
```json
{
    "success": false,
    "error": "Unauthorized",
    "message": "Not authorized to access this route"
}
```

**403 Forbidden**
```json
{
    "success": false,
    "error": "Forbidden",
    "message": "Admin access required"
}
```

**404 Not Found**
```json
{
    "success": false,
    "error": "Not Found",
    "message": "Resource not found"
}
```

**500 Server Error**
```json
{
    "success": false,
    "error": "Server Error",
    "message": "Something went wrong"
}
```

## Rate Limiting

Currently no rate limiting implemented. For production:
- Implement 100 requests per 15 minutes per IP
- Stricter limits for auth endpoints (5 per 15 minutes)

## Pagination

For large datasets, use query parameters:

```http
GET /api/routes?page=1&limit=10
```

Parameters:
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10)

Response includes:
```json
{
    "success": true,
    "data": [...],
    "pagination": {
        "page": 1,
        "limit": 10,
        "total": 45,
        "pages": 5
    }
}
```

---

**Note**: Replace `localhost:5000` with your actual backend URL in production.
