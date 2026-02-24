import io from 'socket.io-client';
import { SOCKET_URL } from '../config/config';

class SocketService {
  socket = null;

  connect(token) {
    this.socket = io(SOCKET_URL, {
      transports: ['websocket'],
      auth: {
        token: token
      }
    });

    this.socket.on('connect', () => {
      console.log('Socket connected:', this.socket.id);
    });

    this.socket.on('disconnect', () => {
      console.log('Socket disconnected');
    });

    this.socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  trackShuttle(shuttleId) {
    if (this.socket) {
      this.socket.emit('track_shuttle', shuttleId);
    }
  }

  stopTracking(shuttleId) {
    if (this.socket) {
      this.socket.emit('stop_tracking', shuttleId);
    }
  }

  onLocationUpdate(callback) {
    if (this.socket) {
      this.socket.on('location_update', callback);
    }
  }

  offLocationUpdate() {
    if (this.socket) {
      this.socket.off('location_update');
    }
  }

  updateLocation(data) {
    if (this.socket) {
      this.socket.emit('update_location', data);
    }
  }
}

export default new SocketService();
