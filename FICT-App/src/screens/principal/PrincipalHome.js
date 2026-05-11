import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity, ScrollView, TextInput } from 'react-native';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../../services/firebaseConfig';

export default function PrincipalHome({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState([]);
  const [classes, setClasses] = useState([]);
  
  // Search States
  const [searchStats, setSearchStats] = useState('');
  const [searchClasses, setSearchClasses] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch Reports for Stats
      const snapReports = await getDocs(collection(db, "reports"));
      const reports = snapReports.docs.map(d => d.data());
      const analysis = {};

      reports.forEach(r => {
        if (!r.lecturerId) return;
        if (!analysis[r.lecturerId]) {
          analysis[r.lecturerId] = { name: r.lecturerName || 'Unknown', reports: 0, ratingSum: 0, ratingCount: 0 };
        }
        analysis[r.lecturerId].reports += 1;
        if (r.studentRating) {
          analysis[r.lecturerId].ratingSum += r.studentRating;
          analysis[r.lecturerId].ratingCount += 1;
        }
      });

      const list = Object.keys(analysis).map(key => ({
        id: key,
        ...analysis[key],
        avg: analysis[key].ratingCount > 0 ? (analysis[key].ratingSum / analysis[key].ratingCount).toFixed(1) : 'N/A'
      }));
      setStats(list);

      // Fetch All Classes (Courses)
      const snapClasses = await getDocs(collection(db, "classes"));
      setClasses(snapClasses.docs.map(d => ({ id: d.id, ...d.data() })));

    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (avg) => {
    if (avg === 'N/A') return '#cbd5e1';
    if (parseFloat(avg) >= 4) return '#22c55e'; 
    if (parseFloat(avg) >= 3) return '#eab308'; 
    return '#ef4444'; 
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerCard}>
        <Text style={styles.headerText}>PRL Dashboard</Text>
        <Text style={styles.headerSub}>Faculty Monitoring & Reports</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* DASHBOARD NAVIGATION MODULES */}
        <View style={styles.menuGrid}>
          <TouchableOpacity 
            style={styles.menuItem} 
            onPress={() => navigation.navigate('PRLReports')}
          >
            <Text style={styles.menuIcon}>📄</Text>
            <Text style={styles.menuLabel}>View Reports</Text>
            <Text style={styles.menuSub}>Check & Add Feedback</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem}>
            <Text style={styles.menuIcon}>📊</Text>
            <Text style={styles.menuLabel}>Analytics</Text>
            <Text style={styles.menuSub}>Performance Stats</Text>
          </TouchableOpacity>
        </View>

        {/* MODULE: RATING & MONITORING */}
        <Text style={styles.sectionTitle}>Lecturer Performance</Text>
        <TextInput 
          style={styles.searchInput} 
          placeholder="Search Lecturers..." 
          value={searchStats}
          onChangeText={setSearchStats}
          placeholderTextColor="#64748b"
        />
        {loading ? <ActivityIndicator size="large" color="#0f172a" style={{marginTop:50}} /> : (
          <FlatList
            data={stats.filter(item => item.name.toLowerCase().includes(searchStats.toLowerCase()))}
            keyExtractor={i => i.id}
            scrollEnabled={false} 
            renderItem={({ item }) => (
              <View style={styles.card}>
                <Text style={styles.name}>{item.name}</Text>
                <View style={styles.row}>
                  <View style={styles.stat}>
                    <Text style={styles.statLabel}>Reports</Text>
                    <Text style={styles.statValue}>{item.reports}</Text>
                  </View>
                  <View style={styles.stat}>
                    <Text style={styles.statLabel}>Avg Rating</Text>
                    <Text style={[styles.statValue, { color: getStatusColor(item.avg) }]}>
                      {item.avg}
                    </Text>
                  </View>
                </View>
                {item.avg !== 'N/A' && (
                  <Text style={styles.status}>
                    Status: {parseFloat(item.avg) >= 3.5 ? 'Performing Well' : 'Requires Attention'}
                  </Text>
                )}
              </View>
            )}
          />
        )}

        {/* MODULE: CLASSES & COURSES */}
        <Text style={[styles.sectionTitle, {marginTop: 30}]}>All Classes & Courses</Text>
        <TextInput 
          style={styles.searchInput} 
          placeholder="Search Courses..." 
          value={searchClasses}
          onChangeText={setSearchClasses}
          placeholderTextColor="#64748b"
        />
        <FlatList
          data={classes.filter(c => 
            c.courseName?.toLowerCase().includes(searchClasses.toLowerCase()) || 
            c.className?.toLowerCase().includes(searchClasses.toLowerCase())
          )}
          keyExtractor={i => i.id}
          scrollEnabled={false}
          renderItem={({ item }) => (
            <View style={styles.cardSmall}>
              <Text style={styles.courseText}>{item.courseName} ({item.courseCode})</Text>
              <Text style={styles.classText}>{item.className}</Text>
              <Text style={styles.lecturerText}>Lecturer: {item.lecturerName}</Text>
            </View>
          )}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  headerCard: { backgroundColor: '#0f172a', padding: 30, borderBottomLeftRadius: 30, borderBottomRightRadius: 30, marginBottom: 20 },
  headerText: { color: '#fff', fontSize: 28, fontWeight: 'bold', marginBottom: 5 },
  headerSub: { color: '#94a3b8', fontSize: 14 },
  scrollContent: { paddingBottom: 20 },
  menuGrid: { flexDirection: 'row', marginHorizontal: 20, marginBottom: 20 },
  menuItem: { flex: 1, backgroundColor: '#fff', padding: 15, borderRadius: 15, marginHorizontal: 5, alignItems: 'center', elevation: 2, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5 },
  menuIcon: { fontSize: 32, marginBottom: 5 },
  menuLabel: { fontSize: 16, fontWeight: 'bold', color: '#1e293b' },
  menuSub: { fontSize: 12, color: '#64748b' },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', marginLeft: 20, marginBottom: 15, color: '#1e293b' },
  searchInput: { backgroundColor: '#fff', padding: 12, borderRadius: 8, marginBottom: 15, marginHorizontal: 20, borderWidth: 1, borderColor: '#e2e8f0' },
  card: { backgroundColor: '#fff', marginHorizontal: 20, marginBottom: 15, padding: 20, borderRadius: 15, elevation: 2, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5 },
  name: { fontSize: 18, fontWeight: 'bold', color: '#1e293b', marginBottom: 15 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  stat: { alignItems: 'center' },
  statLabel: { fontSize: 12, color: '#64748b', marginBottom: 5 },
  statValue: { fontSize: 22, fontWeight: 'bold', color: '#0f172a' },
  status: { marginTop: 15, paddingTop: 10, borderTopWidth: 1, borderColor: '#e2e8f0', fontSize: 13, color: '#475569', fontWeight: '500' },
  // For Classes List
  cardSmall: { backgroundColor: '#fff', marginHorizontal: 20, marginBottom: 10, padding: 15, borderRadius: 10, borderWidth: 1, borderColor: '#e2e8f0' },
  courseText: { fontSize: 16, fontWeight: 'bold', color: '#1e293b' },
  classText: { fontSize: 14, color: '#475569', marginTop: 2 },
  lecturerText: { fontSize: 12, color: '#94a3b8', marginTop: 2 }
});