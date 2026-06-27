// src/components/LoadingPokeball.js
import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, Easing } from 'react-native';

export default function LoadingPokeball({ size = 60 }) {
  const rotation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.timing(rotation, {
        toValue: 1,
        duration: 1000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  const spin = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.ball,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            transform: [{ rotate: spin }],
          },
        ]}
      >
        <View style={[styles.topHalf, { height: size / 2 }]} />
        <View style={[styles.line, { top: size / 2 - 2 }]} />
        <View
          style={[
            styles.center,
            {
              width: size / 3.2,
              height: size / 3.2,
              borderRadius: size / 6.4,
              top: size / 2 - size / 6.4,
              left: size / 2 - size / 6.4,
            },
          ]}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { justifyContent: 'center', alignItems: 'center', padding: 20 },
  ball: {
    backgroundColor: '#fff',
    borderWidth: 3,
    borderColor: '#222',
    overflow: 'hidden',
  },
  topHalf: {
    backgroundColor: '#E3350D',
    width: '100%',
  },
  line: {
    position: 'absolute',
    width: '100%',
    height: 4,
    backgroundColor: '#222',
  },
  center: {
    position: 'absolute',
    backgroundColor: '#fff',
    borderWidth: 3,
    borderColor: '#222',
  },
});
