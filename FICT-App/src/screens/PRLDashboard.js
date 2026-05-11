import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, Alert } from 'react-native';
import { collection, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { db } from '../services/firebaseConfig';
import { COLORS } from '../utils/constants';
import CustomButton from '../components/CustomButton';

export default function PRLDashboard() {
  const [reports, setReports] = useState([]);
  const [feedbackInput, setFeedbackInput] = useState({}); // Store feedback per report ID

  useEffect(() => {
    // Fetch ALL reports for Principal view
    const unsubscribe = onSnapshot(collection(db, "reports"), (snapshot) => {
      const reportsList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setReports(reportsList);
    });
    return () => unsubscribe();
  }, []);

  const submitFeedback = async (reportId) => {
    const text = feedbackInput[reportId];
    if (!text) return Alert.alert("Error", "Please enter feedback");
    
    try {
      await updateDoc(doc(db, "reports", reportId), { prlFeedback: text });
      Alert.alert("Success", "Feedback sent to Lecturer");
      setFeedbackInput({ ...feedbackInput, [reportId]: "" });
    } catch (e) {
      Alert.alert("Error", e.message);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>PRINCIPAL DASHBOARD</Text>
      
      <View style={styles.statsRow}>
        <View style={[styles.statCard, { borderLeftColor: COLORS.primary }]}>
          <Text style={styles.statNum}>{reports.length}</Text>
          <Text style={styles.statLabel}>Total Lectures</Text>
        </View>
        <View style={[styles.statCard, { borderLeftColor: COLORS.success }]}>
           {/* Calc avg rating */}
          <Text style={styles.statNum}>
            {(reports.reduce((acc, curr) => acc + (curr.avgStudentRating || 0), 0) / (reports.length || 1)).toFixed(1)}
          </Text>
          <Text style={styles.statLabel}>Avg Rating</Text>
        </View>
      </View>

      <Text style={styles.header}>ALL LECTURE REPORTS</Text>
      
      {reports.map((report) => (
        <View key={report.id} style={styles.card}>
          <View style={styles.cardHeader}>
            <View>
              <Text style={styles.courseCode}>{report.courseCode}</Text>
              <Text style={styles.topic}>{report.topic}</Text>
            </View>
            <Text style={styles.ratingBadge}>{report.avgStudentRating || 0} ★</Text>
          </View>
          
          <View style={styles.rowInfo}>
            <Text style={styles.infoText}>📅 {report.date}</Text>
            <Text style={styles.infoText}>👥 Present: {report.actualStudents}</Text>
          </View>

          <View style={styles.feedbackSection}>
            <Text style={styles.label}>Add Feedback:</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter observations..."
              placeholderTextColor={COLORS.textSecondary}
              value={feedbackInput[report.id] || ""}
              onChangeText={(text) => setFeedbackInput({ ...feedbackInput, [report.id]: text })}
            />
            {report.prlFeedback ? (
               <Text style={styles.existingFeedback}>Prev: {report.prlFeedback}</Text>
            ) : null}
            <CustomButton 
              title="SEND FEEDBACK" 
              onPress={() => submitFeedback(report.id)} 
              type="secondary" 
              style={{marginTop: 5}}
            />
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: 20 },
  title: { fontSize: 28, color: COLORS.primary, marginBottom: 20 },
  statsRow: { flexDirection: 'row', gap: 15, marginBottom: 20 },
  statCard: { flex: 1, backgroundColor: COLORS.surface, padding: 15, borderRadius: 10, borderLeftWidth: 4 },
  statNum: { fontSize: 24, color: COLORS.text, fontWeight: 'bold' },
  statLabel: { color: COLORS.textSecondary },
  header: { fontSize: 18, color: COLORS.text, marginBottom: 15, fontWeight: 'bold' },
  card: { backgroundColor: COLORS.surface, padding: 15, borderRadius: 12, marginBottom: 20, borderWidth: 1, borderColor: COLORS.border },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 },
  courseCode: { color: COLORS.secondary, fontSize: 16, fontWeight: 'bold' },
  topic: { color: COLORS.text, fontSize: 14 },
  ratingBadge: { backgroundColor: COLORS.warning, color: '#000', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, fontWeight: 'bold' },
  rowInfo: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  infoText: { color: COLORS.textSecondary, fontSize: 13 },
  feedbackSection: {},
  label: { color: COLORS.text, fontSize: 12, marginBottom: 5 },
  input: { backgroundColor: '#1e222d', color: COLORS.text, padding: 10, borderRadius: 6, borderWidth: 1, borderColor: COLORS.border, marginBottom: 5 },
  existingFeedback: { color: COLORS.success, fontSize: 12, fontStyle: 'italic', marginBottom: 5 }
});