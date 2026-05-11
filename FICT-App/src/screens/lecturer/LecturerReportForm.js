import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, ScrollView, Button, StyleSheet, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { collection, addDoc } from 'firebase/firestore';
import { useRoute } from '@react-navigation/native';
import { auth, db } from '../../services/firebaseConfig';

export default function LecturerReportForm({ navigation }) {
  const route = useRoute();
  const prefillData = route.params?.prefillData || {};

  // Defaults matched to Assignment Description
  const [formData, setFormData] = useState({
    facultyName: 'Faculty of Information Communication Technology', // Default as requested
    className: '',
    week: '',
    date: '',
    courseName: 'BSc Degree in Software Engineering with Multimedia', // Default as requested
    courseCode: '',
    lecturerName: '',
    actualAttendance: '',
    totalRegistered: '',
    venue: '',
    time: '',
    topic: '',
    outcomes: '',
    recommendations: '',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (prefillData.className) {
      setFormData(prev => ({
        ...prev,
        className: prefillData.className,
        courseName: prefillData.courseName,
        courseCode: prefillData.courseCode,
        totalRegistered: prefillData.totalRegistered ? String(prefillData.totalRegistered) : ''
      }));
    }
  }, [prefillData]);

  const handleSubmit = async () => {
    if (!formData.courseName) return Alert.alert("Error", "Course Name required");
    setLoading(true);
    try {
      await addDoc(collection(db, "reports"), { 
        ...formData, 
        lecturerId: auth.currentUser.uid, 
        createdAt: new Date() 
      });
      Alert.alert("Success", "Report Submitted Successfully");
      navigation.goBack();
    } catch (error) {
      Alert.alert("Error", error.message);
    } finally {
      setLoading(false);
    }
  };

  const Input = ({ label, val, setVal, kbd = 'default', edit = true }) => (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>{label}</Text>
      <TextInput 
        style={styles.input} 
        value={val} 
        onChangeText={setVal} 
        keyboardType={kbd} 
        editable={edit} 
        placeholderTextColor="#64748b" 
      />
    </View>
  );

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'web' ? 'padding' : (Platform.OS === 'ios' ? 'padding' : 'height')} style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer} style={{ flex: 1 }}>
        <Text style={styles.header}>LECTURE REPORT</Text>
        
        {/* Assignment Description Fields */}
        <Input label="Faculty Name" val={formData.facultyName} setVal={()=>{}} edit={false} />
        <Input label="Class Name" val={formData.className} setVal={v => setFormData({...formData, className: v})} />
        <Input label="Week of Reporting" val={formData.week} setVal={v => setFormData({...formData, week: v})} />
        <Input label="Date of Lecture" val={formData.date} setVal={v => setFormData({...formData, date: v})} placeholder="YYYY-MM-DD" />
        <Input label="Course Name" val={formData.courseName} setVal={v => setFormData({...formData, courseName: v})} />
        <Input label="Course Code" val={formData.courseCode} setVal={v => setFormData({...formData, courseCode: v})} />
        <Input label="Lecturer’s Name" val={formData.lecturerName} setVal={v => setFormData({...formData, lecturerName: v})} />
        
        <View style={styles.attendanceRow}>
           <Input label="Actual Attendance" val={formData.actualAttendance} setVal={v => setFormData({...formData, actualAttendance: v})} kbd="numeric" />
           <Input label="Total Registered (Auto)" val={formData.totalRegistered} setVal={()=>{}} edit={!!prefillData.totalRegistered} kbd="numeric" />
        </View>
        
        <Input label="Venue of Class" val={formData.venue} setVal={v => setFormData({...formData, venue: v})} />
        <Input label="Scheduled Lecture Time" val={formData.time} setVal={v => setFormData({...formData, time: v})} />
        
        <Text style={styles.sectionHeader}>DETAILS</Text>
        <Input label="Topic Taught" val={formData.topic} setVal={v => setFormData({...formData, topic: v})} />
        
        <Text style={styles.label}>Learning Outcomes of the Topic</Text>
        <TextInput 
          style={[styles.input, styles.area]} 
          placeholder="Describe learning outcomes..." 
          value={formData.outcomes} 
          onChangeText={v => setFormData({...formData, outcomes: v})} 
          multiline={true} 
          numberOfLines={4} 
          placeholderTextColor="#64748b"
        />
        
        <Text style={styles.label}>Lecturer’s Recommendations</Text>
        <TextInput 
          style={[styles.input, styles.area]} 
          placeholder="Any recommendations?" 
          value={formData.recommendations} 
          onChangeText={v => setFormData({...formData, recommendations: v})} 
          multiline={true} 
          numberOfLines={4} 
          placeholderTextColor="#64748b"
        />
        
        <View style={styles.btn}><Button title="SUBMIT DATA" onPress={handleSubmit} disabled={loading} color="#00d4ff" /></View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0b0f19' },
  scrollContainer: { padding: 20, paddingBottom: 50 },
  header: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, textAlign: 'center', color: '#00d4ff' },
  inputGroup: { marginBottom: 10 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 5, color: '#94a3b8' },
  input: { backgroundColor: '#151e2e', color: '#fff', borderWidth: 1, borderColor: '#334155', padding: 12, borderRadius: 8, fontSize: 16 },
  area: { height: 80, textAlignVertical: 'top', marginBottom: 20 },
  sectionHeader: { fontSize: 18, fontWeight: 'bold', marginTop: 10, marginBottom: 5, color: '#fff' },
  attendanceRow: { flexDirection: 'row', justifyContent: 'space-between' },
  btn: { marginTop: 20, marginBottom: 30 }
});