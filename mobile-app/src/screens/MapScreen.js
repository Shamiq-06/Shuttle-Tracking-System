import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Text,
} from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import MapViewDirections from 'react-native-maps-directions';
import { Ionicons } from '@expo/vector-icons';
import { useTracking } from '../context/TrackingContext';
import { getAllActiveLocations, getAllStops } from '../services/shuttleService';
import { COLORS, GOOGLE_MAPS_API_KEY, MAP_INITIAL_REGION } from '../config/config';

const MapScreen = ({ navigation }) => {
  const mapRef = useRef(null);
  const { userLocation, trackedShuttles, trackShuttle } = useTracking();
  const [shuttles, setShuttles] = useState([]);
  const [stops, setStops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedShuttle, setSelectedShuttle] = useState(null);
  const [showTraffic, setShowTraffic] = useState(false);

  useEffect(() => {
    loadMapData();
    const interval = setInterval(loadMapData, 10000); // Refresh every 10 seconds
    
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    // Update shuttles with real-time tracking data
    setShuttles((prevShuttles) =>
      prevShuttles.map((shuttle) => {
        const trackedData = trackedShuttles[shuttle._id];
        if (trackedData) {
          return {
            ...shuttle,
            currentLocation: {
              coordinates: [trackedData.longitude, trackedData.latitude],
            },
            heading: trackedData.heading,
            speed: trackedData.speed,
          };
        }
        return shuttle;
      })
    );
  }, [trackedShuttles]);

  const loadMapData = async () => {
    try {
      const [shuttlesData, stopsData] = await Promise.all([
        getAllActiveLocations(),
        getAllStops(),
      ]);

      setShuttles(shuttlesData);
      setStops(stopsData);

      // Track all active shuttles for real-time updates
      shuttlesData.forEach((shuttle) => {
        trackShuttle(shuttle._id);
      });
    } catch (error) {
      console.error('Error loading map data:', error);
    } finally {
      setLoading(false);
    }
  };

  const centerOnUserLocation = () => {
    if (userLocation && mapRef.current) {
      mapRef.current.animateToRegion({
        latitude: userLocation.latitude,
        longitude: userLocation.longitude,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      });
    }
  };

  const centerOnShuttle = (shuttle) => {
    if (mapRef.current && shuttle.currentLocation) {
      mapRef.current.animateToRegion({
        latitude: shuttle.currentLocation.coordinates[1],
        longitude: shuttle.currentLocation.coordinates[0],
        latitudeDelta: 0.02,
        longitudeDelta: 0.02,
      });
      setSelectedShuttle(shuttle);
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        initialRegion={MAP_INITIAL_REGION}
        showsUserLocation
        showsMyLocationButton={false}
        showsTraffic={showTraffic}
        showsCompass
      >
        {/* User Location Marker */}
        {userLocation && (
          <Marker
            coordinate={{
              latitude: userLocation.latitude,
              longitude: userLocation.longitude,
            }}
            title="Your Location"
          >
            <View style={styles.userMarker}>
              <View style={styles.userMarkerInner} />
            </View>
          </Marker>
        )}

        {/* Shuttle Markers */}
        {shuttles.map((shuttle) => {
          if (!shuttle.currentLocation?.coordinates) return null;

          return (
            <Marker
              key={shuttle._id}
              coordinate={{
                latitude: shuttle.currentLocation.coordinates[1],
                longitude: shuttle.currentLocation.coordinates[0],
              }}
              rotation={shuttle.heading || 0}
              anchor={{ x: 0.5, y: 0.5 }}
              onPress={() => centerOnShuttle(shuttle)}
            >
              <View style={styles.shuttleMarker}>
                <Ionicons name="bus" size={24} color={COLORS.white} />
              </View>
            </Marker>
          );
        })}

        {/* Stop Markers */}
        {stops.map((stop) => (
          <Marker
            key={stop._id}
            coordinate={{
              latitude: stop.location.coordinates[1],
              longitude: stop.location.coordinates[0],
            }}
            title={stop.name}
            description={stop.address}
          >
            <View style={styles.stopMarker}>
              <Ionicons name="location" size={20} color={COLORS.white} />
            </View>
          </Marker>
        ))}
      </MapView>

      {/* Map Controls */}
      <View style={styles.controls}>
        <TouchableOpacity
          style={styles.controlButton}
          onPress={centerOnUserLocation}
        >
          <Ionicons name="locate" size={24} color={COLORS.primary} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.controlButton}
          onPress={() => setShowTraffic(!showTraffic)}
        >
          <Ionicons 
            name={showTraffic ? "car" : "car-outline"} 
            size={24} 
            color={showTraffic ? COLORS.primary : COLORS.dark} 
          />
        </TouchableOpacity>
      </View>

      {/* Selected Shuttle Info */}
      {selectedShuttle && (
        <View style={styles.shuttleInfo}>
          <View style={styles.shuttleInfoContent}>
            <View>
              <Text style={styles.shuttleInfoTitle}>
                {selectedShuttle.vehicleNumber}
              </Text>
              <Text style={styles.shuttleInfoSubtitle}>
                {selectedShuttle.assignedRoute?.routeName || 'No route'}
              </Text>
              <Text style={styles.shuttleInfoSpeed}>
                Speed: {Math.round(selectedShuttle.speed || 0)} km/h
              </Text>
            </View>
            <TouchableOpacity
              style={styles.detailsButton}
              onPress={() =>
                navigation.navigate('ShuttleDetail', {
                  shuttleId: selectedShuttle._id,
                })
              }
            >
              <Text style={styles.detailsButtonText}>Details</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => setSelectedShuttle(null)}
          >
            <Ionicons name="close" size={24} color={COLORS.dark} />
          </TouchableOpacity>
        </View>
      )}

      {/* Active Shuttles Counter */}
      <View style={styles.counter}>
        <Ionicons name="bus" size={20} color={COLORS.white} />
        <Text style={styles.counterText}>{shuttles.length} Active</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.white,
  },
  map: {
    flex: 1,
  },
  controls: {
    position: 'absolute',
    right: 20,
    top: 60,
  },
  controlButton: {
    backgroundColor: COLORS.white,
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  userMarker: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(52, 152, 219, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  userMarkerInner: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: COLORS.primary,
    borderWidth: 3,
    borderColor: COLORS.white,
  },
  shuttleMarker: {
    backgroundColor: COLORS.primary,
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: COLORS.white,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  stopMarker: {
    backgroundColor: COLORS.secondary,
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.white,
  },
  shuttleInfo: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: COLORS.white,
    borderRadius: 15,
    padding: 15,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  shuttleInfoContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  shuttleInfoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.dark,
  },
  shuttleInfoSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  shuttleInfoSpeed: {
    fontSize: 12,
    color: COLORS.primary,
    marginTop: 4,
    fontWeight: '600',
  },
  detailsButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  detailsButtonText: {
    color: COLORS.white,
    fontWeight: 'bold',
  },
  closeButton: {
    position: 'absolute',
    top: 10,
    right: 10,
  },
  counter: {
    position: 'absolute',
    top: 60,
    left: 20,
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  counterText: {
    color: COLORS.white,
    fontWeight: 'bold',
    marginLeft: 8,
  },
});

export default MapScreen;
