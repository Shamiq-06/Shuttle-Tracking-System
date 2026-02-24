import apiClient from './api';

// Authentication
export const login = async (email, password) => {
  const response = await apiClient.post('/auth/login', { email, password });
  return response.data;
};

export const getProfile = async () => {
  const response = await apiClient.get('/auth/me');
  return response.data;
};

// Routes
export const getAllRoutes = async () => {
  const response = await apiClient.get('/routes');
  return response.data;
};

export const getRoute = async (routeId) => {
  const response = await apiClient.get(`/routes/${routeId}`);
  return response.data;
};

// Stops
export const getAllStops = async () => {
  const response = await apiClient.get('/stops');
  return response.data;
};

export const getNearbyStops = async (latitude, longitude, maxDistance = 1000) => {
  const response = await apiClient.get('/stops/nearby', {
    params: { latitude, longitude, maxDistance }
  });
  return response.data;
};

// Shuttles
export const getAllShuttles = async () => {
  const response = await apiClient.get('/shuttles');
  return response.data;
};

export const getActiveShuttles = async () => {
  const response = await apiClient.get('/shuttles/status/active');
  return response.data;
};

export const getNearbyShuttles = async (latitude, longitude, maxDistance = 5000) => {
  const response = await apiClient.get('/shuttles/nearby', {
    params: { latitude, longitude, maxDistance }
  });
  return response.data;
};

// Trips
export const getAllTrips = async (status, date) => {
  const response = await apiClient.get('/trips', {
    params: { status, date }
  });
  return response.data;
};

export const getActiveTrips = async () => {
  const response = await apiClient.get('/trips/status/active');
  return response.data;
};

export const getTrip = async (tripId) => {
  const response = await apiClient.get(`/trips/${tripId}`);
  return response.data;
};

// Tracking
export const updateLocation = async (locationData) => {
  const response = await apiClient.post('/tracking/update', locationData);
  return response.data;
};

export const getShuttleCurrentLocation = async (shuttleId) => {
  const response = await apiClient.get(`/tracking/shuttle/${shuttleId}/current`);
  return response.data;
};

export const getAllActiveLocations = async () => {
  const response = await apiClient.get('/tracking/active');
  return response.data;
};

export const getTripTracking = async (tripId) => {
  const response = await apiClient.get(`/tracking/trip/${tripId}`);
  return response.data;
};
