import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';

const SensorHUD = ({ accelData, gyroData }) => {
  return (
    <View style={styles.hudContainer}>
      <Text style={styles.hudTitle}>Live Sensor Data</Text>
      <View style={styles.dataRow}>
        <View style={styles.dataColumn}>
          <Text style={styles.dataLabel}>Accel:</Text>
          <Text style={styles.dataText}>
            X: {accelData.x.toFixed(2)}
            {'\n'}
            Y: {accelData.y.toFixed(2)}
            {'\n'}
            Z: {accelData.z.toFixed(2)}
          </Text>
        </View>
        <View style={styles.dataColumn}>
          <Text style={styles.dataLabel}>Gyro:</Text>
          <Text style={styles.dataText}>
            X: {gyroData.x.toFixed(2)}
            {'\n'}
            Y: {gyroData.y.toFixed(2)}
            {'\n'}
            Z: {gyroData.z.toFixed(2)}
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  hudContainer: {
    position: 'absolute',
    top: 50,
    right: 15,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    padding: 10,
    borderRadius: 12,
   
    elevation: 8,
    
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  hudTitle: {
    color: '#E5E7EB',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  dataRow: {
    flexDirection: 'row',
  },
  dataColumn: {
    marginRight: 15,
  },
  dataLabel: {
    color: '#D1D5DB',
    fontSize: 12,
  },
  dataText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace',
  },
});

export default SensorHUD;

