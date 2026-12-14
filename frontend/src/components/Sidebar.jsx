import React from 'react';
import {
  LayoutDashboard,
  Sparkles,
  BookOpen,
  Camera,
  Apple,
  Activity,
  BarChart3,
  MessageSquare,
  User as UserIcon,
  LogOut,
  Dumbbell,
  ShieldCheck,
  Zap,
  Calendar,
  Watch
} from 'lucide-react';

export default function Sidebar({ activeScreen, setActiveScreen, user, onLogout, isOpen, onClose }) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'workout-planner', label: 'Workout Planner', icon: Sparkles, badge: 'AI' },
    { id: 'workout-scheduler', label: 'Smart Scheduler', icon: Calendar, badge: 'Auto' },
    { id: 'health-risk', label: 'Health Risk', icon: Activity },
    { id: 'exercise-library', label: 'Exercise Library', icon: BookOpen },
    { id: 'realtime-analysis', label: 'Real-Time Analysis', icon: Camera, badge: 'Live' },
    { id: 'nutrition-tracker', label: 'Nutrition Tracker', icon: Apple },
    { id: 'health-monitoring', label: 'Health Monitoring', icon: Activity, pulse: true },
    { id: 'progress-analytics', label: 'Progress Analytics', icon: BarChart3 },
    { id: 'ai-chat', label: 'AI Chat Assistant', icon: MessageSquare },
    { id: 'device-connect', label: 'Connect Smartwatch', icon: Watch, badge: 'New' },
    { id: 'user-profile', label: 'User Profile', icon: UserIcon }
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="mobile-sidebar-backdrop"
        />
      )}

      {/* Main Sidebar Container */}
      <aside className={`app-sidebar ${isOpen ? 'open' : ''}`}>
        {/* FitWave Logo */}
        <div style={{
          padding: '24px 20px 20px 20px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.05)'
        }}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #00e5ff 0%, #0077ff 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 20px rgba(0, 229, 255, 0.45)',
            color: '#030712'
          }}>
            <Zap size={22} strokeWidth={2.8} fill="#030712" />
          </div>
          <div>
            <h1 style={{
              fontSize: '22px',
              fontWeight: '800',
              fontFamily: 'Outfit',
              letterSpacing: '-0.5px',
              display: 'flex',
              alignItems: 'center',
              lineHeight: 1
            }}>
              Fit<span style={{ color: '#00e5ff', textShadow: '0 0 12px rgba(0, 229, 255, 0.5)' }}>Wave</span>
            </h1>
            <span style={{ fontSize: '10px', color: '#64748b', fontWeight: '600', letterSpacing: '0.8px', textTransform: 'uppercase' }}>
              AI Biometric OS
            </span>
          </div>
        </div>

        {/* Navigation List */}
        <nav style={{
          flex: 1,
          padding: '16px 12px',
          display: 'flex',
          flexDirection: 'column',
          gap: '4px'
        }}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeScreen === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveScreen(item.id);
                  if (onClose) onClose();
                }}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '11px 14px',
                  borderRadius: '12px',
                  border: isActive ? '1px solid rgba(0, 229, 255, 0.4)' : '1px solid transparent',
                  background: isActive ? 'linear-gradient(90deg, rgba(0, 229, 255, 0.12) 0%, rgba(0, 229, 255, 0.03) 100%)' : 'transparent',
                  color: isActive ? '#00e5ff' : '#94a3b8',
                  fontWeight: isActive ? '700' : '500',
                  fontSize: '13.5px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  textAlign: 'left',
                  boxShadow: isActive ? '0 0 20px rgba(0, 229, 255, 0.15)' : 'none'
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.04)';
                    e.currentTarget.style.color = '#f8fafc';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = '#94a3b8';
                  }
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <Icon
                    size={18}
                    color={isActive ? '#00e5ff' : '#94a3b8'}
                    style={{
                      filter: isActive ? 'drop-shadow(0 0 6px rgba(0, 229, 255, 0.6))' : 'none'
                    }}
                  />
                  <span>{item.label}</span>
                </div>

                {item.badge && (
                  <span style={{
                    fontSize: '10px',
                    fontWeight: '700',
                    padding: '2px 6px',
                    borderRadius: '6px',
                    background: item.badge === 'Live' ? 'rgba(244, 63, 94, 0.18)' : 'rgba(0, 229, 255, 0.18)',
                    color: item.badge === 'Live' ? '#f43f5e' : '#00e5ff',
                    border: item.badge === 'Live' ? '1px solid rgba(244, 63, 94, 0.4)' : '1px solid rgba(0, 229, 255, 0.4)'
                  }}>
                    {item.badge}
                  </span>
                )}
                {item.pulse && (
                  <span style={{
                    width: '7px',
                    height: '7px',
                    borderRadius: '50%',
                    background: '#10b981',
                    boxShadow: '0 0 8px #10b981'
                  }} />
                )}
              </button>
            );
          })}
        </nav>

        {/* User Profile Badge at bottom of Sidebar (Matching screenshot "Harsha Nallabothula") */}
        <div style={{
          padding: '14px 16px',
          margin: '12px',
          borderRadius: '14px',
          background: 'rgba(14, 21, 38, 0.8)',
          border: '1px solid rgba(0, 229, 255, 0.15)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px'
        }}>
          <div
            onClick={() => setActiveScreen('user-profile')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              minWidth: 0,
              flex: 1,
              cursor: 'pointer'
            }}
          >
            <div style={{ position: 'relative', flexShrink: 0 }}>
              <img
                src={user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'}
                alt="Avatar"
                onError={(e) => {
                  e.target.src = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200';
                }}
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: activeScreen === 'user-profile' ? '2px solid #00e5ff' : '2px solid rgba(255, 255, 255, 0.1)'
                }}
              />
              <span style={{
                position: 'absolute',
                bottom: 0,
                right: 0,
                width: '10px',
                height: '10px',
                borderRadius: '50%',
                background: '#10b981',
                border: '2px solid #070b16'
              }} />
            </div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{
                fontSize: '13px',
                fontWeight: '700',
                color: '#f8fafc',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
              }}>
                {user?.name || 'Harsha Nallabothula'}
              </div>
              <div style={{
                fontSize: '11px',
                color: '#94a3b8',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
              }}>
                {user?.email || 'harsha@fitwave.com'}
              </div>
            </div>
          </div>

          <button
            onClick={onLogout}
            style={{
              background: 'none',
              border: 'none',
              color: '#94a3b8',
              cursor: 'pointer',
              padding: '6px',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'color 0.2s ease'
            }}
            title="Log Out"
            onMouseEnter={(e) => (e.currentTarget.style.color = '#f43f5e')}
            onMouseLeave={(e) => (e.currentTarget.style.color = '#94a3b8')}
          >
            <LogOut size={16} />
          </button>
        </div>
      </aside>
    </>
  );
}
