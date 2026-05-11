import React, { useState, useEffect, useCallback, memo } from 'react';
import { View, Text, FlatList, StyleSheet, TextInput, ActivityIndicator, TouchableOpacity, Alert, Modal } from 'react-native';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';
import { collection, onSnapshot, query, where, deleteDoc, doc, updateDoc, getDoc } from 'firebase/firestore';
import { db, auth } from '../../services/firebaseConfig';

// Memoized component to prevent re-renders
const ReportListScreenInternal = memo(function ReportListScreenInternal({ navigation, route, selectedClass }) {
  const { role } = route.params;
  
  const [reports, setReports] = useState([]);
  const [assignedClasses, setAssignedClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Modal States for Ratings
  const [ratingModalVisible, setRatingModalVisible] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');

  // Modal States for PRL Feedback
  const [feedbackModalVisible, setFeedbackModalVisible] = useState(false);
  const [feedbackText, setFeedbackText] = useState('');

  useEffect(() => {
    let unsubReports = () => {};
    let unsubClasses = () => {};

    const loadData = async () => {
      if (role === 'Student') {
        // Fetch Student's registered classes (Real Data Logic)
        const classes = await fetchStudentClasses();
        // Listen to reports filtered by those classes OR specific selected class
        unsubReports = listenToReports(classes);
      } else if (role === 'Lecturer') {
        unsubReports = listenToReports([]);
        unsubClasses = listenToAssignedClasses();
      } else {
        // PRL / PL see everything
        unsubReports = listenToReports([]);
      }
    };

    loadData();

    return () => {
      unsubReports();
      unsubClasses();
    };
  }, [role, selectedClass]); // Re-run if selectedClass changes

  // Fetches student's enrolled classes from Firestore (Real Data)
  const fetchStudentClasses = useCallback(async () => {
    try {
      const userDoc = await getDoc(doc(db, "users", auth.currentUser.uid));
      if (userDoc.exists()) {
        const data = userDoc.data();
        return data.registeredClasses || [];
      }
    } catch (error) {
      console.error("Error fetching student classes:", error);
    }
    return [];
  }, []);

  const listenToReports = (classes) => {
    setLoading(true);
    try {
      let q;
      
      if (role === 'Student') {
        // LOGIC: If a specific class is selected in sidebar, filter ONLY that class.
        // Otherwise, filter by the list of enrolled classes.
        if (selectedClass) {
          q = query(collection(db, "reports"), where("className", "==", selectedClass));
        } else if (classes.length > 0) {
          q = query(collection(db, "reports"), where("className", "in", classes));
        } else {
          q = query(collection(db, "reports"));
        }
      } else if (role === 'Lecturer') {
        q = query(collection(db, "reports"), where("lecturerId", "==", auth.currentUser.uid));
      } else {
        q = query(collection(db, "reports"));
      }
      
      if (!q) {
        setLoading(false);
        return () => {};
      }

      return onSnapshot(q, (snapshot) => {
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        const sorted = data.sort((a, b) => {
           const dateA = a.createdAt ? new Date(a.createdAt) : 0;
           const dateB = b.createdAt ? new Date(b.createdAt) : 0;
           return dateB - dateA;
        });
        setReports(sorted);
        setLoading(false);
      }, (error) => {
        console.error(error);
        Alert.alert("Error", "Could not load reports.");
        setLoading(false);
      });
    } catch (error) {
      console.error(error);
      setLoading(false);
      return () => {};
    }
  };

  const listenToAssignedClasses = () => {
    const q = query(collection(db, "classes"), where("lecturerId", "==", auth.currentUser.uid));
    return onSnapshot(q, (snapshot) => {
      setAssignedClasses(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
  };

  const saveRating = useCallback(async (id, stars, userComment) => {
    if (!id) return;
    try {
      await updateDoc(doc(db, "reports", id), { 
        studentRating: stars,
        studentComment: userComment 
      });
      Alert.alert("Success", "Thanks for your feedback!");
      setRatingModalVisible(false);
    } catch (error) {
      Alert.alert("Error", "Could not submit rating.");
    }
  }, []);

  const saveFeedback = useCallback(async (id, text) => {
    if (!text.trim()) return Alert.alert("Error", "Feedback cannot be empty.");
    try {
      await updateDoc(doc(db, "reports", id), { prlFeedback: text });
      Alert.alert("Success", "Feedback submitted.");
      setFeedbackModalVisible(false);
    } catch (error) {
      Alert.alert("Error", "Could not save feedback.");
    }
  }, []);

  const handleAction = useCallback((action, item) => {
    if (action === 'delete') {
      Alert.alert("Delete", "Are you sure?", [
        { text: "Cancel" },
        { text: "DELETE", style: 'destructive', onPress: async () => {
            await deleteDoc(doc(db, "reports", item.id)); 
        }}
      ]);
    } else if (action === 'rate') {
      setSelectedReport(item);
      setRating(item.studentRating || 0); // Start at 0 if new, or existing rating if updating
      setComment(item.studentComment || '');
      setRatingModalVisible(true);
    } else if (action === 'feedback') {
      setSelectedReport(item);
      setFeedbackText(item.prlFeedback || '');
      setFeedbackModalVisible(true);
    }
  }, []);

  const exportToCSV = useCallback(async () => {
    if (reports.length === 0) return Alert.alert("Export Failed", "No data to export.");
    try {
      const csvHeader = "Course,Lecturer,Date,Attended,Total,Topic,Rating,Comment\n";
      const csvRows = reports.map(r => 
        `"${r.courseName}","${r.lecturerName}","${r.date}","${r.actualAttendance}","${r.totalRegistered}","${r.topic}","${r.studentRating || 'N/A'}","${r.studentComment || ''}`
      ).join("\n");
      
      const csvContent = csvHeader + csvRows;
      const fileUri = FileSystem.documentDirectory + 'report_export.csv';
      await FileSystem.writeAsStringAsync(fileUri, csvContent, { encoding: FileSystem.EncodingType.UTF8 });
      await Sharing.shareAsync(fileUri, {
        mimeType: 'text/csv',
        dialogTitle: 'Download Reports',
        UTI: 'public.composite-content'
      });
    } catch (error) {
      Alert.alert("Error", "Could not export report.");
    }
  }, [reports]);

  const filteredReports = reports.filter(r => 
    r.courseName?.toLowerCase().includes(search.toLowerCase()) || 
    r.lecturerName?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <View style={styles.container}>
      {/* Lecturer: Assigned Classes */}
      {role === 'Lecturer' && assignedClasses.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>MY CLASSES (TAP TO REPORT)</Text>
          <FlatList
            horizontal
            data={assignedClasses}
            keyExtractor={i => i.id}
            renderItem={({ item }) => (
              <TouchableOpacity 
                style={styles.classCard} 
                onPress={() => navigation.navigate('LecturerReportForm', { prefillData: item })}
              >
                <Text style={styles.classCode}>{item.courseCode}</Text>
                <Text style={styles.className}>{item.className}</Text>
              </TouchableOpacity>
            )}
          />
        </View>
      )}

      {/* SEARCH & EXPORT */}
      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <TextInput 
            style={styles.search} 
            placeholder="Search database..." 
            placeholderTextColor="#94a3b8" 
            value={search} 
            onChangeText={setSearch} 
          />
        </View>
        <TouchableOpacity onPress={exportToCSV} style={styles.exportBtn}>
          <Text style={styles.exportText}>⬇ CSV</Text>
        </TouchableOpacity>
      </View>

      {loading ? <ActivityIndicator size="large" color="#3b82f6" style={{marginTop:50}} /> : (
        <FlatList
          data={filteredReports}
          keyExtractor={item => item.id}
          style={{ flex: 1, width: '100%', height: '100%' }}
          contentContainerStyle={{ paddingBottom: 20 }}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.course}>{item.courseName}</Text>
              <Text style={styles.detail}><Text style={styles.label}>Lecturer:</Text> {item.lecturerName}</Text>
              <Text style={styles.detail}><Text style={styles.label}>Date:</Text> {item.date}</Text>
              
              {/* ATTENDANCE */}
              <View style={styles.attendanceRow}>
                 <Text style={styles.detail}><Text style={styles.label}>Attended:</Text> {item.actualAttendance}</Text>
                 <Text style={styles.detail}><Text style={styles.label}>Total:</Text> {item.totalRegistered}</Text>
              </View>
              
              {/* ATTENDANCE BAR (Percent Visualization) */}
              {role === 'Student' && item.totalRegistered > 0 && (
                <View>
                     <Text style={styles.percentText}>
                       Attendance: {Math.round((item.actualAttendance / item.totalRegistered) * 100)}%
                     </Text>
                     <View style={styles.barContainer}>
                          <View style={[styles.barFill, { width: `${(item.actualAttendance / item.totalRegistered) * 100}%` }]} />
                     </View>
                </View>
              )}
              
              <Text style={styles.detail}><Text style={styles.label}>Topic:</Text> {item.topic}</Text>
              
              {item.prlFeedback && (
                <View style={styles.box}>
                  <Text style={styles.boxText}>PRL: {item.prlFeedback}</Text>
                </View>
              )}
              {item.studentRating && <Text style={styles.rating}>⭐ Rated: {item.studentRating}/5</Text>}
              {item.studentComment && <Text style={styles.commentDisplay}>Comment: "{item.studentComment}"</Text>}

              <View style={styles.actions}>
                {/* LECTURER: DELETE BUTTON */}
                {role === 'Lecturer' && (
                  <TouchableOpacity style={styles.btnDelete} onPress={() => handleAction('delete', item)}>
                    <Text style={styles.btnText}>DELETE</Text>
                  </TouchableOpacity>
                )}

                {/* PRL: FEEDBACK BUTTON */}
                {role === 'PRL' && (
                  <TouchableOpacity style={styles.btnFeed} onPress={() => handleAction('feedback', item)}>
                    <Text style={styles.btnText}>ADD FEEDBACK</Text>
                  </TouchableOpacity>
                )}

                {/* STUDENT: RATING BUTTON (ALWAYS VISIBLE FOR STUDENTS) */}
                {role === 'Student' && (
                  <TouchableOpacity style={styles.btnRate} onPress={() => handleAction('rate', item)}>
                    <Text style={styles.btnText}>{item.studentRating ? 'UPDATE RATING' : 'RATE CLASS'}</Text>
                  </TouchableOpacity>
                )}

                {/* PL: BADGE */}
                {role === 'PL' && (
                   <Text style={styles.plBadge}>Read-Only</Text>
                )}
              </View>
            </View>
          )}
        />
      )}

      {/* RATING MODAL */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={ratingModalVisible}
        onRequestClose={() => setRatingModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Rate Lecture</Text>
            {selectedReport && (
              <View style={styles.modalInfo}>
                <Text style={styles.modalInfoText}>{selectedReport.courseName}</Text>
                <Text style={styles.modalInfoSub}>by {selectedReport.lecturerName}</Text>
              </View>
            )}
            <Text style={styles.modalLabel}>Rating (1-5):</Text>
            <View style={styles.starContainer}>
              {[1, 2, 3, 4, 5].map((star) => (
                <TouchableOpacity key={star} onPress={() => setRating(star)}>
                  <Text style={[styles.star, rating >= star && styles.starActive]}>⭐</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.modalLabel}>Your Comment:</Text>
            <TextInput
              style={styles.commentInput}
              placeholder="Enter your comments here..."
              placeholderTextColor="#94a3b8"
              value={comment}
              onChangeText={setComment}
              multiline
              numberOfLines={4}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.modalBtnCancel} onPress={() => setRatingModalVisible(false)}>
                <Text style={styles.modalBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalBtnSubmit} onPress={() => saveRating(selectedReport.id, rating, comment)}>
                <Text style={styles.modalBtnText}>Submit</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* FEEDBACK MODAL */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={feedbackModalVisible}
        onRequestClose={() => setFeedbackModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add PRL Feedback</Text>
            {selectedReport && (
              <View style={styles.modalInfo}>
                <Text style={styles.modalInfoText}>{selectedReport.courseName}</Text>
                <Text style={styles.modalInfoSub}>by {selectedReport.lecturerName}</Text>
              </View>
            )}
            <Text style={styles.modalLabel}>Your Feedback:</Text>
            <TextInput
              style={styles.commentInput}
              placeholder="Enter detailed feedback..."
              placeholderTextColor="#94a3b8"
              value={feedbackText}
              onChangeText={setFeedbackText}
              multiline
              numberOfLines={4}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.modalBtnCancel} onPress={() => setFeedbackModalVisible(false)}>
                <Text style={styles.modalBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalBtnSubmit} onPress={() => saveFeedback(selectedReport.id, feedbackText)}>
                <Text style={styles.modalBtnText}>Submit</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
});

export default ReportListScreenInternal;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f1f5f9' },
  section: { marginBottom: 15, marginTop: 10 },
  sectionTitle: { fontSize: 12, fontWeight: 'bold', marginLeft: 20, marginBottom: 10, color: '#64748b' },
  classCard: { width: 120, height: 100, backgroundColor: '#fff', borderRadius: 12, marginLeft: 20, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#e2e8f0', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 4 },
  classCode: { color: '#3b82f6', fontWeight: 'bold', fontSize: 16, marginBottom: 5 },
  className: { color: '#64748b', fontSize: 12 },
  searchRow: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 20, marginBottom: 20 },
  searchBox: { flex: 1, backgroundColor: '#fff', borderRadius: 10, borderWidth: 1, borderColor: '#e2e8f0', flexDirection: 'row', alignItems: 'center', height: 45, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 2 },
  search: { flex: 1, padding: 0, paddingHorizontal: 15, color: '#0f172a', fontSize: 16, height: 40 },
  exportBtn: { backgroundColor: '#3b82f6', padding: 12, borderRadius: 10, marginLeft: 10, height: 45, alignItems: 'center', justifyContent: 'center', shadowColor: '#3b82f6', shadowOpacity: 0.3, shadowRadius: 4 },
  exportText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  card: { backgroundColor: '#fff', marginHorizontal: 20, marginBottom: 15, borderRadius: 16, padding: 20, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 8, elevation: 4, borderWidth: 1, borderColor: '#f1f5f9' },
  course: { fontSize: 20, fontWeight: 'bold', color: '#0f172a', marginBottom: 8 },
  attendanceRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8, backgroundColor: '#f8fafc', padding: 10, borderRadius: 8 },
  detail: { fontSize: 15, color: '#475569', marginBottom: 4 },
  label: { color: '#3b82f6', fontWeight: '700' },
  barContainer: { height: 6, backgroundColor: '#e2e8f0', borderRadius: 3, marginTop: 10 },
  barFill: { height: '100%', backgroundColor: '#10b981', borderRadius: 3 },
  percentText: { fontSize: 12, fontWeight: 'bold', color: '#10b981', marginBottom: 2 },
  rating: { marginTop: 15, color: '#f59e0b', fontSize: 16, fontWeight: '600' },
  box: { backgroundColor: '#eff6ff', padding: 12, borderRadius: 8, marginTop: 10, borderLeftWidth: 4, borderLeftColor: '#3b82f6' },
  boxText: { color: '#1e40af', fontSize: 13, fontWeight: '500' },
  commentDisplay: { marginTop: 10, color: '#64748b', fontSize: 13, fontStyle: 'italic' },
  actions: { flexDirection: 'row', marginTop: 20, justifyContent: 'flex-end' },
  btnText: { fontSize: 14, fontWeight: '600', color: '#fff' },
  btnDelete: { backgroundColor: '#ef4444', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8, shadowColor: '#ef4444', shadowOpacity: 0.3, shadowRadius: 3 },
  btnFeed: { backgroundColor: '#3b82f6', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8, shadowColor: '#3b82f6', shadowOpacity: 0.3, shadowRadius: 3 },
  btnRate: { backgroundColor: '#10b981', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8, shadowColor: '#10b981', shadowOpacity: 0.3, shadowRadius: 3 },
  plBadge: { color: '#94a3b8', fontSize: 12, fontStyle: 'italic', fontWeight: '500' },
  // Modal Styles
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { backgroundColor: '#fff', width: '90%', maxWidth: 400, borderRadius: 20, padding: 25, shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.25, shadowRadius: 10 },
  modalTitle: { fontSize: 22, fontWeight: 'bold', color: '#0f172a', marginBottom: 20, textAlign: 'center' },
  modalInfo: { backgroundColor: '#f8fafc', padding: 15, borderRadius: 10, marginBottom: 20, alignItems: 'center' },
  modalInfoText: { fontSize: 18, fontWeight: 'bold', color: '#0f172a' },
  modalInfoSub: { fontSize: 14, color: '#64748b' },
  modalLabel: { fontSize: 14, fontWeight: 'bold', color: '#475569', marginBottom: 10 },
  starContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 25 },
  star: { fontSize: 35, color: '#cbd5e1' },
  starActive: { color: '#f59e0b' },
  commentInput: { backgroundColor: '#f1f5f9', borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 8, padding: 15, fontSize: 16, textAlignVertical: 'top', color: '#0f172a' },
  modalActions: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 30 },
  modalBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  modalBtnCancel: { flex: 1, backgroundColor: '#94a3b8', padding: 15, borderRadius: 10, alignItems: 'center', marginRight: 10 },
  modalBtnSubmit: { flex: 1, backgroundColor: '#10b981', padding: 15, borderRadius: 10, alignItems: 'center', marginLeft: 10, shadowColor: '#10b981', shadowOpacity: 0.3, shadowRadius: 4 }
});