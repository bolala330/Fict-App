import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { Alert, TouchableOpacity, Text } from 'react-native';
import { signOut } from 'firebase/auth';
import { auth } from '../services/firebaseConfig';

// Import Screens
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import LecturerHome from '../screens/lecturer/LecturerHome';
import LecturerReportForm from '../screens/lecturer/LecturerReportForm';
import StudentHome from '../screens/student/StudentHome';
import PrincipalHome from '../screens/principal/PrincipalHome';
import PRLReports from '../screens/principal/PRLReports'; 
import PLHome from '../screens/programLeader/PLHome';
import PLReports from '../screens/programLeader/PLReports'; 

const Stack = createStackNavigator();

export default function AppNavigator() {
  
  const handleLogout = (navigation) => {
    Alert.alert(
      "Log Out",
      "Are you sure you want to exit the system?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Log Out",
          style: "destructive",
          onPress: async () => {
            await signOut(auth);
            // Reset the stack so back button doesn't work
            navigation.reset({
              index: 0,
              routes: [{ name: 'Login' }],
            });
          }
        }
      ]
    );
  };

  const LogoutBtn = ({ navigation }) => (
    <TouchableOpacity onPress={() => handleLogout(navigation)} style={{ marginRight: 15 }}>
      <Text style={{ color: '#00d4ff', fontWeight: 'bold', fontSize: 16, textShadowColor: '#00d4ff', textShadowRadius: 5 }}>
        LOGOUT
      </Text>
    </TouchableOpacity>
  );

  return (
    <NavigationContainer>
      <Stack.Navigator 
        initialRouteName="Login" 
        screenOptions={{
          headerStyle: { backgroundColor: '#0b0f19', shadowColor: 'transparent' },
          headerTintColor: '#00d4ff', 
          headerTitleStyle: { fontWeight: 'bold', fontSize: 18, letterSpacing: 1 },
          headerTitleAlign: 'center'
        }}
      >
        {/* AUTH SCREENS */}
        <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        <Stack.Screen 
          name="Register" 
          component={RegisterScreen} 
          options={{ title: 'JOIN FICT', headerTintColor: '#fff' }} 
        />
        
        {/* LECTURER MODULES */}
        <Stack.Screen 
          name="LecturerHome" 
          component={LecturerHome} 
          options={({ navigation }) => ({ title: 'LECTURER HUB', headerRight: () => <LogoutBtn navigation={navigation} /> })} 
        />
        <Stack.Screen 
          name="LecturerReportForm" 
          component={LecturerReportForm} 
          options={{ title: 'NEW ENTRY' }} 
        />
        
        {/* STUDENT MODULES */}
        <Stack.Screen 
          name="StudentHome" 
          component={StudentHome} 
          options={({ navigation }) => ({ title: 'STUDENT PORTAL', headerRight: () => <LogoutBtn navigation={navigation} /> })} 
        />
        
        {/* PRL MODULES */}
        <Stack.Screen 
          name="PrincipalHome" 
          component={PrincipalHome} 
          options={({ navigation }) => ({ title: 'PRL ANALYTICS', headerRight: () => <LogoutBtn navigation={navigation} /> })} 
        />
        <Stack.Screen 
          name="PRLReports" 
          component={PRLReports} 
          options={({ navigation }) => ({ title: 'PRL FEEDBACK & REPORTS', headerRight: () => <LogoutBtn navigation={navigation} /> })} 
        />

        {/* PL MODULES */}
        <Stack.Screen 
          name="PLHome" 
          component={PLHome} 
          options={({ navigation }) => ({ title: 'PL ADMIN', headerRight: () => <LogoutBtn navigation={navigation} /> })} 
        />
        <Stack.Screen 
          name="PLReports" 
          component={PLReports} 
          options={({ navigation }) => ({ title: 'PL REPORTS VIEW', headerRight: () => <LogoutBtn navigation={navigation} /> })} 
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}