import React from "react";
import { View, Text, StyleSheet, Animated, Easing } from 'react-native';
import { SvgXml } from 'react-native-svg';

const EventAlert = ({ event }) => {
  
  const slideAnim = useRef(new Animated.Value(0)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  
  useEffect(() => {
    
    if (event) {
      
      Animated.sequence([
        
        Animated.timing(slideAnim, {
          toValue: 1,
          duration: 600,
         
          easing: Easing.bezier(0.68, -0.55, 0.27, 1.55),
          useNativeDriver: true, 
        }),
        Animated.timing(progressAnim, {
          toValue: 1,
          duration: 3000, 
          useNativeDriver: false, 
        }),
        
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 400,
          easing: Easing.ease,
          useNativeDriver: true,
        }),
      ]).start(() => {
        
        progressAnim.setValue(0);
      });
    }
  }, [event]); 

  
  if (!event) {
    return null;
  }

  
  const slideUp = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [200, 0], 
  });

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <Animated.View style={[styles.alertContainer, { transform: [{ translateY: slideUp }] }]}>
      <View style={styles.content}>
        <View style={[styles.iconContainer, { backgroundColor: event.iconBg }]}>
          {}
          <SvgXml xml={event.icon} width="28" height="28" />
        </View>
        <View style={styles.textContainer}>
          <Text style={styles.title}>{event.title}</Text>
          <Text style={styles.subtitle}>{event.subtitle}</Text>
        </View>
      </View>
      <View style={styles.progressBarContainer}>
        <Animated.View style={[styles.progressBar, { width: progressWidth, backgroundColor: event.progressBg }]} />
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  alertContainer: {
    position: 'absolute',
    bottom: 40,
    left: 15,
    right: 15,
    backgroundColor: 'white',
    borderRadius: 16,
    
    elevation: 10,
    
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    overflow: 'hidden',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContainer: {
    marginLeft: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
  },
  progressBarContainer: {
    height: 4,
    backgroundColor: '#E5E7EB',
  },
  progressBar: {
    height: 4,
  },
});

export default EventAlert;

