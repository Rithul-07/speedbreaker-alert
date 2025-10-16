import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { Marker } from 'react-native-maps';
import { SvgXml } from 'react-native-svg';

const CustomMarker = ({ event, isPulsing }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (isPulsing) {
      Animated.sequence([
        Animated.timing(scaleAnim, { toValue: 1.5, duration: 500, useNativeDriver: true }),
        Animated.timing(scaleAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      ]).start();
    }
  }, [isPulsing]);

  return (
    <Marker coordinate={event.position}>
      <Animated.View style={[styles.markerWrapper, { transform: [{ scale: scaleAnim }] }]}>
        <View style={[styles.markerInner, { backgroundColor: event.iconBg }]}>
          <SvgXml xml={event.icon} width="20" height="20" />
        </View>
      </Animated.View>
    </Marker>
  );
};

const styles = StyleSheet.create({
  markerWrapper: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  markerInner: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 0, 0, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'white',
  },
});

export default CustomMarker;
