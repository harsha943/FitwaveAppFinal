import React, { createContext, useState, useEffect, useContext, ReactNode } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { io, Socket } from 'socket.io-client';
import { BACKEND_URL } from '../constants/Config';

axios.defaults.baseURL = BACKEND_URL;

export interface User {
  id?: string;
  _id?: string;
  name?: string;
  email?: string;
  dailyStepGoal?: number;
  dailyWaterGoal?: number;
  dailyCalorieGoal?: number;
  weight?: number;
  [key: string]: any;
}

export interface HealthData {
  steps: number;
  caloriesBurned: number;
  waterIntake: number;
  heartRate: number;
  sleepHours: number;
  date?: string;
  [key: string]: any;
}

export interface ExerciseSet {
  _id?: string;
  reps: number;
  weight: number;
  completed?: boolean;
}

export interface Exercise {
  _id?: string;
  name: string;
  sets: ExerciseSet[];
}

export interface Workout {
  _id?: string;
  name: string;
  duration?: number;
  caloriesBurned?: number;
  exercises: Exercise[];
  notes?: string;
  date?: string;
}

export interface Meal {
  _id?: string;
  name: string;
  calories: number;
  protein?: number;
  carbs?: number;
  fats?: number;
}

export interface DietData {
  meals: Meal[];
  [key: string]: any;
}

export interface ChatMessage {
  sender: 'user' | 'ai' | string;
  text: string;
  timestamp?: Date | string;
}

export interface AppContextType {
  token: string | null;
  user: User | null;
  loading: boolean;
  healthData: HealthData;
  workouts: Workout[];
  dietData: DietData;
  chatMessages: ChatMessage[];
  syncStatus: 'offline' | 'synced';
  aiLoading: boolean;
  BACKEND_URL: string;
  login: (newToken: string, newUser: User) => Promise<void>;
  logout: () => Promise<void>;
  updateHealth: (fields: Partial<HealthData>) => Promise<void>;
  logWorkout: (routine: Partial<Workout>) => Promise<Workout | undefined>;
  updateWorkout: (id: string, fields: Partial<Workout>) => Promise<void>;
  addMeal: (meal: Partial<Meal>) => Promise<void>;
  deleteMeal: (mealId: string) => Promise<void>;
  sendMessage: (text: string) => Promise<void>;
}

const AppContext = createContext<AppContextType>({} as AppContextType);

