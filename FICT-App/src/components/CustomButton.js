import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { COLORS } from '../utils/constants';

export default function CustomButton({ title, onPress, type = 'primary', disabled, loading }) {
  return (
    <TouchableOpacity
      style={[
        styles.button, 
        type === 'primary' ? styles.primaryBtn : styles.secondaryBtn,
        disabled && styles.disabledBtn
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator color={type === 'primary' ? '#000' : '#fff'} size="small" />
      ) : (
        <Text style={[
          styles.text, 
          type === 'primary' ? styles.primaryText : styles.secondaryText
        ]}>
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    width: '100%',
    // Balanced Padding: Good height without being too small
    paddingVertical: 14, 
    paddingHorizontal: 20, 
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  secondaryBtn: {
    backgroundColor: 'transparent',
    borderColor: COLORS.secondary,
  },
  primaryText: {
    color: '#000', // Dark text on bright cyan background
    fontWeight: 'bold',
    fontSize: 15, // Slightly larger for readability
    letterSpacing: 1,
    textAlign: 'center',
  },
  secondaryText: {
    color: COLORS.secondary, // Neon green text
    fontWeight: 'bold',
    fontSize: 15, // Slightly larger for readability
    textAlign: 'center',
  },
  disabledBtn: {
    opacity: 0.5,
    shadowOpacity: 0,
  }
});