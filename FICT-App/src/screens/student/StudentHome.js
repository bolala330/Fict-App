import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { getDoc, doc } from 'firebase/firestore';
import { db, auth } from '../../services/firebaseConfig';
import ReportListScreen from '../common/ReportListScreen';

export default function StudentHome({ navigation, route }) {
  const [myClasses, setMyClasses] = useState([]);
  const [loadingClasses, setLoadingClasses] = useState(false);  
  const [selectedClass, setSelectedClass] = useState(null); 

  useEffect(() => {
    fetchStudentClasses();
  }, []);

  // Fetch Real Enrolled Classes from Firestore
  const fetchStudentClasses = async () => {
    setLoadingClasses(true);
    try {
      const userDoc = await getDoc(doc(db, "users", auth.currentUser.uid));
      if (userDoc.exists()) {
        const data = userDoc.data();
        setMyClasses(data.registeredClasses || []);
      } else {
        Alert.alert("Error", "User profile not found.");
      }
    } catch (error) {
      console.error("Error fetching classes:", error);
      Alert.alert("Error", "Could not load your classes.");
    } finally {
      setLoadingClasses(false);
    }
  };

  // Generic handler for buttons (shows Alert instead of navigating)
  const handleNavigate = (featureName) => {
    Alert.alert("Coming Soon", `The ${featureName} feature is coming soon.`);
  };

  return (
    // MAIN LAYOUT: Row (Left Sidebar + Right Content)
    <View style={styles.mainContainer}>
      
      {/* --- LEFT SIDEBAR (ENROLLED CLASSES) --- */}
      <View style={styles.sidebarContainer}>
        <ScrollView contentContainerStyle={styles.sidebarContent} showsVerticalScrollIndicator={true}>
          <Text style={styles.sidebarHeader}>MY ENROLLED</Text>
          
          {/* "All Lectures" Option */}
          <TouchableOpacity 
            style={[styles.sidebarItem, selectedClass === null && styles.sidebarItemActive]} 
            onPress={() => setSelectedClass(null)} 
          >
            <Text style={styles.sidebarIcon}>📋</Text>
            <Text style={styles.sidebarLabel}>All Lectures</Text>
          </TouchableOpacity>

          {/* List of Specific Classes */}
          {loadingClasses ? (
            <ActivityIndicator color="#94a3b8" style={{ marginTop: 20 }} />
          ) : (
            myClasses.map((clsName, index) => (
              <TouchableOpacity 
                key={index} 
                style={[styles.sidebarItem, selectedClass === clsName && styles.sidebarItemActive]} 
                onPress={() => setSelectedClass(clsName)} 
              >
                <Text style={styles.sidebarIcon}>📚</Text>
                <Text style={styles.sidebarLabel}>{clsName}</Text>
              </TouchableOpacity>
            ))
          )}

          {myClasses.length === 0 && !loadingClasses && (
            <Text style={styles.sidebarEmpty}>No classes enrolled.</Text>
          )}
        </ScrollView>
      </View>

      {/* --- RIGHT CONTENT AREA --- */}
      <View style={styles.contentArea}>
        
        {/* HEADER CARD */}
        <View style={styles.headerCard}>
          <Text style={styles.headerText}>STUDENT PORTAL</Text>
          <Text style={styles.headerSub}>
            {selectedClass ? selectedClass : "All Enrolled Classes"}
          </Text>
        </View>

        {/* CLASS INFO CARD (Appears when a class is clicked) */}
        {selectedClass && (
          <View style={styles.classInfoCard}>
            <View style={styles.classInfoHeader}>
              <Text style={styles.classInfoTitle}>{selectedClass}</Text>
              <TouchableOpacity 
                style={styles.closeFilterBtn} 
                onPress={() => setSelectedClass(null)}
              >
                <Text style={styles.closeFilterText}>✕</Text>
              </TouchableOpacity>
            </View>

            {/* --- FUNCTIONING BUTTONS GRID --- */}
            <View style={styles.buttonGrid}>
              <TouchableOpacity 
                style={styles.actionBtn} 
                onPress={() => handleNavigate("Schedule")}
              >
                <Text style={styles.btnIcon}>📅</Text>
                <Text style={styles.btnLabel}>Schedule</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.actionBtn} 
                onPress={() => handleNavigate("Classmates")}
              >
                <Text style={styles.btnIcon}>👥</Text>
                <Text style={styles.btnLabel}>Classmates</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.actionBtn} 
                onPress={() => handleNavigate("Materials")}
              >
                <Text style={styles.btnIcon}>📁</Text>
                <Text style={styles.btnLabel}>Materials</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.actionBtn} 
                onPress={() => handleNavigate("Announcements")}
              >
                <Text style={styles.btnIcon}>📢</Text>
                <Text style={styles.btnLabel}>Notify</Text>
              </TouchableOpacity>
            </View>

            {/* Divider */}
            <View style={styles.divider}></View>

            {/* Info Text */}
            <View style={styles.infoSection}>
               <View style={styles.infoRow}>
                 <Text style={styles.infoIcon}>⭐</Text>
                 <Text style={styles.infoText}>Scroll down to view lectures and rate them.</Text>
               </View>
            </View>
          </View>
        )}

        {/* THE LIST SCREEN */}
        <View style={styles.listWrapper}>
          <ReportListScreen 
            navigation={navigation} 
            route={{ params: { role: 'Student', selectedClass: selectedClass } }} 
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: { 
    flex: 1, 
    flexDirection: 'row', // Side-by-side layout
    backgroundColor: '#f1f5f9' 
  },
  
  // --- LEFT SIDEBAR STYLES ---
  sidebarContainer: { 
    width: 100, 
    backgroundColor: '#1e293b', 
    borderRightWidth: 1, 
    borderRightColor: '#e2e8f0' 
  },
  sidebarContent: { 
    paddingVertical: 20 
  },
  sidebarHeader: {
    color: '#94a3b8',
    fontSize: 10,
    fontWeight: 'bold',
    marginBottom: 15,
    paddingHorizontal: 10,
    textTransform: 'uppercase',
    letterSpacing: 1
  },
  sidebarItem: { 
    alignItems: 'center', 
    paddingVertical: 15, 
    borderBottomWidth: 1, 
    borderBottomColor: '#1e293b' 
  },
  sidebarItemActive: {
    backgroundColor: '#334155',
  },
  sidebarIcon: { 
    fontSize: 20, 
    marginBottom: 5 
  },
  sidebarLabel: { 
    color: '#cbd5e1', 
    fontSize: 10, 
    fontWeight: 'bold', 
    textAlign: 'center'
  },
  sidebarEmpty: {
    color: '#64748b',
    fontSize: 10,
    textAlign: 'center',
    marginTop: 20,
    fontStyle: 'italic'
  },
  
  // --- RIGHT CONTENT STYLES ---
  contentArea: { 
    flex: 1, // Takes remaining space
  },
  headerCard: { 
    backgroundColor: '#1e293b', 
    padding: 20, 
    marginBottom: 15 
  },
  headerText: { 
    color: '#fff', 
    fontSize: 24, 
    fontWeight: 'bold', 
    marginBottom: 2, 
    textAlign: 'center'
  },
  headerSub: { 
    color: '#94a3b8', 
    fontSize: 12, 
    textAlign: 'center', 
    fontWeight: '500', 
    marginBottom: 20
  },
  
  // --- CLASS INFO CARD STYLES ---
  classInfoCard: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 20,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#1e293b',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5
  },
  classInfoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20
  },
  classInfoTitle: {
    color: '#1e293b',
    fontSize: 22,
    fontWeight: '800',
    flex: 1
  },
  closeFilterBtn: {
    padding: 8,
    borderRadius: 15,
    backgroundColor: '#f1f5f9'
  },
  closeFilterText: {
    color: '#64748b',
    fontSize: 16
  },
  // Button Grid Styles
  buttonGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15
  },
  actionBtn: {
    backgroundColor: '#f8fafc',
    flex: 1,
    paddingVertical: 15,
    marginHorizontal: 4,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    flexDirection: 'row',
    opacity: 0.6 // Slightly dimmed to look disabled
  },
  btnIcon: {
    fontSize: 22,
    marginRight: 6,
    color: '#475569'
  },
  btnLabel: {
    color: '#1e293b',
    fontSize: 11,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 0.5
  },
  divider: {
    height: 1,
    backgroundColor: '#e2e8f0',
    marginVertical: 15
  },
  infoSection: {
    backgroundColor: '#f8fafc',
    padding: 15,
    borderRadius: 8,
    marginTop: 10
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center'
  },
  infoIcon: {
    fontSize: 18,
    marginRight: 10
  },
  infoText: {
    fontSize: 14,
    color: '#475569'
  },
  
  listWrapper: {
    flex: 1
  }
});