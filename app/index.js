import React, { useState, useEffect } from "react";
import { StyleSheet, View, StatusBar } from "react-native";
import MapView from "react-native-maps";
import * as Location from "expo-location";
import * as Haptics from "expo-haptics";
import { collection, addDoc, getDocs } from "firebase/firestore";
import { db } from "../firebase";
import { Accelerometer, Gyroscope } from "expo-sensors";

import SensorHUD from "./SensorHud"; 
import CustomMarker from "./CustomMarker";

const MIN_SPEED_THRESHOLD = 3; 


const eventTypes = {
  "Speed Breaker": {
    id: 'speed-breaker',
    icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="#DC2626"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" /></svg>`,
    iconBg: '#FECACA',
  },
  "Curve": {
    id: 'curve',
    icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="#D97706"><path stroke-linecap="round" stroke-linejoin="round" d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3" /></svg>`,
    iconBg: '#FDE68A', 
  },
  "Curve with bump": {
    id: 'curve-bump',
    icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="#EA580C"><path stroke-linecap="round" stroke-linejoin="round" d="M11.25 4.5l7.5 7.5-7.5 7.5" /></svg>`,
    iconBg: '#FFEDD5', 
  }
};


export default function App() {
  const [location, setLocation] = useState(null);
  const [markers, setMarkers] = useState([]);
  const [accelData, setAccelData] = useState({ x: 0, y: 0, z: 0 });
  const [gyroData, setGyroData] = useState({ x: 0, y: 0, z: 0 });
  const [lastBump, setLastBump] = useState(0);

  
  useEffect(() => {
    Accelerometer.setUpdateInterval(500);
    Gyroscope.setUpdateInterval(500);

    const accelSubscription = Accelerometer.addListener(setAccelData);
    const gyroSubscription = Gyroscope.addListener(setGyroData);

    return () => {
      accelSubscription.remove();
      gyroSubscription.remove();
    };
  }, []);

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") return;
      
      const locationUp = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.BestForNavigation, timeInterval: 1000, distanceInterval: 1 },
        (newLocation) => setLocation(newLocation.coords)
      );
      return () => locationUp.remove();
    })();
  }, []);

  useEffect(() => {
    if (!location) return;
    
    const detectBump = async () => {
      if (location.speed < MIN_SPEED_THRESHOLD) {
        return; 
      }

      const accelMag = Math.sqrt(accelData.x ** 2 + accelData.y ** 2 + accelData.z ** 2);
      const gyroMag = Math.sqrt(gyroData.x ** 2 + gyroData.y ** 2 + gyroData.z ** 2);
      const bumpThresh = 1.8;
      const curveThresh = 2.5;
      let label = null;
      const time = Date.now();

      if (accelMag > bumpThresh && gyroMag < curveThresh) label = "Speed Breaker";
      else if (accelMag < bumpThresh && gyroMag > curveThresh) label = "Curve";
      else if (accelMag > bumpThresh && gyroMag > curveThresh) label = "Curve with bump";

      if (label && time - lastBump > 4000) {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        setLastBump(time);
        const newMarker = { latitude: location.latitude, longitude: location.longitude, timestamp: time, label };
        setMarkers((prev) => [...prev, newMarker]);
        try {
          await addDoc(collection(db, "speedbreakers"), newMarker);
        } catch (error) {
          console.error(error);
        }
      }
    };
    detectBump();
  }, [accelData, gyroData, location]);

  useEffect(() => {
    const fetchMarkers = async () => {
      try {
        const snapshot = await getDocs(collection(db, "speedbreakers"));
        const data = snapshot.docs.map((doc) => doc.data());
        setMarkers(data);
      } catch (error) {
        console.error(error);
      }
    };
    fetchMarkers();
  }, []);


  if (!location) return <View style={styles.container}></View>;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <MapView
        style={styles.map}
        region={{
          latitude: location.latitude,
          longitude: location.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
        showsUserLocation
        followsUserLocation
      >
        
        {markers.map((marker, index) => {
          
          const eventStyle = eventTypes[marker.label] || eventTypes["Speed Breaker"];
          return (
            <CustomMarker
              key={index}
              event={{
                ...eventStyle, 
                position: { latitude: marker.latitude, longitude: marker.longitude }
              }}
              
              isPulsing={false} 
            />
          );
        })}
      </MapView>

      <SensorHUD accelData={accelData} gyroData={gyroData} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
});

