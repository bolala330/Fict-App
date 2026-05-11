import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { COLORS } from '../utils/constants';
import CustomButton from '../components/CustomButton';

export default function PLDashboard({ navigation }) {
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>PROGRAM LEADER</Text>
      
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Course Management</Text>
        <CustomButton 
          title="MANAGE COURSES & ASSIGN" 
          onPress={() => navigation.navigate('AssignLecturers')} 
          type="secondary" 
          style={{marginTop:10}} 
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Reports</Text>
        <CustomButton 
          title="VIEW REPORTS" 
          onPress={() => navigation.navigate('ViewFeedback')} 
          type="secondary" 
          style={{marginTop:10}} 
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: 20 },
  title: { fontSize: 28, color: COLORS.primary, marginBottom: 20 },
  card: { backgroundColor: COLORS.surface, padding: 20, borderRadius: 12, marginBottom: 20, borderWidth: 1, borderColor: COLORS.border },
  cardTitle: { color: COLORS.text, fontSize: 18, fontWeight: 'bold', marginBottom: 10 },
});