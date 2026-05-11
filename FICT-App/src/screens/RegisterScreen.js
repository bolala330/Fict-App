import React, { useState } from 'react';
import { View, TextInput, Text, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../services/firebaseConfig';
import { COLORS } from '../utils/constants';
import CustomButton from '../components/CustomButton'; // UPDATED

export default function RegisterScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Student');
  const [name, setName] = useState('');

  const handleRegister = async () => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      await setDoc(doc(db, "users", user.uid), { name, email, role });
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <Text style={styles.title}>REGISTRATION</Text>

      <TextInput style={styles.input} placeholder="Full Name" placeholderTextColor={COLORS.textSecondary} value={name} onChangeText={setName} />
      <TextInput style={styles.input} placeholder="Email" placeholderTextColor={COLORS.textSecondary} value={email} onChangeText={setEmail} />
      <TextInput style={styles.input} placeholder="Password" placeholderTextColor={COLORS.textSecondary} value={password} onChangeText={setPassword} secureTextEntry />
      
      <Text style={styles.label}>Select Role:</Text>
      <View style={styles.roleContainer}>
        {['Student', 'Lecturer', 'PRL', 'PL'].map((r) => (
          <TouchableOpacity 
            key={r} 
            style={[styles.roleBtn, role === r && { borderColor: COLORS.primary }]} 
            onPress={() => setRole(r)}
          >
            <Text style={[styles.roleText, role === r && { color: COLORS.primary }]}>{r}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* UPDATED COMPONENT */}
      <CustomButton title="CREATE IDENTITY" onPress={handleRegister} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, justifyContent: 'center', padding: 20 },
  title: { fontSize: 32, fontWeight: 'bold', color: COLORS.primary, textAlign: 'center', marginBottom: 20 },
  input: { backgroundColor: COLORS.surface, color: COLORS.text, padding: 15, borderRadius: 10, marginBottom: 15, borderWidth: 1, borderColor: COLORS.border },
  label: { color: COLORS.textSecondary, marginBottom: 10 },
  roleContainer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 20 },
  roleBtn: { width: '48%', padding: 10, borderWidth: 1, borderColor: COLORS.border, borderRadius: 8, alignItems: 'center', marginBottom: 10 },
  roleText: { color: COLORS.textSecondary },
});