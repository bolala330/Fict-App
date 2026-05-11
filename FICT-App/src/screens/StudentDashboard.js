import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { COLORS } from '../utils/constants';
import CustomButton from '../components/CustomButton';

export default function StudentDashboard({ navigation }) {
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>STUDENT PORTAL</Text>
      <Text style={styles.sub}>Welcome to LUCT Student Hub</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Attendance Rate</Text>
        <Text style={styles.value}>92%</Text>
      </View>
      
      <CustomButton 
        title="RATE LECTURES" 
        onPress={() => navigation.navigate('RateLectures')} 
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: 20 },
  title: { fontSize: 28, color: COLORS.secondary, marginBottom: 5 },
  sub: { color: COLORS.textSecondary, marginBottom: 20 },
  card: { backgroundColor: COLORS.surface, padding: 20, borderRadius: 10, marginBottom: 20 },
  label: { color: COLORS.textSecondary, fontSize: 14 },
  value: { color: COLORS.text, fontSize: 24, marginTop: 5, fontWeight: 'bold' }
});