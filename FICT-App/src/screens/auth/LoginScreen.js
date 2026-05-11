import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../../services/firebaseConfig';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Missing Information", "Please enter both email and password.");
      return;
    }

    setLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      const userDoc = await getDoc(doc(db, "users", user.uid));
      
      if (userDoc.exists()) {
        const role = userDoc.data().role;
        
        if (role === 'Lecturer') {
          Alert.alert("Welcome Back", "Accessing Lecturer Hub...");
          navigation.replace('LecturerHome');
        } else if (role === 'Student') {
          Alert.alert("Welcome Back", "Accessing Student Portal...");
          navigation.replace('StudentHome');
        } else if (role === 'PRL') {
          Alert.alert("Welcome Back", "Accessing PRL Analytics...");
          navigation.replace('PrincipalHome');
        } else if (role === 'PL') {
          Alert.alert("Welcome Back", "Accessing PL Admin...");
          navigation.replace('PLHome');
        } else {
          Alert.alert("Configuration Error", "Role not defined.");
        }
      } else {
        Alert.alert("Access Denied", "User profile not found in database.");
      }
    } catch (error) {
      let message = "An unexpected error occurred.";
      if (error.code === 'auth/invalid-credential') message = "Invalid credentials provided.";
      else message = error.message;
      Alert.alert("Login Failed", message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <View style={styles.innerContainer}>
        <Text style={styles.title}>FICT SYSTEM</Text>
        <Text style={styles.subtitle}>Faculty of ICT</Text>
        
        <TextInput placeholder="Email Address" placeholderTextColor="#64748b" style={styles.input} value={email} onChangeText={setEmail} autoCapitalize="none" />
        <TextInput placeholder="Password" placeholderTextColor="#64748b" style={styles.input} value={password} onChangeText={setPassword} secureTextEntry={true} />
        
        {loading ? <ActivityIndicator size="large" color="#00d4ff" style={{marginBottom:20}} /> : <Button title="ACCESS SYSTEM" onPress={handleLogin} color="#00d4ff" />}
        
        <View style={{marginTop: 15}}>
            <Button title="CREATE ACCOUNT" onPress={() => navigation.navigate('Register')} color="#4b5563" />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0b0f19', justifyContent: 'center' },
  innerContainer: { padding: 30 },
  title: { fontSize: 32, fontWeight: 'bold', marginBottom: 5, color: '#00d4ff', textShadowColor: '#00d4ff', textShadowRadius: 10, textAlign: 'center' },
  subtitle: { fontSize: 14, marginBottom: 40, color: '#64748b', textAlign: 'center', letterSpacing: 2 },
  input: { backgroundColor: '#151e2e', color: '#fff', borderWidth:1, borderColor: '#334155', padding: 15, marginBottom: 15, borderRadius: 10, fontSize: 16 }
});