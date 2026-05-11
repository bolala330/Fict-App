import React, { useState } from 'react';
import { View, TextInput, Text, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../services/firebaseConfig';
import { COLORS } from '../utils/constants';
import CustomButton from '../components/CustomButton'; // UPDATED

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <Text style={styles.title}>FICT ACCESS</Text>
      <Text style={styles.subtitle}>Welcome to the Future of Reporting</Text>

      <TextInput 
        style={styles.input} 
        placeholder="Email" 
        placeholderTextColor={COLORS.textSecondary}
        value={email} onChangeText={setEmail} 
      />
      <TextInput 
        style={styles.input} 
        placeholder="Password" 
        placeholderTextColor={COLORS.textSecondary}
        value={password} onChangeText={setPassword} secureTextEntry 
      />

      {error && <Text style={styles.error}>{error}</Text>}

      {/* UPDATED COMPONENT */}
      <CustomButton 
        title="INITIATE SEQUENCE" 
        onPress={handleLogin} 
        loading={loading}
      />

      <TouchableOpacity onPress={() => navigation.navigate('Register')}>
        <Text style={styles.link}>New Unit? Register Here</Text>
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, justifyContent: 'center', padding: 20 },
  title: { fontSize: 40, fontWeight: 'bold', color: COLORS.primary, textAlign: 'center', marginBottom: 10, letterSpacing: 2 },
  subtitle: { fontSize: 16, color: COLORS.textSecondary, textAlign: 'center', marginBottom: 30 },
  input: { backgroundColor: COLORS.surface, color: COLORS.text, padding: 15, borderRadius: 10, marginBottom: 15, borderWidth: 1, borderColor: COLORS.border },
  error: { color: COLORS.danger, textAlign: 'center', marginBottom: 10 },
  link: { color: COLORS.secondary, textAlign: 'center', marginTop: 10 }
});