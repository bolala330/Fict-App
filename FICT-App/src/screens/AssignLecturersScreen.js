import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, TextInput, Modal } from 'react-native';
import { collection, onSnapshot, doc, updateDoc, addDoc, query, where, arrayUnion } from 'firebase/firestore';
import { db } from '../services/firebaseConfig';
import { COLORS } from '../utils/constants';
import CustomButton from '../components/CustomButton';

export default function AssignLecturersScreen() {
  const [courses, setCourses] = useState([]);
  const [lecturers, setLecturers] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedLecturerId, setSelectedLecturerId] = useState('');
  const [newCourseName, setNewCourseName] = useState('');
  
  const [enrollModalVisible, setEnrollModalVisible] = useState(false);
  const [selectedCourseForEnroll, setSelectedCourseForEnroll] = useState(null);
  const [selectedStudentId, setSelectedStudentId] = useState('');

  // Fetch Lecturers
  useEffect(() => {
    const q = query(collection(db, "users"), where("role", "==", "Lecturer"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setLecturers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, []);

  // Fetch Students
  useEffect(() => {
    const q = query(collection(db, "users"), where("role", "==", "Student"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setStudents(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, []);

  // Fetch Courses
  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "courses"), (snapshot) => {
      setCourses(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, []);

  const handleAssign = async (courseId) => {
    if (!selectedLecturerId) return Alert.alert("Error", "Select a lecturer first");
    try {
      const courseRef = doc(db, "courses", courseId);
      await updateDoc(courseRef, { 
        assignedLecturerId: selectedLecturerId,
        assignedLecturerName: lecturers.find(l => l.id === selectedLecturerId)?.name
      });
      Alert.alert("Success", "Lecturer Assigned");
      setSelectedLecturerId('');
    } catch (e) {
      Alert.alert("Error", e.message);
    }
  };

  const handleEnrollStudent = async () => {
    if (!selectedCourseForEnroll || !selectedStudentId) return;
    try {
      const courseRef = doc(db, "courses", selectedCourseForEnroll.id);
      await updateDoc(courseRef, { 
        enrolledStudents: arrayUnion(selectedStudentId) 
      });
      Alert.alert("Success", "Student Enrolled Successfully");
      setEnrollModalVisible(false);
      setSelectedStudentId('');
    } catch (e) {
      Alert.alert("Error", e.message);
    }
  };

  const handleAddCourse = async () => {
    if (!newCourseName) return;
    try {
      const code = "CRS" + Math.floor(100 + Math.random() * 900);
      await addDoc(collection(db, "courses"), {
        code: code,
        name: newCourseName,
        totalStudents: 0,
        enrolledStudents: [],
        assignedLecturerId: '',
        assignedLecturerName: 'Unassigned'
      });
      Alert.alert("Success", "Course added");
      setNewCourseName('');
    } catch (e) {
      Alert.alert("Error", e.message);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>COURSE MANAGEMENT</Text>
      
      {/* Add Course Section */}
      <View style={styles.addBox}>
        <Text style={styles.addLabel}>+ Create Course</Text>
        <TextInput style={styles.input} placeholder="Course Name" placeholderTextColor={COLORS.textSecondary} value={newCourseName} onChangeText={setNewCourseName} />
        <CustomButton title="ADD COURSE" onPress={handleAddCourse} type="secondary" style={{marginTop:5}} />
      </View>

      {/* Course List */}
      {courses.map((course) => (
        <View key={course.id} style={styles.card}>
          <View style={styles.courseInfo}>
            <Text style={styles.code}>{course.code}</Text>
            <Text style={styles.name}>{course.name}</Text>
            <Text style={styles.status}>Lecturer: {course.assignedLecturerName || "Unassigned"}</Text>
            <Text style={styles.status}>Enrolled: {course.enrolledStudents?.length || 0} Students</Text>
          </View>

          {/* Assign Lecturer Section */}
          <View style={styles.section}>
             <Text style={styles.label}>Assign Lecturer:</Text>
             <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{marginBottom: 10}}>
                {lecturers.map((lec) => (
                  <TouchableOpacity key={lec.id} style={[styles.chip, selectedLecturerId === lec.id && styles.chipActive]} onPress={() => setSelectedLecturerId(lec.id)}>
                    <Text style={[styles.chipText, selectedLecturerId === lec.id && styles.chipTextActive]}>{lec.name}</Text>
                  </TouchableOpacity>
                ))}
             </ScrollView>
             <CustomButton title="SET LECTURER" onPress={() => handleAssign(course.id)} type="secondary" />
          </View>

          {/* Enroll Student Section */}
          <View style={styles.section}>
             <Text style={styles.label}>Student Management:</Text>
             <CustomButton title="+ ENROLL STUDENT" onPress={() => { setSelectedCourseForEnroll(course); setEnrollModalVisible(true); }} type="primary" style={{backgroundColor: COLORS.secondary}} />
          </View>
        </View>
      ))}

      {/* Enrollment Modal */}
      <Modal visible={enrollModalVisible} animationType="slide" transparent>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Enroll in {selectedCourseForEnroll?.code}</Text>
            
            {/* Scrollable List for Students */}
            <ScrollView style={styles.studentListScroll}>
              <View style={styles.chipContainer}>
                {students.map((stu) => (
                  <TouchableOpacity 
                    key={stu.id} 
                    style={[styles.chip, selectedStudentId === stu.id && styles.chipActive]} 
                    onPress={() => setSelectedStudentId(stu.id)}
                  >
                    <Text style={[styles.chipText, selectedStudentId === stu.id && styles.chipTextActive]}>{stu.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            {/* Resized Buttons Container */}
            <View style={styles.modalButtons}>
              <CustomButton 
                title="CANCEL" 
                onPress={() => setEnrollModalVisible(false)} 
                type="secondary" 
                style={styles.modalButton} 
              />
              <CustomButton 
                title="CONFIRM" 
                onPress={handleEnrollStudent} 
                type="primary" 
                style={styles.modalButton} 
              />
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  // --- Main Screen (Compact) ---
  container: { flex: 1, backgroundColor: COLORS.background, padding: 12 }, // Reduced padding
  header: { fontSize: 20, color: COLORS.primary, marginBottom: 10, fontWeight: 'bold' }, // Smaller font
  
  // Add Course Box
  addBox: { backgroundColor: COLORS.surface, padding: 12, borderRadius: 10, marginBottom: 12, borderWidth: 1, borderColor: COLORS.border },
  addLabel: { color: COLORS.secondary, marginBottom: 8, fontWeight: 'bold', fontSize: 13 },
  input: { backgroundColor: '#000', color: COLORS.text, padding: 10, borderRadius: 8, borderWidth: 1, borderColor: '#2a3b55', fontSize: 14 },
  
  // Course Cards
  card: { backgroundColor: COLORS.surface, padding: 12, borderRadius: 10, marginBottom: 12, borderWidth: 1, borderColor: COLORS.border },
  courseInfo: { marginBottom: 12, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  code: { color: COLORS.secondary, fontSize: 16, fontWeight: 'bold' },
  name: { color: COLORS.text, fontSize: 15, marginTop: 3 },
  status: { color: COLORS.textSecondary, fontSize: 12, marginTop: 2 },
  section: { marginTop: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: COLORS.border },
  label: { color: COLORS.text, marginBottom: 6, fontWeight: 'bold', fontSize: 13 },
  
  // Chips (Tighter spacing)
  chip: { paddingHorizontal: 10, paddingVertical: 5, backgroundColor: '#1e222d', borderRadius: 18, borderWidth: 1, borderColor: COLORS.border, marginRight: 6, marginBottom: 6 },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { color: COLORS.textSecondary, fontSize: 11 },
  chipTextActive: { color: '#000', fontWeight: 'bold' },
  
  // --- Modal (Optimized to fit screen) ---
  modalContainer: { 
    flex: 1, 
    justifyContent: 'center', 
    backgroundColor: 'rgba(0,0,0,0.9)', // Darker background
    padding: 10 // Reduced outer padding
  },
  modalContent: { 
    backgroundColor: COLORS.surface, 
    padding: 15, 
    borderRadius: 16, 
    maxHeight: '90%', // Takes 90% of vertical space
    width: '100%',     // Takes full available width
    borderWidth: 1,
    borderColor: '#333',
    flexDirection: 'column' // KEY: Enables flex layout for children
  },
  modalTitle: { 
    color: COLORS.text, 
    fontSize: 18, 
    marginBottom: 12, 
    fontWeight: 'bold', 
    textAlign: 'center' 
  },
  
  // List Area (Dynamic Sizing)
  studentListScroll: { 
    flex: 1,         // KEY: Fills all space between Title and Buttons
    width: '100%', 
    marginBottom: 10,
    minHeight: 50    // Prevents collapse if list is empty
  },
  chipContainer: { flexDirection: 'row', flexWrap: 'wrap' },
  
  // Modal Buttons (Side by Side)
  modalButtons: { flexDirection: 'row', width: '100%', gap: 12, marginTop: 5 },
  modalButton: { flex: 1 } // Forces 50% width
});