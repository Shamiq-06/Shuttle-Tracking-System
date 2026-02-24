import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import moment from 'moment';
import { getShuttleCurrentLocation } from '../services/shuttleService';
import { useTracking } from '../context/TrackingContext';
import { COLORS } from '../config/config';

const ShuttleDetailScreen = ({ route }) => {
  const { shuttleId } = route.params;
  const [shuttleData, setShuttleData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { trackedShuttles, trackShuttle } = useTracking();

  useEffect(() => {
    loadShuttleDetails();
    trackShuttle(shuttleId);
  }, [shuttleId]);

  useEffect(() => {
    if (trackedShuttles[shuttleId] && shuttleData) {
      setShuttleData({
        ...shuttleData,
        shuttle: {
          ...shuttleData.shuttle,
          currentLocation: {
            coordinates: [
              trackedShuttles[shuttleId].longitude,
              trackedShuttles[shuttleId].latitude,
            ],
          },
          speed: trackedShuttles[shuttleId].speed,
          heading: trackedShuttles[shuttleId].heading,
        },
      });
    }
  }, [trackedShuttles]);

  const loadShuttleDetails = async () => {
    try {
      const data = await getShuttleCurrentLocation(shuttleId);
      setShuttleData(data);
    } catch (error) {
      console.error('Error loading shuttle details:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (!shuttleData) {
    return (
      <View style={styles.centerContainer}>
        <Text>Shuttle not found</Text>
      </View>
    );
  }

  const shuttle = shuttleData.shuttle;
  const location = shuttle.currentLocation;

  return (
    <ScrollView style={styles.container}>
      {/* Map View */}
      {location && location.coordinates && (
        <MapView
          provider={PROVIDER_GOOGLE}
          style={styles.map}
          initialRegion={{
            latitude: location.coordinates[1],
            longitude: location.coordinates[0],
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          }}
        >
          <Marker
            coordinate={{
              latitude: location.coordinates[1],
              longitude: location.coordinates[0],
            }}
            rotation={shuttle.heading || 0}
            title={shuttle.vehicleNumber}
          >
            <View style={styles.shuttleMarker}>
              <Ionicons name="bus" size={28} color={COLORS.white} />
            </View>
          </Marker>
        </MapView>
      )}

      <View style={styles.content}>
        {/* Shuttle Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.vehicleNumber}>{shuttle.vehicleNumber}</Text>
            <Text style={styles.registrationNumber}>
              {shuttle.registrationNumber}
            </Text>
          </View>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: getStatusColor(shuttle.status) },
            ]}
          >
            <Text style={styles.statusText}>{shuttle.status}</Text>
          </View>
        </View>

        {/* Live Stats */}
        <View style={styles.statsCard}>
          <Text style={styles.sectionTitle}>Live Statistics</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statBox}>
              <Ionicons name="speedometer" size={24} color={COLORS.primary} />
              <Text style={styles.statValue}>{Math.round(shuttle.speed || 0)}</Text>
              <Text style={styles.statLabel}>km/h</Text>
            </View>
            <View style={styles.statBox}>
              <Ionicons name="compass" size={24} color={COLORS.secondary} />
              <Text style={styles.statValue}>{shuttle.heading || 0}°</Text>
              <Text style={styles.statLabel}>Heading</Text>
            </View>
            <View style={styles.statBox}>
              <Ionicons name="time" size={24} color={COLORS.warning} />
              <Text style={styles.statValue}>
                {moment(shuttle.lastUpdated).fromNow(true)}
              </Text>
              <Text style={styles.statLabel}>ago</Text>
            </View>
          </View>
        </View>

        {/* Route Information */}
        {shuttle.assignedRoute && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Current Route</Text>
            <View style={styles.routeInfo}>
              <View style={styles.routeBadge}>
                <Text style={styles.routeNumber}>
                  {shuttle.assignedRoute.routeNumber}
                </Text>
              </View>
              <View style={styles.routeDetails}>
                <Text style={styles.routeName}>
                  {shuttle.assignedRoute.routeName}
                </Text>
                <Text style={styles.routeDescription}>
                  {shuttle.assignedRoute.description}
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Vehicle Information */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Vehicle Information</Text>
          
          <View style={styles.infoRow}>
            <Ionicons name="car" size={20} color="#666" />
            <Text style={styles.infoLabel}>Model:</Text>
            <Text style={styles.infoValue}>{shuttle.model}</Text>
          </View>

          {shuttle.manufacturer && (
            <View style={styles.infoRow}>
              <Ionicons name="business" size={20} color="#666" />
              <Text style={styles.infoLabel}>Manufacturer:</Text>
              <Text style={styles.infoValue}>{shuttle.manufacturer}</Text>
            </View>
          )}

          <View style={styles.infoRow}>
            <Ionicons name="people" size={20} color="#666" />
            <Text style={styles.infoLabel}>Capacity:</Text>
            <Text style={styles.infoValue}>
              {shuttle.capacity.seated} seated
              {shuttle.capacity.standing > 0 && `, ${shuttle.capacity.standing} standing`}
            </Text>
          </View>

          {shuttle.features && shuttle.features.length > 0 && (
            <View style={styles.featuresContainer}>
              <Text style={styles.featuresLabel}>Features:</Text>
              <View style={styles.featuresTags}>
                {shuttle.features.map((feature) => (
                  <View key={feature} style={styles.featureTag}>
                    <Text style={styles.featureText}>{feature.replace('_', ' ')}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </View>

        {/* Driver Information */}
        {shuttle.assignedDriver && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Driver Information</Text>
            <View style={styles.driverInfo}>
              <View style={styles.driverAvatar}>
                <Ionicons name="person" size={32} color={COLORS.white} />
              </View>
              <View style={styles.driverDetails}>
                <Text style={styles.driverName}>
                  {shuttle.assignedDriver.firstName} {shuttle.assignedDriver.lastName}
                </Text>
                <Text style={styles.driverMeta}>
                  Employee ID: {shuttle.assignedDriver.employeeId}
                </Text>
                <Text style={styles.driverMeta}>
                  License: {shuttle.assignedDriver.licenseNumber}
                </Text>
              </View>
            </View>
          </View>
        )}
      </View>
    </ScrollView>
  );
};

const getStatusColor = (status) => {
  switch (status) {
    case 'active':
      return COLORS.success;
    case 'inactive':
      return '#95a5a6';
    case 'maintenance':
      return COLORS.warning;
    case 'out_of_service':
      return COLORS.danger;
    default:
      return COLORS.primary;
  }
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  map: {
    height: 250,
  },
  shuttleMarker: {
    backgroundColor: COLORS.primary,
    width: 50,
    height: 50,
    borderRadius: 25,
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
  content: {
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerLeft: {
    flex: 1,
  },
  vehicleNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.dark,
  },
  registrationNumber: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    color: COLORS.white,
    fontWeight: 'bold',
    textTransform: 'capitalize',
  },
  statsCard: {
    backgroundColor: COLORS.white,
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.dark,
    marginBottom: 15,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statBox: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.dark,
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
  },
  routeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  routeBadge: {
    backgroundColor: COLORS.primary,
    width: 50,
    height: 50,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  routeNumber: {
    color: COLORS.white,
    fontWeight: 'bold',
    fontSize: 16,
  },
  routeDetails: {
    flex: 1,
  },
  routeName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.dark,
    marginBottom: 4,
  },
  routeDescription: {
    fontSize: 14,
    color: '#666',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.light,
  },
  infoLabel: {
    fontSize: 14,
    color: '#666',
    marginLeft: 10,
    flex: 1,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.dark,
    flex: 2,
  },
  featuresContainer: {
    marginTop: 10,
  },
  featuresLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  featuresTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  featureTag: {
    backgroundColor: COLORS.light,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    marginRight: 8,
    marginBottom: 8,
  },
  featureText: {
    fontSize: 12,
    color: COLORS.dark,
    textTransform: 'capitalize',
  },
  driverInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  driverAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  driverDetails: {
    flex: 1,
  },
  driverName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.dark,
    marginBottom: 4,
  },
  driverMeta: {
    fontSize: 13,
    color: '#666',
    marginBottom: 2,
  },
});

export default ShuttleDetailScreen;
