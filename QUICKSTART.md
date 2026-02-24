# Quick Start Guide

This guide will help you get the Shuttle Tracking System running quickly.

## ⚡ Quick Setup (5 Minutes)

### Step 1: Install Prerequisites

1. **Node.js**: Download from [nodejs.org](https://nodejs.org/) (v16 or higher)
2. **MongoDB**: Download from [mongodb.com](https://www.mongodb.com/try/download/community)
3. **Expo CLI**:
   ```bash
   npm install -g expo-cli
   ```

### Step 2: Start MongoDB

**Windows**:
```powershell
net start MongoDB
```

**Mac/Linux**:
```bash
brew services start mongodb-community
# or
sudo systemctl start mongod
```

### Step 3: Backend Setup (2 minutes)

```bash
cd "C:\Users\shami\Desktop\Shuttle Tracking System\backend"
npm install
```

Create `.env` file:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/shuttle-tracker
JWT_SECRET=mysecretkey123changethis
JWT_EXPIRE=30d
CLIENT_URL=http://localhost:3000
```

Start backend:
```bash
npm start
```

✅ Backend running at `http://localhost:5000`

### Step 4: Mobile App Setup (2 minutes)

Open a new terminal:

```bash
cd "C:\Users\shami\Desktop\Shuttle Tracking System\mobile-app"
npm install
```

**Find your local IP address**:

Windows:
```bash
ipconfig
# Look for IPv4 Address (e.g., 192.168.1.100)
```

Mac/Linux:
```bash
ifconfig | grep "inet "
# Look for your local IP (not 127.0.0.1)
```

Update `mobile-app/src/config/config.js`:
```javascript
export const API_BASE_URL = 'http://192.168.1.100:5000/api'; // Your IP here
export const SOCKET_URL = 'http://192.168.1.100:5000';
export const GOOGLE_MAPS_API_KEY = 'YOUR_GOOGLE_MAPS_API_KEY'; // Get from Google Cloud
```

Start Expo:
```bash
npx expo start
```

✅ Scan QR code with Expo Go app (Install from App Store/Play Store)

### Step 5: Admin Panel Setup (1 minute)

Open a new terminal:

```bash
cd "C:\Users\shami\Desktop\Shuttle Tracking System\admin-panel"
npx http-server -p 8080
```

Or use VS Code Live Server extension (Right-click index.html → Open with Live Server)

Update `admin-panel/js/config.js`:
```javascript
const API_BASE_URL = 'http://localhost:5000/api';
const SOCKET_URL = 'http://localhost:5000';
const GOOGLE_MAPS_API_KEY = 'YOUR_GOOGLE_MAPS_API_KEY';
```

✅ Open browser: `http://localhost:8080`

## 🗺️ Google Maps API Key Setup (3 minutes)

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project (e.g., "Shuttle Tracker")
3. Go to "APIs & Services" → "Library"
4. Enable these APIs:
   - Maps SDK for Android
   - Maps SDK for iOS  
   - Maps JavaScript API
   - Directions API
5. Go to "Credentials" → "Create Credentials" → "API Key"
6. Copy the API key
7. Paste it in:
   - `mobile-app/src/config/config.js`
   - `admin-panel/js/config.js`

## 👤 Create Admin User

Open MongoDB Compass or mongo shell:

```javascript
use shuttle-tracker

db.drivers.insertOne({
    firstName: "Admin",
    lastName: "User",
    email: "admin@shuttle.com",
    password: "$2a$10$CwTycUXWue0Thq.Z1DYVc.zDZI0jKJQZ3W3X2X2X2X2", // "admin123"
    phone: "1234567890",
    licenseNumber: "ADMIN001",
    role: "admin",
    status: "active",
    createdAt: new Date()
})
```

Or register through the API:
```bash
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
    "firstName": "Admin",
    "lastName": "User",
    "email": "admin@shuttle.com",
    "password": "admin123",
    "phone": "1234567890",
    "licenseNumber": "ADMIN001",
    "role": "admin"
}
```

## 🧪 Testing the System

### Test Backend API

```bash
# Test health
curl http://localhost:5000/health

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@shuttle.com","password":"admin123"}'

# Get routes (replace TOKEN with actual token from login)
curl http://localhost:5000/api/routes \
  -H "Authorization: Bearer TOKEN"
```

### Test Mobile App

1. Open Expo Go app on your phone
2. Scan the QR code
3. Allow location permissions
4. Login with admin credentials
5. Should see home screen with routes

### Test Admin Panel

1. Navigate to `http://localhost:8080`
2. Login with:
   - Email: `admin@shuttle.com`
   - Password: `admin123`
3. Dashboard should load with stats
4. Click "Live Tracking" to see map

## 📊 Sample Data (Optional)

Create `backend/seed.js`:

```javascript
const mongoose = require('mongoose');
const Stop = require('./models/Stop');
const Route = require('./models/Route');
const Shuttle = require('./models/Shuttle');
require('dotenv').config();

async function seed() {
    await mongoose.connect(process.env.MONGODB_URI);

    // Clear data
    await Stop.deleteMany({});
    await Route.deleteMany({});
    await Shuttle.deleteMany({});

    // Create stops
    const stop1 = await Stop.create({
        name: 'Main Campus',
        address: '123 University Ave, Colombo',
        location: { type: 'Point', coordinates: [79.8612, 6.9271] }
    });

    const stop2 = await Stop.create({
        name: 'Engineering Building',
        address: '456 Tech Road, Colombo',
        location: { type: 'Point', coordinates: [79.8650, 6.9300] }
    });

    const stop3 = await Stop.create({
        name: 'Library',
        address: '789 Knowledge St, Colombo',
        location: { type: 'Point', coordinates: [79.8580, 6.9250] }
    });

    // Create route
    await Route.create({
        routeName: 'Campus Loop',
        routeNumber: 'R1',
        stops: [
            { stop: stop1._id, arrivalTime: '08:00', order: 0 },
            { stop: stop2._id, arrivalTime: '08:10', order: 1 },
            { stop: stop3._id, arrivalTime: '08:20', order: 2 }
        ]
    });

    // Create shuttle
    await Shuttle.create({
        vehicleNumber: 'BUS-001',
        model: 'Mercedes Sprinter',
        capacity: { total: 20, seated: 15, standing: 5 },
        status: 'available'
    });

    console.log('✅ Database seeded successfully!');
    process.exit(0);
}

seed().catch(err => {
    console.error('❌ Seeding failed:', err);
    process.exit(1);
});
```

Run it:
```bash
cd backend
node seed.js
```

## 🚨 Common Issues & Fixes

### "MongoDB connection failed"
```bash
# Windows
net start MongoDB

# Check if MongoDB is running
tasklist | findstr mongod
```

### "Network request failed" in mobile app
- ✅ Use IP address, not localhost
- ✅ Check firewall settings
- ✅ Ensure phone and PC on same WiFi

### "Cannot GET /" on admin panel
- ✅ Must serve via http-server or Live Server
- ✅ Cannot open directly as file:// protocol

### "Google Maps not loading"
- ✅ Check API key is correctly pasted
- ✅ Ensure APIs are enabled
- ✅ Wait a few minutes after enabling APIs

### "expo command not found"
```bash
npm install -g expo-cli
```

### Port 5000 already in use
Change port in `.env`:
```env
PORT=5001
```

## ✅ Verification Checklist

- [ ] MongoDB is running
- [ ] Backend server starts without errors
- [ ] Can access `http://localhost:5000/health`
- [ ] Mobile app connects to backend (check Expo logs)
- [ ] Location permissions granted on mobile
- [ ] Admin panel loads at `http://localhost:8080`
- [ ] Can login to admin panel
- [ ] Google Maps loads in admin panel
- [ ] Can login in mobile app

## 📞 Next Steps

1. **Add Data**: Use admin panel to create routes, stops, shuttles
2. **Test Tracking**: Assign driver to shuttle and start tracking
3. **Monitor**: Watch live updates on admin panel map
4. **Customize**: Update colors, logos, and branding

## 🎯 Production Deployment

For production deployment:

1. **Backend**: Deploy to Heroku, AWS, or DigitalOcean
2. **Database**: Use MongoDB Atlas (free tier available)
3. **Mobile**: Build APK/IPA using `expo build`
4. **Admin**: Deploy to Netlify, Vercel, or GitHub Pages

See main README.md for detailed production deployment guide.

---

**Need Help?** Check the main README.md for troubleshooting section.
