import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import moment from 'moment';
import { getAllTrips } from '../services/shuttleService';
import { COLORS } from '../config/config';

const ScheduleScreen = ({ navigation }) => {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(moment());
  const [filter, setFilter] = useState('all'); // all, scheduled, in_progress, completed

  useEffect(() => {
    loadSchedule();
  }, [selectedDate, filter]);

  const loadSchedule = async () => {
    try {
      const filterStatus = filter === 'all' ? null : filter;
      const data = await getAllTrips(filterStatus, selectedDate.format('YYYY-MM-DD'));
      setTrips(data);
    } catch (error) {
      console.error('Error loading schedule:', error);
    } finally {
      setLoading(false);
    }
  };

  const changeDate = (days) => {
    setSelectedDate(moment(selectedDate).add(days, 'days'));
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'scheduled':
        return '#95a5a6';
      case 'in_progress':
        return COLORS.primary;
      case 'completed':
        return COLORS.success;
      case 'cancelled':
        return COLORS.danger;
      case 'delayed':
        return COLORS.warning;
      default:
        return COLORS.dark;
    }
  };

  const renderTripItem = ({ item }) => (
    <TouchableOpacity
      style={styles.tripCard}
      onPress={() => navigation.navigate('ShuttleDetail', { shuttleId: item.shuttle._id })}
    >
      <View style={[styles.statusIndicator, { backgroundColor: getStatusColor(item.status) }]} />
      
      <View style={styles.tripContent}>
        <View style={styles.tripHeader}>
          <Text style={styles.tripNumber}>{item.tripNumber}</Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
            <Text style={styles.statusText}>{item.status}</Text>
          </View>
        </View>

        <View style={styles.routeInfo}>
          <Ionicons name="bus" size={16} color="#666" />
          <Text style={styles.vehicleNumber}>{item.shuttle.vehicleNumber}</Text>
          <Text style={styles.separator}>•</Text>
          <Text style={styles.routeName}>{item.route.routeName}</Text>
        </View>

        <View style={styles.timeInfo}>
          <View style={styles.timeItem}>
            <Ionicons name="time-outline" size={16} color={COLORS.primary} />
            <Text style={styles.timeLabel}>Start:</Text>
            <Text style={styles.timeValue}>
              {moment(item.scheduledStartTime).format('HH:mm')}
            </Text>
          </View>
          <View style={styles.timeItem}>
            <Ionicons name="time-outline" size={16} color={COLORS.secondary} />
            <Text style={styles.timeLabel}>End:</Text>
            <Text style={styles.timeValue}>
              {moment(item.scheduledEndTime).format('HH:mm')}
            </Text>
          </View>
        </View>

        {item.status === 'in_progress' && item.eta && (
          <View style={styles.etaInfo}>
            <Ionicons name="navigate" size={14} color={COLORS.primary} />
            <Text style={styles.etaText}>
              ETA: {moment(item.eta.nextStop?.estimatedArrival).format('HH:mm')}
            </Text>
            {item.eta.nextStop?.estimatedDelayMinutes > 0 && (
              <Text style={styles.delayText}>
                ({item.eta.nextStop.estimatedDelayMinutes} min delay)
              </Text>
            )}
          </View>
        )}
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Schedule</Text>
      </View>

      {/* Date Selector */}
      <View style={styles.dateSelector}>
        <TouchableOpacity onPress={() => changeDate(-1)} style={styles.dateButton}>
          <Ionicons name="chevron-back" size={24} color={COLORS.primary} />
        </TouchableOpacity>
        
        <View style={styles.dateDisplay}>
          <Text style={styles.dateText}>
            {selectedDate.format('ddd, MMM D, YYYY')}
          </Text>
          {selectedDate.isSame(moment(), 'day') && (
            <Text style={styles.todayBadge}>Today</Text>
          )}
        </View>
        
        <TouchableOpacity onPress={() => changeDate(1)} style={styles.dateButton}>
          <Ionicons name="chevron-forward" size={24} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterContainer}>
        {['all', 'scheduled', 'in_progress', 'completed'].map((status) => (
          <TouchableOpacity
            key={status}
            style={[
              styles.filterTab,
              filter === status && styles.filterTabActive,
            ]}
            onPress={() => setFilter(status)}
          >
            <Text
              style={[
                styles.filterText,
                filter === status && styles.filterTextActive,
              ]}
            >
              {status.replace('_', ' ')}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Trips List */}
      <FlatList
        data={trips}
        renderItem={renderTripItem}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="calendar-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>No trips scheduled</Text>
          </View>
        }
      />
    </View>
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
    padding: 20,
    paddingTop: 50,
    backgroundColor: COLORS.white,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.dark,
  },
  dateSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.white,
    padding: 15,
    marginTop: 10,
    marginHorizontal: 20,
    borderRadius: 12,
  },
  dateButton: {
    padding: 8,
  },
  dateDisplay: {
    alignItems: 'center',
  },
  dateText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.dark,
  },
  todayBadge: {
    fontSize: 12,
    color: COLORS.primary,
    marginTop: 4,
    fontWeight: 'bold',
  },
  filterContainer: {
    flexDirection: 'row',
    padding: 20,
    paddingBottom: 10,
  },
  filterTab: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginHorizontal: 4,
    borderRadius: 8,
    backgroundColor: COLORS.light,
    alignItems: 'center',
  },
  filterTabActive: {
    backgroundColor: COLORS.primary,
  },
  filterText: {
    fontSize: 12,
    color: '#666',
    textTransform: 'capitalize',
    fontWeight: '600',
  },
  filterTextActive: {
    color: COLORS.white,
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  tripCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: 12,
    marginBottom: 12,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  statusIndicator: {
    width: 4,
  },
  tripContent: {
    flex: 1,
    padding: 15,
  },
  tripHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  tripNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.dark,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  statusText: {
    fontSize: 11,
    color: COLORS.white,
    fontWeight: 'bold',
    textTransform: 'capitalize',
  },
  routeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  vehicleNumber: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.dark,
    marginLeft: 6,
  },
  separator: {
    marginHorizontal: 8,
    color: '#999',
  },
  routeName: {
    fontSize: 14,
    color: '#666',
    flex: 1,
  },
  timeInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  timeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  timeLabel: {
    fontSize: 12,
    color: '#666',
    marginLeft: 6,
    marginRight: 4,
  },
  timeValue: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.dark,
  },
  etaInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.light,
  },
  etaText: {
    fontSize: 12,
    color: COLORS.primary,
    marginLeft: 6,
    fontWeight: '600',
  },
  delayText: {
    fontSize: 11,
    color: COLORS.warning,
    marginLeft: 6,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 15,
  },
});

export default ScheduleScreen;
