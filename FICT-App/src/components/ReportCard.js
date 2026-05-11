// src/components/ReportCard.js
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS } from '../utils/constants';

export default function ReportCard({ item, onPress }) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
      {/* Top Row: Course & Week */}
      <View style={styles.cardHeader}>
        <Text style={styles.courseCode}>{item.courseCode}</Text>
        <View style={styles.weekBadge}>
          <Text style={styles.weekText}>Week {item.week}</Text>
        </View>
      </View>

      {/* Main Content */}
      <Text style={styles.topic}>{item.topic}</Text>
      
      {/* Bottom Row: Date & Lecturer */}
      <View style={styles.cardFooter}>
        <Text style={styles.date}>{item.date}</Text>
        <Text style={styles.lecturer}>{item.lecturerName}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#2a3b55', // Subtle border
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  courseCode: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: 'bold',
  },
  weekBadge: {
    backgroundColor: 'rgba(0, 242, 255, 0.1)', // Transparent Cyan
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  weekText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: 'bold',
  },
  topic: {
    color: COLORS.text,
    fontSize: 18,
    marginBottom: 12,
    lineHeight: 24,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#2a3b55',
    paddingTop: 10,
  },
  date: {
    color: COLORS.textSecondary,
    fontSize: 13,
  },
  lecturer: {
    color: COLORS.secondary, // Neon Green
    fontSize: 13,
    fontWeight: 'bold',
  },
});