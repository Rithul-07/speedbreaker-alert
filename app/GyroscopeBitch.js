import React, { useEffect, useState } from "react";
import { View,Text,StyleSheet } from "react-native";
import { Gyroscope } from "expo-sensors";

export default function GyroscopeBitch() {
  const[data,setData]=useState({x:0,y:0,z:0});


  useEffect(() => {
    const charge=Gyroscope.addListener(gyroData => {
      setData(gyroData);
    } );
    
    
    Gyroscope.setUpdateInterval(500);

    return () => charge && charge.remove();
    }, []);
    
      return(
        <View style={styles.container}>
          <Text>Gyroscope:</Text>
          <Text>X:{data.x.toFixed(2)}</Text>
          <Text>Y:{data.y.toFixed(2)}</Text>
          <Text>Z:{data.z.toFixed(2)}</Text>
        </View>
      );
};

const styles=StyleSheet.create({
  container : {
     margin: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 5,
  },
});