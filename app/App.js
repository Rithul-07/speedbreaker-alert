import React, { useEffect, useState, useRef } from "react";
import { StyleSheet, View, StatusBar, Text, Alert, AppState } from "react-native";
import MapView from "react-native-maps";
import * as Location from "expo-location";
import * as Haptics from "expo-haptics";
import { Accelerometer, Gyroscope } from "expo-sensors";
import { db } from "../firebase";
import { collection, addDoc, onSnapshot } from "firebase/firestore"; 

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
  const [isReady, setIsReady] = useState(false); 
  const [markers, setMarkers] = useState([]);
  const [accelData, setAccelData] = useState({ x: 0, y: 0, z: 0 });
  const [gyroData, setGyroData] = useState({ x: 0, y: 0, z: 0 });
  const [lastBump, setLastBump] = useState(0);
  
  const [lastDetectedLabel, setLastDetectedLabel] = useState("None");
  const [errorMsg, setErrorMsg] = useState(null);

  
  useEffect(() => {
    Accelerometer.setUpdateInterval(100); 
    Gyroscope.setUpdateInterval(100);

    const accelSubscription = Accelerometer.addListener(setAccelData);
    const gyroSubscription = Gyroscope.addListener(setGyroData);

    return () => {
      accelSubscription.remove();
      gyroSubscription.remove();
    };
  }, []);

  useEffect(() => {
    const checkPermissionsAndWatch = async () => {
      let { status } = await Location.getForegroundPermissionsAsync();
      
      if (status !== "granted") {
        setErrorMsg("Location access is required. Please check app settings and restart.");
        
        let { status: newStatus } = await Location.requestForegroundPermissionsAsync();
        if (newStatus !== 'granted') {
          Alert.alert("Permission Required", "Location access is required for navigation. Please check app settings and restart the app.");
          return;
        }
      }

      const locationUpSubscription = await Location.watchPositionAsync(
        { 
          accuracy: Location.Accuracy.Balanced, 
          timeInterval: 1000, 
          distanceInterval: 10 
        },
        (newLocation) => {
          setLocation(newLocation.coords);
          if (!isReady) setIsReady(true);
        }
      );
      
      return locationUpSubscription;
    };

    let locationSubscription;
    checkPermissionsAndWatch().then(sub => {
      if (sub) {
        locationSubscription = sub;
      }
    }).catch(error => {
      console.error("Location initialization error:", error);
      setErrorMsg("Failed to initialize location services. Please restart the app.");
      Alert.alert("Error", "Failed to start GPS services. Please restart the application.");
    });
    
    const handleAppStateChange = (nextAppState) => {
      if (nextAppState === 'active') {
        checkPermissionsAndWatch().then(sub => {
          if (sub) {
            locationSubscription = sub;
          }
        });
      }
    };

    const appStateSubscription = AppState.addEventListener('change', handleAppStateChange);

    return () => {
      if (locationSubscription && locationSubscription.remove) {
        locationSubscription.remove();
      }
      appStateSubscription.remove();
    };
  }, []);

  useEffect(() => {
    if (!location) return;
    
    const detectBump = async () => {
      const speed = location.speed || 0;
      const speedKmH = speed * 3.6; 
      
      if (speed < MIN_SPEED_THRESHOLD) {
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
        setLastDetectedLabel(label); 
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        setLastBump(time);
        
        const newMarker = { 
          latitude: location.latitude, 
          longitude: location.longitude, 
          timestamp: time, 
          label,
          speed: speedKmH.toFixed(1)
        };

        try {
          if (!db) {
            console.error("Firestore DB is not initialized.");
            return;
          }
          await addDoc(collection(db, "speedbreakers"), newMarker);
        } catch (error) {
          console.error("Firebase save error:", error);
        }
      }
    };
    detectBump();
  }, [accelData, gyroData, location]);

  
  useEffect(() => {
    if (!db) {
      console.error("Firestore DB is not initialized for fetch.");
      return;
    }

    const unsubscribe = onSnapshot(collection(db, "speedbreakers"), (snapshot) => {
      const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setMarkers(data);
    }, (error) => {
      console.error("Firebase fetch error:", error);
      setErrorMsg("Failed to fetch markers from the database.");
      Alert.alert("Error", "Failed to fetch markers. Please check your connection and restart the app.");
    });

    return () => unsubscribe();
  }, []);


  if (!isReady || !location) { // CHECK isReady here
    return (
      <View style={styles.container}>
        <Text style={{ fontSize: 18, color: '#333' }}>
          {errorMsg || "Waiting for location permissions and GPS signal..."}
        </Text>
        {errorMsg && (
          <Text style={{ fontSize: 14, color: '#E53E3E', marginTop: 10 }}>
            App may require a restart after granting permissions.
          </Text>
        )}
      </View>
    );
  }

  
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
        
        {markers.length > 0 && Array.isArray(markers) && Object.keys(eventTypes).length > 0 && markers.map((marker, index) => {
          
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

      
      <View style={styles.sensorHudWrapper}>
          <SensorHUD accelData={accelData} gyroData={gyroData} lastDetectedLabel={lastDetectedLabel} />
      </View>
    
      
      <View style={styles.debugOverlay}>
        <Text style={styles.debugText}>Speed: {(location.speed * 3.6).toFixed(1)} km/h</Text>
        <Text style={styles.debugText}>Last Event: {lastDetectedLabel}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  
  debugOverlay: {
    position: 'absolute',
    top: 50, 
    left: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 10,
    padding: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    zIndex: 10,
    marginRight: 10, 
  },
  debugText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
    marginHorizontal: 5,
  },
  
  sensorHudWrapper: {
    position: 'absolute',
    top: 50, 
    right: 10,
    zIndex: 10,
  }
});
