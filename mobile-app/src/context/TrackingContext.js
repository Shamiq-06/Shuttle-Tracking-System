import React, { createContext, useState, useContext, useEffect } from 'react';
import * as Location from 'expo-location';
import socketService from '../services/socketService';
import AsyncStorage from '@react-native-async-storage/async-storage';

const TrackingContext = createContext();

export const useTracking = () => {
  const context = useContext(TrackingContext);
  if (!context) {
    throw new Error('useTracking must be used within TrackingProvider');
  }
  return context;
};

export const TrackingProvider = ({ children }) => {
  const [userLocation, setUserLocation] = useState(null);
  const [trackedShuttles, setTrackedShuttles] = useState({});
  const [locationPermission, setLocationPermission] = useState(false);

  useEffect(() => {
    requestLocationPermission();
    initializeSocket();
    
    return () => {
      socketService.disconnect();
    };
  }, []);

  const requestLocationPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status === 'granted') {
        setLocationPermission(true);
        startLocationUpdates();
      }
    } catch (error) {
      console.error('Location permission error:', error);
    }
  };

  const startLocationUpdates = async () => {
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      
      setUserLocation({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });

      // Watch position for continuous updates
      await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 5000,
          distanceInterval: 10,
        },
        (newLocation) => {
          setUserLocation({
            latitude: newLocation.coords.latitude,
            longitude: newLocation.coords.longitude,
          });
        }
      );
    } catch (error) {
      console.error('Location update error:', error);
    }
  };

  const initializeSocket = async () => {
    const token = await AsyncStorage.getItem('authToken');
    if (token) {
      socketService.connect(token);
      
      socketService.onLocationUpdate((data) => {
        setTrackedShuttles((prev) => ({
          ...prev,
          [data.shuttleId]: {
            latitude: data.latitude,
            longitude: data.longitude,
            heading: data.heading,
            speed: data.speed,
            timestamp: data.timestamp,
          },
        }));
      });
    }
  };

  const trackShuttle = (shuttleId) => {
    socketService.trackShuttle(shuttleId);
  };

  const stopTrackingShuttle = (shuttleId) => {
    socketService.stopTracking(shuttleId);
    setTrackedShuttles((prev) => {
      const updated = { ...prev };
      delete updated[shuttleId];
      return updated;
    });
  };

  const value = {
    userLocation,
    trackedShuttles,
    locationPermission,
    trackShuttle,
    stopTrackingShuttle,
  };

  return <TrackingContext.Provider value={value}>{children}</TrackingContext.Provider>;
};
