import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, Alert } from 'react-native';
import axios from 'axios';
import { Dumbbell } from 'lucide-react-native';
import { router } from 'expo-router';

interface LoginScreenProps {
  onLoginSuccess: (token: string, user: any) => void;
}

export default function LoginScreen({ onLoginSuccess }: LoginScreenProps) {
  const [isLogin, setIsLogin] = useState<boolean>(true);
  const [name, setName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  const handleSubmit = async () => {
    if (!email || !password || (!isLogin && !name)) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setLoading(true);

    try {
      const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
      const payload = isLogin ? { email, password } : { name, email, password };

      const response = await axios.post(endpoint, payload);

      if (response.data.success) {
        onLoginSuccess(response.data.token, response.data.user);
      } else {
        Alert.alert('Authentication Failed', response.data.message || 'Failed to authenticate');
      }
    } catch (err: any) {
      console.log('Login error status:', err.response?.status);
      console.log('Login error body:', JSON.stringify(err.response?.data));
      Alert.alert(
        'Login Failed',
        err.response?.data?.message || 'Cannot reach the Fitwave server. Check if the server is running.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleUseDemo = () => {
    setEmail('demo@fitwave.com');
    setPassword('password123');
    setIsLogin(true);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <View style={styles.logoContainer}>
          <Dumbbell size={28} color="#00f2fe" />
        </View>

        <Text style={styles.title}>
          Fit<Text style={{ color: '#00f2fe' }}>wave</Text>
        </Text>
        <Text style={styles.subtitle}>AI Powered Gym Training & Live Sync</Text>

        <View style={styles.form}>
          {!isLogin && (
            <TextInput
              placeholder="Full Name"
              placeholderTextColor="#8e9bb4"
              style={styles.input}
              value={name}
              onChangeText={setName}
            />
          )}

          <TextInput
            placeholder="Email Address"
            placeholderTextColor="#8e9bb4"
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />

          <TextInput
            placeholder="Password"
            placeholderTextColor="#8e9bb4"
            secureTextEntry
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            autoCapitalize="none"
          />
          {isLogin && (
            <TouchableOpacity onPress={() => router.push('/forgot-password')} style={{ alignSelf: 'flex-end', marginTop: -4, marginBottom: 8 }}>
              <Text style={{ color: '#00f2fe', fontSize: 12 }}>Forgot Password?</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity style={styles.button} onPress={handleSubmit} disabled={loading}>
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.buttonText}>{isLogin ? 'Sign In' : 'Sign Up'}</Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <TouchableOpacity onPress={() => setIsLogin(!isLogin)}>
            <Text style={styles.footerText}>
              {isLogin ? "New to Fitwave? " : "Already have an account? "}
              <Text style={styles.footerLink}>{isLogin ? 'Sign Up' : 'Sign In'}</Text>
            </Text>
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity style={styles.demoButton} onPress={handleUseDemo}>
            <Text style={styles.demoButtonText}>Quick Demo Account</Text>
          </TouchableOpacity>
          <Text style={styles.demoSubtext}>Alex Fit (demo@fitwave.com / password123)</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#090a0f',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: 'rgba(22, 25, 37, 0.65)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  logoContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(0, 242, 254, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0, 242, 254, 0.3)',
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#ffffff',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: '#8e9bb4',
    marginBottom: 28,
  },
  form: {
    width: '100%',
    gap: 14,
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 12,
    color: '#ffffff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
  },
  button: {
    backgroundColor: '#4facfe',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
    shadowColor: '#4facfe',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  footer: {
    marginTop: 24,
    width: '100%',
    alignItems: 'center',
  },
  footerText: {
    color: '#8e9bb4',
    fontSize: 13,
  },
  footerLink: {
    color: '#4facfe',
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    width: '100%',
    marginVertical: 18,
  },
  demoButton: {
    borderWidth: 1,
    borderColor: 'rgba(0, 242, 254, 0.3)',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 24,
    width: '100%',
    alignItems: 'center',
  },
  demoButtonText: {
    color: '#00f2fe',
    fontSize: 13,
    fontWeight: '600',
  },
  demoSubtext: {
    fontSize: 10,
    color: '#8e9bb4',
    marginTop: 6,
  },
});
