import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { collection, addDoc, getDocs, query, where, doc, updateDoc, arrayUnion } from 'firebase/firestore';
import { db } from '../../services/firebaseConfig';

export default function PLHome({ navigation }) {
  const [form, setForm] = useState({ className: '', course: '', code: '', lecturerId: '', totalReg: '' });
  const [lecturers, setLecturers] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState(''); 

  // Enrollment Form State
  const [enrollmentForm, setEnrollmentForm] = useState({ studentId: '', classNameToAssign: '' });
  const [students, setStudents] = useState([]);
  const [enrollLoading, setEnrollLoading] = useState(false);

  // NEW: State to control which view is active based on Sidebar click
  const [activeTab, setActiveTab] = useState('assign'); // 'assign' | 'enroll' | 'list'

  const loadData = async () => {
    try {
      const l = await getDocs(query(collection(db, "users"), where("role", "==", "Lecturer")));
      setLecturers(l.docs.map(d => ({ id: d.id, ...d.data() })));
      
      const c = await getDocs(collection(db, "classes"));
      setClasses(c.docs.map(d => ({ id: d.id, ...d.data() })));

      const s = await getDocs(query(collection(db, "users"), where("role", "==", "Student")));
      setStudents(s.docs.map(d => ({ id: d.id, ...d.data() })));
      
    } catch (error) {
      Alert.alert("Error", error.message);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleAssign = async () => {
    if (!form.className || !form.lecturerId) return Alert.alert("Missing Info", "Fill all fields and select a lecturer");
    setLoading(true);
    try {
      const lec = lecturers.find(l => l.id === form.lecturerId);
      await addDoc(collection(db, "classes"), {
        className: form.className,
        courseName: form.course,
        courseCode: form.code,
        totalRegistered: form.totalReg, 
        lecturerId: form.lecturerId,
        lecturerName: lec.name,
        createdAt: new Date()
      });
      Alert.alert("Success", "Class assigned successfully");
      setForm({ className: '', course: '', code: '', lecturerId: '', totalReg: '' });
      loadData();
    } catch (e) { 
      Alert.alert("Error", e.message); 
    } finally { 
      setLoading(false); 
    }
  };

  const handleEnrollStudent = async () => {
    if (!enrollmentForm.studentId || !enrollmentForm.classNameToAssign) {
      return Alert.alert("Missing Info", "Please select a student and a class.");
    }
    setEnrollLoading(true);
    try {
      await updateDoc(doc(db, "users", enrollmentForm.studentId), {
        registeredClasses: arrayUnion(enrollmentForm.classNameToAssign)
      });
      
      Alert.alert("Success", "Student enrolled in class successfully");
      setEnrollmentForm({ studentId: '', classNameToAssign: '' });
    } catch (e) { 
      Alert.alert("Error", e.message); 
    } finally { 
      setEnrollLoading(false); 
    }
  };

  const filteredClasses = classes.filter(c => 
    c.className?.toLowerCase().includes(search.toLowerCase()) || 
    c.courseName?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    // MAIN LAYOUT: Row (Left Sidebar + Right Content)
    <View style={styles.mainContainer}>
      
      {/* --- LEFT SIDEBAR (SCROLL BAR) --- */}
      <View style={styles.sidebarContainer}>
        <ScrollView contentContainerStyle={styles.sidebarContent} showsVerticalScrollIndicator={true}>
          <TouchableOpacity 
            style={[styles.sidebarItem, activeTab === 'assign' && styles.sidebarItemActive]} 
            onPress={() => setActiveTab('assign')}
          >
            <Text style={styles.sidebarIcon}>📚</Text>
            <Text style={styles.sidebarLabel}>Assign Class</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.sidebarItem, activeTab === 'enroll' && styles.sidebarItemActive]} 
            onPress={() => setActiveTab('enroll')}
          >
            <Text style={styles.sidebarIcon}>🎓</Text>
            <Text style={styles.sidebarLabel}>Enroll Student</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.sidebarItem, activeTab === 'list' && styles.sidebarItemActive]} 
            onPress={() => setActiveTab('list')}
          >
            <Text style={styles.sidebarIcon}>📋</Text>
            <Text style={styles.sidebarLabel}>View Assignments</Text>
          </TouchableOpacity>
          
          {/* Link to external Reports screen */}
          <TouchableOpacity 
            style={[styles.sidebarItem, styles.sidebarItemSecondary]} 
            onPress={() => navigation.navigate('PLReports')}
          >
            <Text style={styles.sidebarIcon}>📊</Text>
            <Text style={styles.sidebarLabel}>Reports Data</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      {/* --- RIGHT CONTENT AREA --- */}
      <View style={styles.contentArea}>
        <ScrollView style={styles.innerScroll}>
          
          {/* Header Card */}
          <View style={styles.headerCard}>
            <Text style={styles.headerText}>PL Administration</Text>
            <Text style={styles.headerSub}>Manage Courses & Classes</Text>
          </View>

          {/* CONDITIONAL RENDERING BASED ON SIDEBAR TAB */}
          {activeTab === 'assign' && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Assign New Class</Text>
              <TextInput style={styles.input} placeholder="Class Name (e.g. SE Yr 2 A)" value={form.className} onChangeText={t => setForm({...form, className: t})} placeholderTextColor="#64748b" />
              <TextInput style={styles.input} placeholder="Course Name" value={form.course} onChangeText={t => setForm({...form, course: t})} placeholderTextColor="#64748b" />
              <TextInput style={styles.input} placeholder="Course Code" value={form.code} onChangeText={t => setForm({...form, code: t})} placeholderTextColor="#64748b" />
              <TextInput style={styles.input} placeholder="Total Registered Students" keyboardType="numeric" value={form.totalReg} onChangeText={t => setForm({...form, totalReg: t})} placeholderTextColor="#64748b" />
              
              <Text style={styles.label}>Select Lecturer</Text>
              <View style={styles.picker}>
                <Picker selectedValue={form.lecturerId} onValueChange={v => setForm({...form, lecturerId: v})}>
                  <Picker.Item label="-- Choose --" value="" />
                  {lecturers.map(l => <Picker.Item key={l.id} label={l.name} value={l.id} />)}
                </Picker>
              </View>

              <TouchableOpacity style={styles.btn} onPress={handleAssign} disabled={loading}>
                {loading ? <ActivityIndicator color="#fff"/> : <Text style={styles.btnText}>Assign Class</Text>}
              </TouchableOpacity>
            </View>
          )}

          {activeTab === 'enroll' && (
            <View style={[styles.card, styles.enrollCard]}>
              <Text style={[styles.cardTitle, styles.enrollTitle]}>Enroll Student</Text>
              <Text style={styles.subLabel}>Add a student to an existing class</Text>

              <Text style={styles.label}>Select Student</Text>
              <View style={styles.picker}>
                <Picker 
                  selectedValue={enrollmentForm.studentId} 
                  onValueChange={v => setEnrollmentForm({...enrollmentForm, studentId: v})}
                >
                  <Picker.Item label="-- Choose Student --" value="" />
                  {students.map(s => <Picker.Item key={s.id} label={`${s.name} (${s.email})`} value={s.id} />)}
                </Picker>
              </View>

              <Text style={styles.label}>Select Class to Join</Text>
              <View style={styles.picker}>
                <Picker 
                  selectedValue={enrollmentForm.classNameToAssign} 
                  onValueChange={v => setEnrollmentForm({...enrollmentForm, classNameToAssign: v})}
                >
                  <Picker.Item label="-- Choose Class --" value="" />
                  {classes.map(c => <Picker.Item key={c.id} label={c.className} value={c.className} />)}
                </Picker>
              </View>

              <TouchableOpacity style={[styles.btn, styles.btnEnroll]} onPress={handleEnrollStudent} disabled={enrollLoading}>
                {enrollLoading ? <ActivityIndicator color="#fff"/> : <Text style={styles.btnText}>ENROLL STUDENT</Text>}
              </TouchableOpacity>
            </View>
          )}

          {activeTab === 'list' && (
             <View>
                <Text style={styles.subHeader}>Current Assignments</Text>
                <TextInput 
                  style={styles.searchInput} 
                  placeholder="Search Assignments..." 
                  value={search} 
                  onChangeText={setSearch}
                  placeholderTextColor="#64748b"
                />

                {filteredClasses.map(item => (
                  <View key={item.id} style={styles.listItem}>
                    <View style={styles.listHeader}>
                      <Text style={styles.listTitle}>{item.className}</Text>
                      <Text style={styles.listMeta}>{item.courseCode}</Text>
                    </View>
                    <Text style={styles.listSub}>To: <Text style={styles.bold}>{item.lecturerName}</Text></Text>
                    <Text style={styles.listSub}>Total Reg: <Text style={styles.bold}>{item.totalRegistered}</Text></Text>
                  </View>
                ))}
             </View>
          )}

        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: { 
    flex: 1, 
    flexDirection: 'row', // Makes it side-by-side
    backgroundColor: '#f1f5f9' 
  },
  // --- LEFT SIDEBAR STYLES ---
  sidebarContainer: { 
    width: 100, // Fixed width for sidebar
    backgroundColor: '#0f172a', 
    borderRightWidth: 1, 
    borderRightColor: '#e2e8f0' 
  },
  sidebarContent: { 
    paddingVertical: 20 
  },
  sidebarItem: { 
    alignItems: 'center', 
    paddingVertical: 20, 
    borderBottomWidth: 1, 
    borderBottomColor: '#1e293b' 
  },
  sidebarItemActive: {
    backgroundColor: '#334155', // Highlight color for active tab
  },
  sidebarItemSecondary: {
    marginTop: 40,
    borderTopWidth: 1,
    borderTopColor: '#334155',
    paddingTop: 20
  },
  sidebarIcon: { 
    fontSize: 24, 
    marginBottom: 5 
  },
  sidebarLabel: { 
    color: '#94a3b8', 
    fontSize: 10, 
    fontWeight: 'bold' 
  },
  
  // --- RIGHT CONTENT STYLES ---
  contentArea: { 
    flex: 1, // Takes remaining space
  },
  innerScroll: {
    padding: 20,
  },
  headerCard: { backgroundColor: '#0f172a', padding: 20, borderBottomLeftRadius: 20, borderBottomRightRadius: 20, marginBottom: 15 },
  headerText: { color: '#fff', fontSize: 24, fontWeight: 'bold', marginBottom: 2 },
  headerSub: { color: '#94a3b8', fontSize: 12 },
  card: { backgroundColor: '#fff', marginBottom: 20, padding: 25, borderRadius: 15, elevation: 3 },
  cardTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 20, color: '#334155' },
  subLabel: { fontSize: 12, color: '#64748b', marginBottom: 15 },
  input: { backgroundColor: '#f8fafc', borderWidth: 1, borderColor: '#e2e8f0', padding: 15, borderRadius: 10, marginBottom: 15, fontSize: 16, color: '#000' },
  label: { fontSize: 14, fontWeight: '600', color: '#64748b', marginBottom: 8 },
  picker: { backgroundColor: '#f8fafc', borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 10, marginBottom: 20 },
  btn: { backgroundColor: '#0f172a', padding: 15, borderRadius: 10, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  subHeader: { fontSize: 18, fontWeight: 'bold', marginBottom: 10, color: '#475569' },
  searchInput: { backgroundColor: '#fff', padding: 10, borderRadius: 8, marginBottom: 15, borderWidth: 1, borderColor: '#cbd5e1', fontSize: 14 },
  listItem: { backgroundColor: '#fff', marginBottom: 10, padding: 20, borderRadius: 10, borderLeftWidth: 5, borderLeftColor: '#0f172a' },
  listHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 },
  listTitle: { fontSize: 16, fontWeight: 'bold', color: '#1e293b' },
  listMeta: { color: '#64748b', fontSize: 12 },
  listSub: { color: '#475569', fontSize: 14 },
  bold: { fontWeight: '600' },
  // Enrollment Specific
  enrollCard: { borderLeftWidth: 5, borderLeftColor: '#10b981' },
  enrollTitle: { color: '#10b981' },
  btnEnroll: { backgroundColor: '#10b981', marginTop: 10, shadowColor: '#10b981', shadowOpacity: 0.3, shadowRadius: 4 }
});