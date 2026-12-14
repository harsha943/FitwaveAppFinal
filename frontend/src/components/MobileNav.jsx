import React from 'react';
import {
  Menu,
  X,
  LayoutDashboard,
  Sparkles,
  Camera,
  Apple,
  MessageSquare,
  Zap,
  Activity,
  User
} from 'lucide-react';

export default function MobileNav({ activeScreen, setActiveScreen, onToggleSidebar, isSidebarOpen, user }) {
  const quickTabs = [
    { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
    { id: 'workout-planner', label: 'Planner', icon: Sparkles },
    { id: 'realtime-analysis', label: 'AI Form', icon: Camera },
    { id: 'nutrition-tracker', label: 'Diet', icon: Apple },
    { id: 'health-monitoring', label: 'Vitals', icon: Activity },
    { id: 'ai-chat', label: 'Coach', icon: MessageSquare }
  ];

  return (
    <>
      {/* Mobile Top Header */}
      <header className="mobile-nav-header" style={{
        position: 'sticky',
        top: 0,
        zIndex: 45,
        background: 'rgba(8, 12, 24, 0.92)',
        backdropFilter: 'blur(16px)',
        borderBottom: '1px solid rgba(0, 229, 255, 0.12)',
        padding: '12px 16px',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            onClick={onToggleSidebar}
            style={{
              background: 'rgba(255, 255, 255, 0.06)',
              border: '1px solid rgba(0, 229, 255, 0.2)',
              borderRadius: '10px',
              padding: '8px',
              color: '#00e5ff',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
            aria-label="Toggle Navigation Menu"
          >
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{
              width: '28px',
              height: '28px',
              borderRadius: '8px',
              background: 'linear-gradient(135deg, #00e5ff 0%, #0077ff 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#030712'
            }}>
              <Zap size={16} strokeWidth={3} fill="#030712" />
            </div>
            <span style={{ fontSize: '17px', fontWeight: '800', fontFamily: 'Outfit' }}>
              Fit<span style={{ color: '#00e5ff' }}>Wave</span>
            </span>
          </div>
        </div>

        <div
          onClick={() => setActiveScreen('user-profile')}
          style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
        >
          <img
            src={user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'}
            alt="Avatar"
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              objectFit: 'cover',
              border: '1.5px solid #00e5ff'
            }}
          />
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="mobile-nav-bottom" style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        height: '62px',
        background: 'rgba(8, 12, 24, 0.95)',
        backdropFilter: 'blur(20px)',
        borderTop: '1px solid rgba(0, 229, 255, 0.15)',
        alignItems: 'center',
        justifyContent: 'space-around',
        zIndex: 45,
        padding: '0 8px'
      }}>
        {quickTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeScreen === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveScreen(tab.id)}
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px',
                background: 'none',
                border: 'none',
                color: isActive ? '#00e5ff' : '#64748b',
                cursor: 'pointer',
                padding: '6px 0',
                transition: 'all 0.2s ease'
              }}
            >
              <Icon
                size={20}
                color={isActive ? '#00e5ff' : '#64748b'}
                style={{ filter: isActive ? 'drop-shadow(0 0 6px rgba(0, 229, 255, 0.8))' : 'none' }}
              />
              <span style={{ fontSize: '10px', fontWeight: isActive ? '700' : '500' }}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
