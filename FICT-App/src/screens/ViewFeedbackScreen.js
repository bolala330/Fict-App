import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { collection, onSnapshot, orderBy } from 'firebase/firestore';
import { db } from '../services/firebaseConfig';
import { COLORS } from '../utils/constants';

export default function ViewFeedbackScreen() {
  const [reports, setReports] = useState([]);

  useEffect(() => {
    // Fetch reports ordered by date
    const unsubscribe = onSnapshot(collection(db, "reports"), (snapshot) => {
      const reportsList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setReports(reportsList);
    });
    return () => unsubscribe();
  }, []);

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>SYSTEM ANALYTICS</Text>

      {/* SECTION 1: PRL FEEDBACK */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>PRL SUPERVISION FEEDBACK</Text>
        {reports.filter(r => r.prlFeedback).length === 0 ? (
            <Text style={styles.emptyMsg}>No feedback submitted yet.</Text>
        ) : (
            reports.filter(r => r.prlFeedback).map((item) => (
            <View key={item.id} style={styles.feedbackCard}>
                <View style={styles.cardHeader}>
                <Text style={styles.courseCode}>{item.courseCode}</Text>
                <Text style={styles.week}>{item.date}</Text>
                </View>
                <Text style={styles.comment}>"{item.prlFeedback}"</Text>
            </View>
            ))
        )}
      </View>

      {/* SECTION 2: STUDENT RATINGS */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>STENT RATING PERFORMANCE</Text>
        {reports.map((item) => (
          <View key={item.id} style={styles.ratingCard}>
            <View style={styles.ratingRow}>
              <Text style={styles.courseCode}>{item.courseCode}</Text>
              <View style={styles.starContainer}>
                <Text style={styles.star}>★</Text>
                <Text style={styles.ratingNum}>{item.avgStudentRating || 0}/5</Text>
              </View>
            </View>
            <Text style={styles.detail}>Topic: {item.topic}</Text>
            <Text style={styles.detail}>Lecturer: {item.lecturerName}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: 20 },
  header: { fontSize: 24, color: COLORS.primary, marginBottom: 20, textAlign: 'center' },
  section: { marginBottom: 30 },
  sectionTitle: { color: COLORS.secondary, fontSize: 18, marginBottom: 15, fontWeight: 'bold' },
  emptyMsg: { color: COLORS.textSecondary, fontStyle: 'italic', marginLeft: 10 },
  
  feedbackCard: { backgroundColor: COLORS.surface, padding: 15, borderRadius: 10, marginBottom: 10, borderLeftWidth: 4, borderLeftColor: COLORS.primary },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  courseCode: { color: COLORS.text, fontWeight: 'bold', fontSize: 16 },
  week: { color: COLORS.textSecondary, fontSize: 14 },
  comment: { color: '#ccc', fontStyle: 'italic', lineHeight: 20, fontSize: 14 },

  ratingCard: { backgroundColor: COLORS.surface, padding: 15, borderRadius: 10, marginBottom: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  ratingRow: { flexDirection: 'row', alignItems: 'center' },
  starContainer: { flexDirection: 'row', alignItems: 'center', marginLeft: 10 },
  star: { color: '#FFD700', fontSize: 20, marginRight: 5 },
  ratingNum: { color: COLORS.text, fontWeight: 'bold', fontSize: 18 },
  detail: { color: COLORS.textSecondary, fontSize: 12, marginTop: 2 }
});