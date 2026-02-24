import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import { getRoute } from '../services/shuttleService';
import { COLORS } from '../config/config';

const RouteDetailScreen = ({ route, navigation }) => {
  const { routeId } = route.params;
  const [routeData, setRouteData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRouteDetails();
  }, [routeId]);

  const loadRouteDetails = async () => {
    try {
      const data = await getRoute(routeId);
      setRouteData(data);
    } catch (error) {
      console.error('Error loading route details:', error);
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

  if (!routeData) {
    return (
      <View style={styles.centerContainer}>
        <Text>Route not found</Text>
      </View>
    );
  }

  const coordinates = routeData.stops
    .sort((a, b) => a.sequence - b.sequence)
    .map((stop) => ({
      latitude: stop.stopId.location.coordinates[1],
      longitude: stop.stopId.location.coordinates[0],
    }));

  const initialRegion = coordinates[0]
    ? {
        latitude: coordinates[0].latitude,
        longitude: coordinates[0].longitude,
        latitudeDelta: 0.1,
        longitudeDelta: 0.1,
      }
    : null;

  return (
    <ScrollView style={styles.container}>
      {/* Map View */}
      {initialRegion && (
        <MapView
          provider={PROVIDER_GOOGLE}
          style={styles.map}
          initialRegion={initialRegion}
        >
          <Polyline
            coordinates={coordinates}
            strokeColor={routeData.color || COLORS.primary}
            strokeWidth={4}
          />
          
          {routeData.stops
            .sort((a, b) => a.sequence - b.sequence)
            .map((stop, index) => (
              <Marker
                key={stop.stopId._id}
                coordinate={{
                  latitude: stop.stopId.location.coordinates[1],
                  longitude: stop.stopId.location.coordinates[0],
                }}
                title={stop.stopId.name}
              >
                <View style={[
                  styles.stopMarker,
                  index === 0 && styles.startMarker,
                  index === routeData.stops.length - 1 && styles.endMarker,
                ]}>
                  <Text style={styles.stopNumber}>{index + 1}</Text>
                </View>
              </Marker>
            ))}
        </MapView>
      )}

      {/* Route Info */}
      <View style={styles.infoContainer}>
        <View style={styles.header}>
          <View style={[styles.badge, { backgroundColor: routeData.color || COLORS.primary }]}>
            <Text style={styles.badgeText}>{routeData.routeNumber}</Text>
          </View>
          <View style={styles.headerInfo}>
            <Text style={styles.routeName}>{routeData.routeName}</Text>
            <Text style={styles.routeType}>{routeData.routeType}</Text>
          </View>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Ionicons name="location" size={24} color={COLORS.primary} />
            <Text style={styles.statValue}>{routeData.stops?.length || 0}</Text>
            <Text style={styles.statLabel}>Stops</Text>
          </View>
          <View style={styles.statItem}>
            <Ionicons name="time" size={24} color={COLORS.primary} />
            <Text style={styles.statValue}>{routeData.averageDuration}</Text>
            <Text style={styles.statLabel}>Minutes</Text>
          </View>
          <View style={styles.statItem}>
            <Ionicons name="speedometer" size={24} color={COLORS.primary} />
            <Text style={styles.statValue}>{routeData.distance}</Text>
            <Text style={styles.statLabel}>Kilometers</Text>
          </View>
        </View>

        {/* Operating Hours */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Operating Hours</Text>
          <View style={styles.operatingHoursCard}>
            <Ionicons name="time-outline" size={20} color={COLORS.primary} />
            <Text style={styles.operatingHoursText}>
              {routeData.operatingHours?.start} - {routeData.operatingHours?.end}
            </Text>
          </View>
          <View style={styles.frequencyCard}>
            <Ionicons name="repeat-outline" size={20} color={COLORS.secondary} />
            <Text style={styles.frequencyText}>
              Every {routeData.frequency} minutes
            </Text>
          </View>
        </View>

        {/* Stops List */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Stops ({routeData.stops?.length})</Text>
          {routeData.stops
            .sort((a, b) => a.sequence - b.sequence)
            .map((stop, index) => (
              <View key={stop.stopId._id} style={styles.stopItem}>
                <View style={styles.stopSequence}>
                  <Text style={styles.stopSequenceText}>{index + 1}</Text>
                  {index < routeData.stops.length - 1 && (
                    <View style={styles.stopConnector} />
                  )}
                </View>
                <View style={styles.stopDetails}>
                  <Text style={styles.stopName}>{stop.stopId.name}</Text>
                  <Text style={styles.stopAddress}>{stop.stopId.address}</Text>
                  <Text style={styles.stopTime}>
                    ~{stop.estimatedTime} min from start
                  </Text>
                </View>
              </View>
            ))}
        </View>
      </View>
    </ScrollView>
  );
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
    height: 300,
  },
  stopMarker: {
    backgroundColor: COLORS.secondary,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.white,
  },
  startMarker: {
    backgroundColor: COLORS.success,
  },
  endMarker: {
    backgroundColor: COLORS.danger,
  },
  stopNumber: {
    color: COLORS.white,
    fontWeight: 'bold',
    fontSize: 14,
  },
  infoContainer: {
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  badge: {
    width: 60,
    height: 60,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  badgeText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  headerInfo: {
    flex: 1,
  },
  routeName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.dark,
  },
  routeType: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
    textTransform: 'capitalize',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 20,
    backgroundColor: COLORS.white,
    borderRadius: 15,
    marginBottom: 20,
  },
  statItem: {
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
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.dark,
    marginBottom: 12,
  },
  operatingHoursCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
  },
  operatingHoursText: {
    fontSize: 16,
    color: COLORS.dark,
    marginLeft: 12,
    fontWeight: '600',
  },
  frequencyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: 15,
    borderRadius: 12,
  },
  frequencyText: {
    fontSize: 16,
    color: COLORS.dark,
    marginLeft: 12,
    fontWeight: '600',
  },
  stopItem: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  stopSequence: {
    alignItems: 'center',
    marginRight: 15,
  },
  stopSequenceText: {
    backgroundColor: COLORS.primary,
    color: COLORS.white,
    width: 28,
    height: 28,
    borderRadius: 14,
    textAlign: 'center',
    lineHeight: 28,
    fontWeight: 'bold',
    fontSize: 14,
  },
  stopConnector: {
    width: 2,
    flex: 1,
    backgroundColor: COLORS.light,
    marginTop: 4,
  },
  stopDetails: {
    flex: 1,
    backgroundColor: COLORS.white,
    padding: 12,
    borderRadius: 10,
  },
  stopName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.dark,
    marginBottom: 4,
  },
  stopAddress: {
    fontSize: 13,
    color: '#666',
    marginBottom: 4,
  },
  stopTime: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '500',
  },
});

export default RouteDetailScreen;
