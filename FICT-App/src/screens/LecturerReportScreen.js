import React, { useState, useEffect } from 'react';
import { ScrollView, TextInput, Text, StyleSheet, View, Alert } from 'react-native';
import { collection, addDoc, getDoc, doc } from 'firebase/firestore';
import { db } from '../services/firebaseConfig';
import { useAuth } from '../context/AuthContext';
import { COLORS } from '../utils/constants';
import CustomButton from '../components/CustomButton';

export default function LecturerReportScreen({ route, navigation }) {
  const { user } = useAuth();
  const passedCourse = route.params?.course; // Course passed from Dashboard

  const [formData, setFormData] = useState({
    faculty: 'Faculty of ICT',
    courseName: passedCourse?.name || '',
    courseCode: passedCourse?.code || '',
    week: '', 
    date: '',
    venue: '',
    time: '',
    topic: '',
    outcomes: '',
    recommendations: '',
    actualStudents: '',
    totalRegistered: passedCourse?.totalStudents?.toString() || '', // Auto-filled
    className: '',
    lecturerName: ''
  });
  
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await addDoc(collection(db, "reports"), {
        ...formData,
        lecturerId: user.uid, // Save my ID so PRL knows who submitted it
        timestamp: new Date(),
        actualStudents: parseInt(formData.actualStudents) || 0,
        totalRegistered: parseInt(formData.totalRegistered) || 0,
        prlFeedback: "",
        avgStudentRating: 0
      });
      Alert.alert("Success", "Report Uploaded");
      navigation.goBack();
    } catch (e) {
      Alert.alert("Error", e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>LECTURE DATA ENTRY</Text>
      
      <View style={styles.group}>
        <Text style={styles.label}>Course Info (System Linked)</Text>
        {/* Disabled inputs because they came from the DB */}
        <Input placeholder="Course Code" value={formData.courseCode} onChange={t => setFormData({...formData, courseCode: t})} editable={false} style={styles.disabledInput} />
        <Input placeholder="Course Name" value={formData.courseName} onChange={t => setFormData({...formData, courseName: t})} editable={false} style={styles.disabledInput} />
        <Input placeholder="Total Registered" value={formData.totalRegistered} onChange={t => setFormData({...formData, totalRegistered: t})} editable={false} style={styles.disabledInput} />
      </View>

      <View style={styles.group}>
        <Text style={styles.label}>Attendance & Time</Text>
        <View style={styles.row}>
          <Input placeholder="Week" style={{flex:1}} value={formData.week} onChange={t => setFormData({...formData, week: t})} />
          <Input placeholder="Date" style={{flex:1}} value={formData.date} onChange={t => setFormData({...formData, date: t})} />
        </View>
        <Input placeholder="Venue" value={formData.venue} onChange={t => setFormData({...formData, venue: t})} />
        <Input placeholder="Actual Present" keyboardType="numeric" value={formData.actualStudents} onChange={t => setFormData({...formData, actualStudents: t})} />
      </View>

      <View style={styles.group}>
        <Text style={styles.label}>Details</Text>
        <Input placeholder="Topic Taught" value={formData.topic} onChange={t => setFormData({...formData, topic: t})} />
        <Input placeholder="Learning Outcomes" multiline={true} style={{height: 80}} value={formData.outcomes} onChange={t => setFormData({...formData, outcomes: t})} />
        <Input placeholder="Recommendations" multiline={true} style={{height: 80}} value={formData.recommendations} onChange={t => setFormData({...formData, recommendations: t})} />
      </View>

      <CustomButton title="UPLOAD DATA" onPress={handleSubmit} loading={loading} />
    </ScrollView>
  );
}

const Input = ({ placeholder, style, value, onChange, multiline, keyboardType, editable = true }) => (
  <TextInput 
    placeholder={placeholder} 
    placeholderTextColor={COLORS.textSecondary}
    style={[styles.input, style, !editable && styles.disabledInput]} 
    value={value} onChangeText={onChange} 
    multiline={multiline} 
    keyboardType={keyboardType}
    editable={editable}
  />
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: 20 },
  header: { fontSize: 24, color: COLORS.primary, marginBottom: 20, textAlign: 'center' },
  group: { marginBottom: 20 },
  label: { color: COLORS.secondary, marginBottom: 10, fontSize: 14, fontWeight: 'bold' },
  input: { backgroundColor: COLORS.surface, color: COLORS.text, padding: 15, borderRadius: 8, borderWidth: 1, borderColor: '#2a3b55', marginBottom: 10 },
  disabledInput: { backgroundColor: '#1e222d', color: '#666', borderColor: '#2a3b55' },
  row: { flexDirection: 'row', gap: 10 },
});