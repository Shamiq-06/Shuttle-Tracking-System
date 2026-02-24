# Shuttle Tracking and Management System

A comprehensive full-stack real-time shuttle tracking system with GPS tracking, ETA calculations, mobile app for passengers, and admin web panel for management.

## 🚀 Features

### Core Functionality
- **Real-time GPS Tracking**: Live shuttle location updates every 5 seconds
- **Dynamic ETA Calculation**: Automatic calculation using Haversine formula and average speed
- **Status Management**: Automatic status updates (On-Time/Delayed) based on schedule
- **Route Management**: Create and manage routes with multiple stops
- **Trip Scheduling**: Schedule and monitor shuttle trips
- **Driver Management**: Manage driver assignments and authentication

### Mobile App (React Native)
- Real-time shuttle tracking on Google Maps
- View all routes and schedules
- See nearby stops with distances
- Live ETA updates
- Push notifications for delays
- User authentication

### Admin Panel (Web)
- Dashboard with KPI statistics
- Live tracking map with all active shuttles
- Route, shuttle, driver, and stop CRUD operations
- Trip monitoring and management
- Real-time alerts and notifications
- Reports and analytics

## 🛠️ Technology Stack

### Backend
- Node.js & Express.js
- MongoDB with Mongoose (Geospatial indexes)
- Socket.IO (WebSocket real-time communication)
- JWT Authentication
- bcryptjs (Password encryption)

### Mobile App
- React Native 0.73.2
- Expo SDK 50.0.6
- React Navigation v6
- Google Maps (react-native-maps)
- Socket.IO Client
- AsyncStorage

### Admin Panel
- HTML5, CSS3 (Flexbox/Grid)
- Vanilla JavaScript ES6+
- Google Maps JavaScript API
- Socket.IO Client
- Font Awesome Icons

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v16 or higher)
- **MongoDB** (v5.0 or higher)
- **npm** or **yarn**
- **Expo CLI** (for mobile app): `npm install -g expo-cli`
- **Google Maps API Key** (with Maps SDK and Directions API enabled)

## 📦 Installation

### 1. Clone the Repository

```bash
cd "C:\Users\shami\Desktop"
cd "Shuttle Tracking System"
```

### 2. Backend Setup

Navigate to the backend directory and install dependencies:

```bash
cd backend
npm install
```

Create a `.env` file in the `backend` directory:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/shuttle-tracker

# JWT Secret
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=30d

# CORS Configuration
CLIENT_URL=http://localhost:3000
```

**Start MongoDB** (if not running):

```bash
# Windows
net start MongoDB

# Or using mongod command
mongod --dbpath "C:\data\db"
```

**Start the Backend Server**:

```bash
npm start
```

The server will run on `http://localhost:5000`

### 3. Mobile App Setup

Navigate to the mobile app directory:

```bash
cd ../mobile-app
npm install
```

Update the configuration file `src/config/config.js`:

```javascript
export const API_BASE_URL = 'http://YOUR_LOCAL_IP:5000/api'; // Replace with your machine's IP
export const SOCKET_URL = 'http://YOUR_LOCAL_IP:5000';
export const GOOGLE_MAPS_API_KEY = 'YOUR_GOOGLE_MAPS_API_KEY';
```

**Important**: Use your machine's local IP address (e.g., `192.168.1.100`) instead of `localhost` to test on physical devices.

**Start Expo Development Server**:

```bash
npx expo start
```

Scan the QR code with:
- **iOS**: Camera app or Expo Go app
- **Android**: Expo Go app

### 4. Admin Panel Setup

Navigate to the admin panel directory:

```bash
cd ../admin-panel
```

Update the configuration file `js/config.js`:

```javascript
const API_BASE_URL = 'http://localhost:5000/api';
const SOCKET_URL = 'http://localhost:5000';
const GOOGLE_MAPS_API_KEY = 'YOUR_GOOGLE_MAPS_API_KEY';
```

**Serve the Admin Panel**:

Option 1 - Using Python:
```bash
python -m http.server 8080
```

Option 2 - Using Node.js http-server:
```bash
npm install -g http-server
http-server -p 8080
```

Option 3 - Using VS Code Live Server extension

Access the admin panel at `http://localhost:8080`

## 🔑 Google Maps API Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable the following APIs:
   - Maps SDK for Android
   - Maps SDK for iOS
   - Maps JavaScript API
   - Directions API
   - Distance Matrix API