export function AppProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Health and fitness states
  const [healthData, setHealthData] = useState<HealthData>({ steps: 0, caloriesBurned: 0, waterIntake: 0, heartRate: 72, sleepHours: 0 });
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [dietData, setDietData] = useState<DietData>({ meals: [] });
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);

  // Socket syncing states
  const [syncStatus, setSyncStatus] = useState<'offline' | 'synced'>('offline');
  const [aiLoading, setAiLoading] = useState<boolean>(false);
  const [socket, setSocket] = useState<Socket | null>(null);

  // Initialize and check persisted auth
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const storedToken = await AsyncStorage.getItem('fitwave_token');
        const storedUser = await AsyncStorage.getItem('fitwave_user');
        
        if (storedToken && storedUser) {
          const parsedUser = JSON.parse(storedUser);
          axios.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
          setToken(storedToken);
          setUser(parsedUser);
        }
      } catch (err) {
        console.error('AsyncStorage load error:', err);
      } finally {
        setLoading(false);
      }
    };
    initializeAuth();
  }, []);

  // Connect sockets and load initial metrics
  useEffect(() => {
    if (!token || !user) return;

    // Set axios authorization
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

    const loadInitialStats = async () => {
      try {
        const [healthRes, workoutsRes, dietRes, chatRes] = await Promise.all([
          axios.get('/api/health'),
          axios.get('/api/workouts'),
          axios.get('/api/diet'),
          axios.get('/api/ai/chat')
        ]);

        if (healthRes.data.success && healthRes.data.data) {
          setHealthData(healthRes.data.data);
        }
        if (workoutsRes.data.success) {
          setWorkouts(workoutsRes.data.data);
        }
        if (dietRes.data.success && dietRes.data.data) {
          setDietData(dietRes.data.data);
        }
        if (chatRes.data.success) {
          setChatMessages(chatRes.data.data);
        }
      } catch (err: any) {
        console.error('Error fetching statistics on mobile:', err.message);
      }
    };
    loadInitialStats();

    // Setup Socket connection
    const newSocket = io(BACKEND_URL);
    setSocket(newSocket);

    newSocket.on('connect', () => {
      console.log('Mobile socket connected successfully.');
      setSyncStatus('synced');
      const userId = user.id || user._id;
      if (userId) {
        newSocket.emit('join', userId);
      }
    });

    newSocket.on('disconnect', () => {
      console.log('Mobile socket disconnected.');
      setSyncStatus('offline');
    });

    newSocket.on('healthSync', (updatedHealth: Partial<HealthData>) => {
      console.log('Mobile synced health data:', updatedHealth);
      setHealthData(prev => ({ ...prev, ...updatedHealth }));
    });

    newSocket.on('workoutSync', ({ action, data }: { action: string; data: Workout }) => {
      console.log('Mobile synced workout data:', action, data);
      if (action === 'add') {
        setWorkouts(prev => [data, ...prev]);
      } else if (action === 'update') {
        setWorkouts(prev => prev.map(w => w._id === data._id ? data : w));
      }
    });

    newSocket.on('dietSync', (updatedDiet: DietData) => {
      console.log('Mobile synced diet data:', updatedDiet);
      setDietData(updatedDiet);
    });

    newSocket.on('chatSync', (msg: ChatMessage) => {
      console.log('Mobile synced chat data:', msg);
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
  }, [token, user?.id, user?._id]);

  const login = async (newToken: string, newUser: User) => {
    await AsyncStorage.setItem('fitwave_token', newToken);
    await AsyncStorage.setItem('fitwave_user', JSON.stringify(newUser));
    axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
    setToken(newToken);
    setUser(newUser);
  };

  const logout = async () => {
    await AsyncStorage.removeItem('fitwave_token');
    await AsyncStorage.removeItem('fitwave_user');
    delete axios.defaults.headers.common['Authorization'];
    setToken(null);
    setUser(null);
    setHealthData({ steps: 0, caloriesBurned: 0, waterIntake: 0, heartRate: 72, sleepHours: 0 });
    setWorkouts([]);
    setDietData({ meals: [] });
    setChatMessages([]);
    if (socket) {
      socket.disconnect();
    }
  };

  const updateHealth = async (fields: Partial<HealthData>) => {
    try {
      // Optimistic update
      setHealthData(prev => ({ ...prev, ...fields }));

      const response = await axios.put('/api/health', fields);
      if (response.data.success) {
        setHealthData(response.data.data);
      }
    } catch (err) {
      console.error('Error updating health logs from mobile:', err);
    }
  };

  const logWorkout = async (routine: Partial<Workout>): Promise<Workout | undefined> => {
    try {
      const response = await axios.post('/api/workouts', routine);
      if (response.data.success) {
        setWorkouts(prev => [response.data.data, ...prev]);
        return response.data.data;
      }
    } catch (err) {
      console.error('Error logging workout from mobile:', err);
    }
  };

  const updateWorkout = async (id: string, fields: Partial<Workout>) => {
    try {
      // Optimistic update
      setWorkouts(prev => prev.map(w => w._id === id ? { ...w, ...fields } : w));

      const response = await axios.put(`/api/workouts/${id}`, fields);
      if (response.data.success) {
        setWorkouts(prev => prev.map(w => w._id === id ? response.data.data : w));
      }
    } catch (err) {
      console.error('Error updating workout from mobile:', err);
    }
  };

  const addMeal = async (meal: Partial<Meal>) => {
    try {
      const response = await axios.post('/api/diet', meal);
      if (response.data.success) {
        setDietData(response.data.data);
      }
    } catch (err) {
      console.error('Error adding meal from mobile:', err);
    }
  };

  const deleteMeal = async (mealId: string) => {
    try {
      const todayString = healthData.date || new Date().toISOString().split('T')[0];
      const response = await axios.delete(`/api/diet/${todayString}/meals/${mealId}`);
      if (response.data.success) {
        setDietData(response.data.data);
      }
    } catch (err) {
      console.error('Error deleting meal from mobile:', err);
    }
  };

  const sendMessage = async (text: string) => {
    try {
      const userMsg: ChatMessage = { sender: 'user', text, timestamp: new Date() };
      setChatMessages(prev => [...prev, userMsg]);
      setAiLoading(true);

      await axios.post('/api/ai/chat', { text });
    } catch (err) {
      console.error('Error sending message from mobile:', err);
      setAiLoading(false);
      setChatMessages(prev => [...prev, { sender: 'ai', text: 'Error contacting coach. Check connection.' }]);
    }
  };

  return (
    <AppContext.Provider value={{
      token, user, loading, healthData, workouts, dietData, chatMessages, syncStatus, aiLoading, BACKEND_URL,
      login, logout, updateHealth, logWorkout, updateWorkout, addMeal, deleteMeal, sendMessage
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextType {
  return useContext(AppContext);
}
