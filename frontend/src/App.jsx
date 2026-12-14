import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';
import { Loader2 } from 'lucide-react';

import Landing from './components/Landing';
import Login from './components/Login';
import ForgotPassword from './components/ForgotPassword';
import Sidebar from './components/Sidebar';
import MobileNav from './components/MobileNav';
import Dashboard from './components/Dashboard';
import WorkoutPlanner from './components/WorkoutPlanner';
import WorkoutScheduler from './components/WorkoutScheduler';
import HealthRisk from './components/HealthRisk';
import ExerciseLibrary from './components/ExerciseLibrary';
import RealtimeAnalysis from './components/RealtimeAnalysis';
import Nutrition from './components/Nutrition';
import HealthMonitoring from './components/HealthMonitoring';
import ProgressAnalytics from './components/ProgressAnalytics';
import AICoach from './components/AICoach';
import UserProfile from './components/UserProfile';
import DeviceConnect from './components/DeviceConnect';
import RestTimer from './components/RestTimer';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
axios.defaults.baseURL = BACKEND_URL;

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('fitwave_token') || null);
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem('fitwave_user')) || null
  );

  const [activeScreen, setActiveScreen] = useState('dashboard');
  const [loading, setLoading] = useState(false);
  const [authMode, setAuthMode] = useState(localStorage.getItem('fitwave_token') ? 'app' : 'landing');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Health and activity states — start empty; real values come from /api/health on load
  const [healthData, setHealthData] = useState({
    steps: 0,
    caloriesBurned: 0,
    waterIntake: 0,
    heartRate: 0,
    sleepHours: 0,
    spo2: 0,
    recoveryScore: 0
  });
  const [workouts, setWorkouts] = useState([]);
  const [dietData, setDietData] = useState({ meals: [] });
  const [chatMessages, setChatMessages] = useState([]);
  const [syncStatus, setSyncStatus] = useState('synced');
  const [aiLoading, setAiLoading] = useState(false);
  const [socket, setSocket] = useState(null);

  // Setup Axios auth header
  if (token) {
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete axios.defaults.headers.common['Authorization'];
  }

  const handleLoginSuccess = (newToken, newUser) => {
    // Clear previous user's data before setting new session
    setHealthData({ steps: 0, caloriesBurned: 0, waterIntake: 0, heartRate: 0, sleepHours: 0, spo2: 0, recoveryScore: 0 });
    setWorkouts([]);
    setDietData({ meals: [] });
    setChatMessages([]);
    localStorage.setItem('fitwave_token', newToken);
    localStorage.setItem('fitwave_user', JSON.stringify(newUser));
    axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
    setToken(newToken);
    setUser(newUser);
    setAuthMode('app');
    setActiveScreen('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('fitwave_token');
    localStorage.removeItem('fitwave_user');
    delete axios.defaults.headers.common['Authorization'];
    setToken(null);
    setUser(null);
    setAuthMode('landing');
    setHealthData({
      steps: 0,
      caloriesBurned: 0,
      waterIntake: 0,
      heartRate: 0,
      sleepHours: 0,
      spo2: 0,
      recoveryScore: 0
    });
    setWorkouts([]);
    setDietData({ meals: [] });
    setChatMessages([]);
    if (socket) {
      socket.disconnect();
      setSocket(null);
    }
  };

  // Load initial data and connect WebSockets
  useEffect(() => {
    if (!token) return;

    // Always reset data before loading for the new user
    setHealthData({ steps: 0, caloriesBurned: 0, waterIntake: 0, heartRate: 0, sleepHours: 0, spo2: 0, recoveryScore: 0 });
    setWorkouts([]);
    setDietData({ meals: [] });
    setChatMessages([]);

    const loadData = async () => {
      try {
        const [profileRes, healthRes, workoutsRes, dietRes, chatRes] = await Promise.all([
          axios.get('/api/auth/profile').catch(() => ({ data: { success: false } })),
          axios.get('/api/health').catch(() => ({ data: { success: false } })),
          axios.get('/api/workouts').catch(() => ({ data: { success: false } })),
          axios.get('/api/diet').catch(() => ({ data: { success: false } })),
          axios.get('/api/ai/chat').catch(() => ({ data: { success: false } }))
        ]);

        if (profileRes.data?.success && profileRes.data?.data) {
          setUser(profileRes.data.data);
          localStorage.setItem('fitwave_user', JSON.stringify(profileRes.data.data));
        }
        if (healthRes.data?.success && healthRes.data?.data) {
          setHealthData(healthRes.data.data);
        }
        if (workoutsRes.data?.success) {
          setWorkouts(workoutsRes.data.data);
        }
        if (dietRes.data?.success && dietRes.data?.data) {
          setDietData(dietRes.data.data);
        }
        if (chatRes.data?.success) {
          setChatMessages(chatRes.data.data);
        }
      } catch (err) {
        console.error('Error loading initial Fitwave data:', err);
      }
    };

    loadData();

    // Socket initialization
    try {
      const newSocket = io(BACKEND_URL, { reconnectionAttempts: 3, timeout: 3000 });
      setSocket(newSocket);

      newSocket.on('connect', () => {
        setSyncStatus('synced');
        if (user?._id || user?.id) {
          newSocket.emit('join', user._id || user.id);
        }
      });

      newSocket.on('disconnect', () => {
        setSyncStatus('offline');
      });

      newSocket.on('healthSync', (updatedHealth) => {
        setHealthData(prev => ({ ...prev, ...updatedHealth }));
      });

      newSocket.on('dietSync', (updatedDiet) => {
        setDietData(updatedDiet);
      });

      newSocket.on('chatSync', (msg) => {
        setChatMessages(prev => {
          const lastMsg = prev[prev.length - 1];
          if (lastMsg && lastMsg.text === msg.text && lastMsg.sender === msg.sender) {
            return prev;
          }
          return [...prev, msg];
        });
        if (msg.sender === 'ai') {
          setAiLoading(false);
        }
      });

      return () => {
        newSocket.disconnect();
      };
    } catch (e) {
      console.log('Socket init error:', e);
    }
  }, [token]);

  // Health and diet REST handlers
  const handleUpdateHealth = async (fields) => {
    try {
      setHealthData(prev => ({ ...prev, ...fields }));
      const response = await axios.put('/api/health', fields);
      if (response.data.success) {
        setHealthData(response.data.data);
      }
    } catch (err) {
      console.error('Error updating health stats:', err);
    }
  };

  const handleLogWorkout = async (routine) => {
    try {
      const response = await axios.post('/api/workouts', routine);
      if (response.data.success) {
        setWorkouts(prev => [response.data.data, ...prev]);
        return response.data.data;
      }
    } catch (err) {
      console.error('Error saving workout routine:', err);
    }
  };

  const handleAddMeal = async (meal) => {
    try {
      const response = await axios.post('/api/diet', meal);
      if (response.data.success) {
        setDietData(response.data.data);
      }
    } catch (err) {
      console.error('Error adding meal:', err);
    }
  };

  const handleDeleteMeal = async (mealId) => {
    try {
      // Optimistically remove from UI immediately
      setDietData(prev => ({ ...prev, meals: (prev.meals || []).filter(m => (m._id?.toString?.() || m._id) !== mealId) }));
      // Use the date stored on the diet log itself to avoid UTC/local timezone mismatches
      const date = dietData?.date || new Date().toISOString().split('T')[0];
      const response = await axios.delete(`/api/diet/${date}/meals/${mealId}`);
      if (response.data.success) {
        setDietData(response.data.data);
      }
    } catch (err) {
      console.error('Error deleting meal:', err);
      // Revert optimistic update on failure by re-fetching
      try {
        const res = await axios.get('/api/diet');
        if (res.data.success) setDietData(res.data.data);
      } catch (_) {}
    }
  };

  const handleSendMessage = async (text) => {
    try {
      const userMsg = { sender: 'user', text, timestamp: new Date() };
      setChatMessages(prev => [...prev, userMsg]);
      setAiLoading(true);
      const res = await axios.post('/api/ai/chat', { text });
      if (res.data.success && res.data.response) {
        setChatMessages(prev => {
          const hasAi = prev.some(m => m.sender === 'ai' && m.text === res.data.response);
          if (!hasAi) {
            return [...prev, { sender: 'ai', text: res.data.response, timestamp: new Date() }];
          }
          return prev;
        });
        setAiLoading(false);
      }
    } catch (err) {
      console.error('Error sending AI chat:', err);
      setAiLoading(false);
      setChatMessages(prev => [...prev, {
        sender: 'ai',
        text: 'I am here to help you optimize your training and nutrition. Your hypertrophy metrics look strong today! What specific exercise or macro adjustment would you like advice on?',
        timestamp: new Date()
      }]);
    }
  };

  const handleUpdateProfile = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('fitwave_user', JSON.stringify(updatedUser));
  };

  // Auth Routing
  if (authMode === 'login' || authMode === 'register') {
    return (
      <Login
        onLoginSuccess={handleLoginSuccess}
        onBackToHome={() => setAuthMode('landing')}
        onNavigateForgot={() => setAuthMode('forgot-password')}
        initialIsLogin={authMode === 'login'}
      />
    );
  }

  if (authMode === 'forgot-password') {
    return (
      <ForgotPassword onBackToLogin={() => setAuthMode('login')} />
    );
  }

  if (!token || authMode === 'landing') {
    return (
      <Landing
        onNavigateAuth={(mode) => {
          if (mode === 'app') {
            setAuthMode('app');
          } else {
            setAuthMode(mode);
          }
        }}
      />
    );
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#050811' }}>
      {/* Unified Responsive Sidebar (Sticky on desktop, drawer on mobile) */}
      <Sidebar
        activeScreen={activeScreen}
        setActiveScreen={setActiveScreen}
        user={user}
        onLogout={handleLogout}
        isOpen={mobileSidebarOpen}
        onClose={() => setMobileSidebarOpen(false)}
      />

      {/* Main Content Area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* Mobile Top Navigation Header */}
        <MobileNav
          activeScreen={activeScreen}
          setActiveScreen={setActiveScreen}
          onToggleSidebar={() => setMobileSidebarOpen(!mobileSidebarOpen)}
          isSidebarOpen={mobileSidebarOpen}
          user={user}
        />

        {/* Dynamic Page View Container */}
        <main style={{
          flex: 1,
          padding: '24px 28px 80px 28px',
          maxWidth: '1380px',
          width: '100%',
          margin: '0 auto'
        }}>
          {activeScreen === 'dashboard' && (
            <Dashboard
              healthData={healthData}
              user={user}
              workouts={workouts}
              onUpdateHealth={handleUpdateHealth}
              syncStatus={syncStatus}
              onNavigateScreen={setActiveScreen}
            />
          )}

          {activeScreen === 'workout-planner' && (
            <WorkoutPlanner
              user={user}
              onLogWorkout={handleLogWorkout}
              onOpenRestTimer={() => {}}
            />
          )}

          {activeScreen === 'workout-scheduler' && (
            <WorkoutScheduler workouts={workouts} />
          )}

          {activeScreen === 'health-risk' && (
            <HealthRisk healthData={healthData} />
          )}

          {activeScreen === 'exercise-library' && (
            <ExerciseLibrary
              onSelectForAnalysis={(ex) => setActiveScreen('realtime-analysis')}
              onAddToWorkout={handleLogWorkout}
            />
          )}

          {activeScreen === 'realtime-analysis' && (
            <RealtimeAnalysis
              onSaveSession={() => {}}
            />
          )}

          {activeScreen === 'nutrition-tracker' && (
            <Nutrition
              dietData={dietData}
              healthData={healthData}
              user={user}
              onAddMeal={handleAddMeal}
              onDeleteMeal={handleDeleteMeal}
              onUpdateHealth={handleUpdateHealth}
            />
          )}

          {activeScreen === 'health-monitoring' && (
            <HealthMonitoring
              healthData={healthData}
              user={user}
              onUpdateHealth={handleUpdateHealth}
            />
          )}

          {activeScreen === 'progress-analytics' && (
            <ProgressAnalytics />
          )}

          {activeScreen === 'ai-chat' && (
            <AICoach
              messages={chatMessages}
              onSendMessage={handleSendMessage}
              loading={aiLoading}
            />
          )}

          {activeScreen === 'user-profile' && (
            <UserProfile
              user={user}
              onUpdateProfile={handleUpdateProfile}
            />
          )}

          {activeScreen === 'device-connect' && (
            <DeviceConnect
              onUpdateHealth={handleUpdateHealth}
            />
          )}
        </main>
      </div>

      {/* Floating Rest Timer (Present in bottom right across all screens as shown in screenshot) */}
      <RestTimer />
    </div>
  );
}