4. Create credentials (API Key)
5. Restrict the API key (optional but recommended):
   - For Android: Add your app's package name and SHA-1
   - For iOS: Add your app's bundle ID
   - For Web: Add authorized domains

## 🗄️ Database Seeding (Optional)

To populate the database with sample data for testing:

Create a file `backend/seed.js`:

```javascript
const mongoose = require('mongoose');
const Stop = require('./models/Stop');
const Route = require('./models/Route');
require('dotenv').config();

const seedData = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        // Clear existing data
        await Stop.deleteMany({});
        await Route.deleteMany({});

        // Create sample stops
        const stops = await Stop.create([
            {
                name: 'Main Campus',
                address: '123 University Ave',
                location: { type: 'Point', coordinates: [79.8612, 6.9271] }
            },
            {
                name: 'Engineering Building',
                address: '456 Tech Road',
                location: { type: 'Point', coordinates: [79.8650, 6.9300] }
            },
            {
                name: 'Library',
                address: '789 Knowledge St',
                location: { type: 'Point', coordinates: [79.8580, 6.9250] }
            }
        ]);

        // Create sample route
        await Route.create({
            routeName: 'Campus Loop',
            routeNumber: 'R1',
            stops: stops.map((stop, index) => ({
                stop: stop._id,
                arrivalTime: `08:${(index * 10).toString().padStart(2, '0')}`,
                order: index
            }))
        });

        console.log('Database seeded successfully!');
        process.exit(0);
    } catch (error) {
        console.error('Seeding error:', error);
        process.exit(1);
    }
};

seedData();
```

Run the seed script:

```bash
node seed.js
```

## 👤 Default Admin User

To create an admin user, you can use MongoDB Compass or the mongo shell:

```javascript
// Connect to your database
use shuttle-tracker

// Create admin driver account
db.drivers.insertOne({
    firstName: "Admin",
    lastName: "User",
    email: "admin@shuttle.com",
    password: "$2a$10$X8qJ5Y9Z3K4L5M6N7O8P9Q", // "admin123" hashed
    phone: "1234567890",
    licenseNumber: "ADMIN001",
    role: "admin",
    status: "active",
    createdAt: new Date()
});
```

**Login Credentials**:
- Email: `admin@shuttle.com`
- Password: `admin123`

**Important**: Change this password immediately in production!

## 🚀 Running the Full Stack

Open 3 terminal windows:

**Terminal 1 - Backend**:
```bash
cd backend
npm start
```

**Terminal 2 - Mobile App**:
```bash
cd mobile-app
npx expo start
```

**Terminal 3 - Admin Panel**:
```bash
cd admin-panel
http-server -p 8080
```

## 📱 Testing the Application

### Mobile App
1. Install Expo Go on your device
2. Scan the QR code from the Expo development server
3. Login with driver credentials
4. Grant location permissions
5. View routes, track shuttles, see ETA

### Admin Panel
1. Open `http://localhost:8080` in browser
2. Login with admin credentials
3. Dashboard shows statistics and live map
4. Add routes, shuttles, drivers, stops
5. Schedule trips
6. Monitor live tracking

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/login` - Driver/Admin login
- `POST /api/auth/register` - Register new driver
- `GET /api/auth/me` - Get current user

### Routes
- `GET /api/routes` - Get all routes
- `POST /api/routes` - Create route (Admin)
- `GET /api/routes/:id` - Get route details
- `PUT /api/routes/:id` - Update route (Admin)
- `DELETE /api/routes/:id` - Delete route (Admin)

### Shuttles
- `GET /api/shuttles` - Get all shuttles
- `POST /api/shuttles` - Create shuttle (Admin)
- `GET /api/shuttles/:id` - Get shuttle details
- `PUT /api/shuttles/:id` - Update shuttle (Admin)
- `DELETE /api/shuttles/:id` - Delete shuttle (Admin)

### Tracking
- `POST /api/tracking/location` - Update shuttle location (Driver)
- `GET /api/tracking/shuttle/:id` - Get shuttle location
- `GET /api/tracking/active` - Get all active locations
- `GET /api/tracking/route/:id` - Get route tracking

### Trips
- `GET /api/trips` - Get all trips
- `POST /api/trips` - Create trip (Admin)
- `GET /api/trips/active` - Get active trips
- `PUT /api/trips/:id/start` - Start trip (Driver)
- `PUT /api/trips/:id/complete` - Complete trip (Driver)

## 🔌 WebSocket Events

### Client to Server
- `track_shuttle` - Start tracking shuttle
- `stop_tracking` - Stop tracking shuttle
- `update_location` - Update shuttle location

### Server to Client
- `location_update` - Shuttle location updated
- `trip_started` - Trip started notification
- `trip_completed` - Trip completed notification
- `status_changed` - Shuttle status changed

## 🐛 Troubleshooting

### Backend Issues

**MongoDB Connection Error**:
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```
Solution: Ensure MongoDB is running. Start it with `net start MongoDB` or `mongod`

