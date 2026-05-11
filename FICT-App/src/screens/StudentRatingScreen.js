import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { collection, onSnapshot, updateDoc, doc, query, where, getDocs } from 'firebase/firestore';
import { db } from '../services/firebaseConfig';
import { COLORS } from '../utils/constants';
import CustomButton from '../components/CustomButton';

export default function StudentRatingScreen() {
  const { user } = useAuth();
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [courseReports, setCourseReports] = useState({}); // Object to store reports by courseCode

  useEffect(() => {
    if (!user) return;

    // 1. Fetch Courses the student is enrolled in
    const qCourses = query(collection(db, "courses"), where("enrolledStudents", "array-contains", user.uid));
    const unsubscribeCourses = onSnapshot(qCourses, (snapshot) => {
      const courses = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setEnrolledCourses(courses);
    });
    return () => unsubscribeCourses();
  }, [user]);

  // 2. Fetch ALL reports and map them to course codes
  useEffect(() => {
    const unsubscribeReports = onSnapshot(collection(db, "reports"), (snapshot) => {
      const allReports = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      
      // Group reports by courseCode
      const grouped = {};
      allReports.forEach(report => {
        if (!grouped[report.courseCode]) {
          grouped[report.courseCode] = [];
        }
        grouped[report.courseCode].push(report);
      });
      setCourseReports(grouped);
    });
    return () => unsubscribeReports();
  }, []);

  const handleRate = async (reportId, rating) => {
    try {
      const reportRef = doc(db, "reports", reportId);
      await updateDoc(reportRef, { avgStudentRating: rating });
      Alert.alert("Success", "Rating Submitted!");
    } catch (e) {
      Alert.alert("Error", e.message);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>MY ENROLLED COURSES</Text>
      
      {enrolledCourses.length === 0 ? (
        <Text style={styles.noData}>You are not enrolled in any courses yet.</Text>
      ) : (
        enrolledCourses.map((course) => {
          // Find reports for this specific course
          const reports = courseReports[course.code] || [];
          
          return (
            <View key={course.id} style={styles.courseCard}>
              <View style={styles.courseHeader}>
                <Text style={styles.code}>{course.code}</Text>
                <Text style={styles.name}>{course.name}</Text>
                <Text style={styles.lecturer}>Lecturer: {course.assignedLecturerName || "TBA"}</Text>
              </View>

              {/* Render Reports/Lectures for this course */}
              {reports.length === 0 ? (
                <View style={styles.noReportBox}>
                  <Text style={styles.noReportText}>No lectures uploaded yet.</Text>
                </View>
              ) : (
                reports.map((report) => (
                  <View key={report.id} style={styles.lectureItem}>
                    <View style={styles.lectureInfo}>
                      <Text style={styles.topicTitle}>{report.topic}</Text>
                      <Text style={styles.dateText}>📅 {report.date}</Text>
                      <Text style={styles.dateText}>Attendance: {report.actualStudents}/{report.totalRegistered}</Text>
                    </View>
                    
                    <View style={styles.ratingRow}>
                      <Text style={styles.currentRating}>
                        {report.avgStudentRating ? `Current: ${report.avgStudentRating}★` : "Not Rated"}
                      </Text>
                      <View style={styles.stars}>
                        {[1, 2, 3, 4, 5].map((star) => (
                          <TouchableOpacity key={star} onPress={() => handleRate(report.id, star)}>
                            <Text style={[styles.starText, star <= report.avgStudentRating && styles.activeStar]}>★</Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    </View>
                  </View>
                ))
              )}
            </View>
          );
        })
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: 20 },
  header: { fontSize: 24, color: COLORS.secondary, marginBottom: 20, fontWeight: 'bold' },
  noData: { color: COLORS.textSecondary, fontStyle: 'italic', textAlign: 'center', marginTop: 20 },
  
  courseCard: { backgroundColor: COLORS.surface, borderRadius: 12, padding: 15, marginBottom: 20, borderWidth: 1, borderColor: COLORS.border },
  courseHeader: { marginBottom: 15, borderBottomWidth: 1, borderBottomColor: COLORS.border, paddingBottom: 10 },
  code: { color: COLORS.primary, fontSize: 18, fontWeight: 'bold' },
  name: { color: COLORS.text, fontSize: 16 },
  lecturer: { color: COLORS.textSecondary, fontSize: 12, marginTop: 2 },
  
  noReportBox: { padding: 10, backgroundColor: '#1e222d', borderRadius: 8 },
  noReportText: { color: '#666', textAlign: 'center', fontSize: 12 },

  lectureItem: { backgroundColor: '#1e222d', padding: 10, borderRadius: 8, marginTop: 10 },
  lectureInfo: { marginBottom: 10 },
  topicTitle: { color: COLORS.text, fontSize: 14, fontWeight: 'bold' },
  dateText: { color: COLORS.textSecondary, fontSize: 11, marginTop: 2 },
  
  ratingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 5 },
  currentRating: { color: '#FFD700', fontSize: 12, fontWeight: 'bold' },
  stars: { flexDirection: 'row' },
  starText: { fontSize: 20, color: '#444', marginLeft: 4 },
  activeStar: { color: '#FFD700' }
});