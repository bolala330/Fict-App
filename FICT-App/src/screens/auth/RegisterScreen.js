import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { setDoc, doc } from 'firebase/firestore';
import { auth, db } from '../../services/firebaseConfig';

export default function RegisterScreen({ navigation }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Student');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!name || !email || !password) return Alert.alert("Missing Details", "Please fill in all fields.");
    if (password.length < 6) return Alert.alert("Weak Password", "Password must be at least 6 characters.");

    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      await setDoc(doc(db, "users", userCredential.user.uid), { name, email, role, createdAt: new Date() });
      Alert.alert("Account Initialized", `Account created for ${role}. You can now login.`, [{ text: "OK", onPress: () => navigation.goBack() }]);
    } catch (error) {
      let message = "An error occurred during registration.";
      if (error.code === 'auth/email-already-in-use') message = "This email is already registered.";
      Alert.alert("Registration Failed", message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Text style={styles.title}>JOIN FICT</Text>
        <Text style={styles.subtitle}>Faculty of ICT System</Text>
        
        <TextInput placeholder="Full Name" placeholderTextColor="#64748b" style={styles.input} value={name} onChangeText={setName} />
        <TextInput placeholder="Email Address" placeholderTextColor="#64748b" style={styles.input} value={email} onChangeText={setEmail} autoCapitalize="none" />
        <TextInput placeholder="Password" placeholderTextColor="#64748b" style={styles.input} value={password} onChangeText={setPassword} secureTextEntry={true} />

        <Text style={styles.label}>Select Access Level (Role)</Text>
        <View style={styles.pickerContainer}>
          <Picker selectedValue={role} onValueChange={setRole} style={{ color: '#fff' }}>
            <Picker.Item label="Student" value="Student" />
            <Picker.Item label="Lecturer" value="Lecturer" />
            <Picker.Item label="Principal (PRL)" value="PRL" />
            <Picker.Item label="Program Leader (PL)" value="PL" />
          </Picker>
        </View>

        {loading ? <ActivityIndicator size="large" color="#00d4ff" style={{marginTop:20}} /> : <Button title="CREATE ACCOUNT" onPress={handleRegister} color="#00d4ff" />}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0b0f19' }, 
  scrollContainer: { padding: 30, justifyContent: 'center', minHeight: '100%' },
  title: { fontSize: 32, fontWeight: 'bold', marginBottom: 5, textAlign: 'center', color: '#00d4ff', textShadowColor: '#00d4ff', textShadowRadius: 10 },
  subtitle: { fontSize: 14, marginBottom: 40, textAlign: 'center', color: '#64748b', letterSpacing: 1 },
  input: { backgroundColor: '#151e2e', color: '#fff', borderWidth: 1, borderColor: '#334155', padding: 15, marginBottom: 15, borderRadius: 10, fontSize: 16 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 8, color: '#94a3b8' },
  pickerContainer: { backgroundColor: '#151e2e', borderWidth: 1, borderColor: '#334155', borderRadius: 10, marginBottom: 20 }
});