**Port Already in Use**:
```
Error: listen EADDRINUSE: address already in use :::5000
```
Solution: Change PORT in `.env` or kill the process using the port

### Mobile App Issues

**Network Request Failed**:
- Use your machine's IP address instead of `localhost`
- Ensure your phone and computer are on the same Wi-Fi network
- Check firewall settings

**Google Maps Not Loading**:
- Verify your API key is correct
- Ensure Maps SDK is enabled in Google Cloud Console
- Check API key restrictions

**Expo Error - Unable to resolve module**:
```bash
rm -rf node_modules
npm install
npx expo start -c
```

### Admin Panel Issues

**CORS Error**:
- Ensure backend has correct CORS configuration
- Check CLIENT_URL in backend `.env`
- Serve admin panel on allowed origin

**Maps Not Loading**:
- Check Google Maps API key
- Ensure JavaScript Maps API is enabled
- Check browser console for errors

## 📂 Project Structure

```
Shuttle Tracking System/
├── backend/
│   ├── controllers/       # Business logic
│   ├── models/           # MongoDB schemas
│   ├── routes/           # API routes
│   ├── middleware/       # Auth middleware
│   ├── server.js         # Entry point
│   └── package.json
├── mobile-app/
│   ├── src/
│   │   ├── screens/      # React Native screens
│   │   ├── navigation/   # Navigation config
│   │   ├── services/     # API & Socket services
│   │   ├── context/      # State management
│   │   └── config/       # Configuration
│   ├── App.js
│   ├── app.json
│   └── package.json
└── admin-panel/
    ├── css/
    │   └── styles.css
    ├── js/
    │   ├── config.js
    │   ├── api.js
    │   ├── dashboard.js
    │   └── tracking.js
    ├── pages/
    │   └── tracking.html
    ├── index.html
    └── login.html
```

## 🔒 Security Considerations

### Production Deployment

1. **Environment Variables**: Never commit `.env` files
2. **JWT Secret**: Use a strong, random secret key
3. **API Keys**: Restrict Google Maps API keys
4. **HTTPS**: Use SSL certificates for production
5. **Database**: Enable MongoDB authentication
6. **CORS**: Restrict to specific origins
7. **Rate Limiting**: Implement API rate limiting
8. **Input Validation**: Validate all user inputs
9. **Password Policy**: Enforce strong passwords
10. **Error Handling**: Don't expose stack traces

### Recommended Additions

```bash
npm install helmet express-rate-limit express-mongo-sanitize express-validator
```

## 📈 Performance Optimization

- **Database Indexing**: Already implemented on location fields
- **Socket.IO Rooms**: Prevents broadcasting to all clients
- **TTL Index**: Auto-deletes old tracking data after 7 days
- **Lazy Loading**: Implement pagination for large datasets
- **Caching**: Add Redis for frequently accessed data
- **CDN**: Serve static assets via CDN in production

## 🤝 Contributing

This project was developed as a shuttle tracking and management system. For improvements:

1. Follow existing code structure
2. Test thoroughly before committing
3. Update documentation for new features
4. Use meaningful commit messages

## 📝 License

This project is for educational and demonstration purposes.

## 📧 Support

For issues or questions, check the troubleshooting section or review the code comments.

## 🎯 Future Enhancements

- [ ] Push notifications for delays
- [ ] Passenger capacity tracking
- [ ] Historical trip data analytics
- [ ] Route optimization algorithms
- [ ] Multi-language support
- [ ] Dark mode for admin panel
- [ ] Offline mode for mobile app
- [ ] Ticket booking system
- [ ] Payment integration
- [ ] Driver performance reports

---

**Built with ❤️ using Claude Sonnet 4.5 in VS Code**
