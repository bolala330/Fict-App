import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '../services/firebaseConfig';
import { COLORS } from '../utils/constants';
import CustomButton from '../components/CustomButton';

export default function LecturerDashboard({ navigation }) {
  const { user } = useAuth();
  const [myCourses, setMyCourses] = useState([]);
  const [myReports, setMyReports] = useState([]);

  useEffect(() => {
    if (!user) return;

    const qCourses = query(collection(db, "courses"), where("assignedLecturerId", "==", user.uid));
    const unsubscribeCourses = onSnapshot(qCourses, (snapshot) => {
      setMyCourses(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    const qReports = query(collection(db, "reports"), where("lecturerId", "==", user.uid)); 
    const unsubscribeReports = onSnapshot(qReports, (snapshot) => {
      setMyReports(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => {
      unsubscribeCourses();
      unsubscribeReports();
    };
  }, [user]);

  return (
    <ScrollView 
      style={styles.container} 
      contentContainerStyle={styles.scrollContent}
    >
      <View style={styles.header}>
        <Text style={styles.greeting}>WELCOME BACK</Text>
        <Text style={styles.email}>{user?.email}</Text>
      </View>

      <View style={styles.actionSection}>
        <Text style={styles.sectionTitle}>MY ASSIGNED COURSES</Text>
        {myCourses.length === 0 && <Text style={styles.noData}>No courses assigned yet.</Text>}
        
        {myCourses.map((course) => (
          <View key={course.id} style={styles.courseCard}>
            {/* Added flex: 1 to this View so text takes available space and wraps */}
            <View style={styles.courseInfoContainer}>
              <Text style={styles.courseCode}>{course.code}</Text>
              <Text style={styles.courseName} numberOfLines={2}>{course.name}</Text>
            </View>
            <CustomButton 
              title="+ REPORT" 
              onPress={() => navigation.navigate('CreateReport', { course })} 
              style={styles.reportButton}
            />
          </View>
        ))}
      </View>

      <Text style={styles.sectionTitle}>MY RECENT REPORTS</Text>
      <View style={styles.reportsContainer}>
        {myReports.length === 0 && <Text style={styles.noData}>No reports submitted yet.</Text>}
        {myReports.map((item) => (
          <View key={item.id} style={styles.reportItem}>
             <Text style={styles.reportText}>{item.topic} - {item.date}</Text>
             <Text style={styles.reportSub}>Rating: {item.avgStudentRating || 'N/A'}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: COLORS.background, 
  },
  // Use contentContainerStyle for padding to ensure bg color fills height
  scrollContent: {
    padding: 20, 
    paddingBottom: 40, // Extra padding at bottom for scrolling
  },
  header: { 
    marginBottom: 20, 
    marginTop: 10, 
  },
  greeting: { 
    fontSize: 24, 
    color: COLORS.text, 
    fontWeight: '800', 
    letterSpacing: 1,
  },
  email: { 
    color: COLORS.secondary, 
    fontSize: 14, 
    marginTop: 4,
  },
  actionSection: { 
    marginBottom: 25, 
  },
  sectionTitle: { 
    color: COLORS.primary, 
    fontSize: 16, 
    fontWeight: 'bold',
    marginBottom: 12, 
    marginTop: 10, 
  },
  noData: { 
    color: COLORS.textSecondary, 
    fontStyle: 'italic', 
    marginBottom: 10, 
    textAlign: 'center',
    paddingVertical: 10,
  },
  courseCard: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    backgroundColor: COLORS.surface, 
    padding: 15, 
    borderRadius: 12, 
    marginBottom: 12, 
    borderWidth: 1, 
    borderColor: COLORS.border,
    // subtle shadow for depth
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  courseInfoContainer: {
    flex: 1, // Crucial: Allows text to use remaining width and wrap
    marginRight: 10, // Space between text and button
  },
  courseCode: { 
    color: COLORS.secondary, 
    fontSize: 16, 
    fontWeight: 'bold', 
  },
  courseName: { 
    color: COLORS.text, 
    fontSize: 14, 
    marginTop: 2,
  },
  reportButton: {
    width: 90, // Slightly tighter width
    paddingHorizontal: 5,
  },
  reportsContainer: {
    // Optional: if you want to limit height and scroll inside reports
    // maxHeight: 300, 
  },
  reportItem: { 
    backgroundColor: COLORS.surface, 
    padding: 15, 
    borderRadius: 10, 
    marginBottom: 10, 
    borderWidth: 1, 
    borderColor: COLORS.border,
  },
  reportText: { 
    color: COLORS.text, 
    fontWeight: '600', 
    fontSize: 15,
  },
  reportSub: { 
    color: COLORS.textSecondary, 
    fontSize: 13, 
    marginTop: 4 
  }
});