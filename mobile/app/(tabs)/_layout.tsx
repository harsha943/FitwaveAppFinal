import React from 'react';
import { Tabs } from 'expo-router';
import { LayoutDashboard, Dumbbell, Apple, Sparkles, Calendar, Activity, User, Bluetooth } from 'lucide-react-native';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#00f2fe',
        tabBarInactiveTintColor: '#8e9bb4',
        tabBarStyle: {
          backgroundColor: '#11131c',
          borderTopColor: 'rgba(255, 255, 255, 0.08)',
          paddingTop: 6,
          height: 60,
          paddingBottom: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '500',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ color }) => <LayoutDashboard color={color} size={20} />,
        }}
      />
      <Tabs.Screen
        name="device-connect"
        options={{
          title: 'Watch',
          tabBarIcon: ({ color }) => <Bluetooth color={color} size={20} />,
        }}
      />
      <Tabs.Screen
        name="planner"
        options={{
          title: 'AI Planner',
          tabBarIcon: ({ color }) => <Sparkles color={color} size={20} />,
        }}
      />
      <Tabs.Screen
        name="workouts"
        options={{
          title: 'Workouts',
          tabBarIcon: ({ color }) => <Dumbbell color={color} size={20} />,
        }}
      />
      <Tabs.Screen
        name="scheduler"
        options={{
          title: 'Scheduler',
          tabBarIcon: ({ color }) => <Calendar color={color} size={20} />,
        }}
      />
      <Tabs.Screen
        name="health-risk"
        options={{
          title: 'Health Risk',
          tabBarIcon: ({ color }) => <Activity color={color} size={20} />,
        }}
      />
      <Tabs.Screen
        name="nutrition"
        options={{
          title: 'Nutrition',
          tabBarIcon: ({ color }) => <Apple color={color} size={20} />,
        }}
      />
      <Tabs.Screen
        name="ai-coach"
        options={{
          title: 'AI Coach',
          tabBarIcon: ({ color }) => <Sparkles color={color} size={20} />,
        }}
      />
      <Tabs.Screen
        name="two"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color }) => <User color={color} size={20} />,
        }}
      />
    </Tabs>
  );
}
