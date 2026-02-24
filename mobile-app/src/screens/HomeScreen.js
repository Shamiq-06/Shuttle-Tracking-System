import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useTracking } from '../context/TrackingContext';
import { getActiveShuttles, getNearbyStops } from '../services/shuttleService';
import { COLORS, SIZES } from '../config/config';

const HomeScreen = ({ navigation }) => {
  const { user } = useAuth();
  const { userLocation } = useTracking();
  const [activeShuttles, setActiveShuttles] = useState([]);
  const [nearbyStops, setNearbyStops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadData();
  }, [userLocation]);

  const loadData = async () => {
    try {
      const shuttlesData = await getActiveShuttles();
      setActiveShuttles(shuttlesData);

      if (userLocation) {
        const stopsData = await getNearbyStops(
          userLocation.latitude,
          userLocation.longitude,
          2000
        );
        setNearbyStops(stopsData);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hello, {user?.firstName || 'Guest'}!</Text>
          <Text style={styles.subtitle}>Track your shuttle in real-time</Text>
        </View>
        <TouchableOpacity style={styles.notificationButton}>
          <Ionicons name="notifications-outline" size={28} color={COLORS.dark} />
        </TouchableOpacity>
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('Map')}
          >
            <Ionicons name="map" size={32} color={COLORS.primary} />
            <Text style={styles.actionText}>Live Map</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('Routes')}
          >
            <Ionicons name="bus" size={32} color={COLORS.secondary} />
            <Text style={styles.actionText}>Routes</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('Schedule')}
          >
            <Ionicons name="time" size={32} color={COLORS.warning} />
            <Text style={styles.actionText}>Schedule</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Active Shuttles */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Active Shuttles</Text>
          <Text style={styles.sectionCount}>{activeShuttles.length}</Text>
        </View>
        
        {activeShuttles.slice(0, 3).map((shuttle) => (
          <TouchableOpacity
            key={shuttle._id}
            style={styles.card}
            onPress={() => navigation.navigate('ShuttleDetail', { shuttleId: shuttle._id })}
          >
            <View style={styles.cardIcon}>
              <Ionicons name="bus" size={24} color={COLORS.white} />
            </View>
            <View style={styles.cardContent}>
              <Text style={styles.cardTitle}>{shuttle.vehicleNumber}</Text>
              <Text style={styles.cardSubtitle}>
                {shuttle.assignedRoute?.routeName || 'No route assigned'}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color="#999" />
          </TouchableOpacity>
        ))}

        {activeShuttles.length === 0 && (
          <Text style={styles.emptyText}>No active shuttles at the moment</Text>
        )}
      </View>

      {/* Nearby Stops */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Nearby Stops</Text>
          <Text style={styles.sectionCount}>{nearbyStops.length}</Text>
        </View>
        
        {nearbyStops.slice(0, 3).map((stop) => (
          <View key={stop._id} style={styles.card}>
            <View style={[styles.cardIcon, { backgroundColor: COLORS.secondary }]}>
              <Ionicons name="location" size={24} color={COLORS.white} />
            </View>
            <View style={styles.cardContent}>
              <Text style={styles.cardTitle}>{stop.name}</Text>
              <Text style={styles.cardSubtitle}>{stop.address}</Text>
            </View>
          </View>
        ))}

        {nearbyStops.length === 0 && (
          <Text style={styles.emptyText}>No nearby stops found</Text>
        )}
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 50,
    backgroundColor: COLORS.white,
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.dark,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
  notificationButton: {
    padding: 8,
  },
  section: {
    marginTop: 20,
    paddingHorizontal: 20,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionCard: {
    backgroundColor: COLORS.white,
    borderRadius: 15,
    padding: 20,
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 5,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  actionText: {
    marginTop: 10,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.dark,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.dark,
  },
  sectionCount: {
    fontSize: 14,
    color: '#666',
    backgroundColor: COLORS.light,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  cardIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.dark,
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    fontSize: 14,
    paddingVertical: 20,
  },
});

export default HomeScreen;
