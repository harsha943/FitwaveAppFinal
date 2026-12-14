import React, { useState } from 'react';
import { Dumbbell, Sparkles, Link2, Apple, ChevronRight, Calculator, Flame, Activity } from 'lucide-react';

const ACTIVITIES = {
  running: { name: 'Running', met: 9.8, color: '#ff3366' },
  weightlifting: { name: 'Weightlifting', met: 3.5, color: '#a154f2' },
  cycling: { name: 'Cycling', met: 7.5, color: '#00f2fe' },
  swimming: { name: 'Swimming', met: 5.8, color: '#00ff87' }
};

export default function Landing({ onNavigateAuth }) {
  // Calculator state
  const [weight, setWeight] = useState(70);
  const [duration, setDuration] = useState(30);
  const [activity, setActivity] = useState('running');
  const [calculatedCalories, setCalculatedCalories] = useState(null);

  // Hover states for custom cards
  const [hoveredFeature, setHoveredFeature] = useState(null);

  const handleCalculate = (e) => {
    e.preventDefault();
    const met = ACTIVITIES[activity].met;
    // Standard formula: Calories = duration (minutes) * (MET * 3.5 * weight in kg) / 200
    const kcal = Math.round(duration * (met * 3.5 * weight) / 200);
    setCalculatedCalories(kcal);
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      color: 'var(--text-main)',
      backgroundColor: 'var(--bg-primary)'
    }}>
      {/* Header/Navbar */}
      <header className="glass-panel" style={{
        margin: '15px 15px 30px 15px',
        padding: '12px 30px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderRadius: '16px',
        border: '1px solid var(--glass-border)',
        boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.2)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '38px',
            height: '38px',
            borderRadius: '10px',
            background: 'linear-gradient(135deg, var(--color-blue), var(--color-violet))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white'
          }}>
            <Dumbbell size={20} />
          </div>
          <h1 style={{ fontSize: '20px', fontWeight: '800', letterSpacing: '0.5px' }}>
            Fit<span style={{ color: '#00f2fe' }}>wave</span>
          </h1>
        </div>

        <nav style={{ display: 'flex', gap: '24px', alignItems: 'center' }} className="nav-links">
          <a href="#features" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: '14px', fontWeight: '500', transition: 'color 0.2s' }}>Features</a>
          <a href="#calculator" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: '14px', fontWeight: '500', transition: 'color 0.2s' }}>Burn Calculator</a>
          <a href="#stats" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: '14px', fontWeight: '500', transition: 'color 0.2s' }}>Our Impact</a>
        </nav>

        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            onClick={() => onNavigateAuth('login')}
            className="btn-outline"
            style={{ padding: '8px 20px', fontSize: '14px', borderRadius: '10px' }}
          >
            Sign In
          </button>
          <button
            onClick={() => onNavigateAuth('register')}
            className="btn-gradient"
            style={{ padding: '8px 20px', fontSize: '14px', borderRadius: '10px' }}
          >
            Get Started
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '60px 20px',
        maxWidth: '1000px',
        margin: '0 auto',
        gap: '24px'
      }}>
        <div style={{
          padding: '6px 14px',
          borderRadius: '20px',
          background: 'rgba(0, 242, 254, 0.1)',
          border: '1px solid rgba(0, 242, 254, 0.2)',
          fontSize: '12px',
          fontWeight: '600',
          color: '#00f2fe',
          letterSpacing: '1px',
          textTransform: 'uppercase',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <Sparkles size={14} /> Powered by Advanced GenAI
        </div>

        <h2 style={{
          fontSize: 'clamp(36px, 6vw, 64px)',
          fontWeight: '800',
          lineHeight: '1.1',
          letterSpacing: '-1px',
          background: 'linear-gradient(135deg, #fff 30%, #a154f2 70%, #00f2fe 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent'
        }}>
          Elevate Your Training<br />With Intelligent Analytics
        </h2>

        <p style={{
          fontSize: 'clamp(15px, 2.5vw, 19px)',
          color: 'var(--text-muted)',
          maxWidth: '650px',
          lineHeight: '1.6'
        }}>
          Fitwave syncs workouts across all devices, gives live nutrition and fitness insights, and pairs you with an AI Personal Coach tailored to your goals.
        </p>

        <div style={{ display: 'flex', gap: '16px', marginTop: '10px' }}>
          <button
            onClick={() => onNavigateAuth('register')}
            className="btn-gradient"
            style={{ padding: '14px 28px', fontSize: '15px', borderRadius: '12px' }}
          >
            Start Free Journey <ChevronRight size={16} />
          </button>
          <a
            href="#features"
            className="btn-outline"
            style={{ padding: '14px 28px', fontSize: '15px', borderRadius: '12px', textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}
          >
            Explore Features
          </a>
        </div>

        {/* CSS Mockup Dashboard Grid */}
        <div style={{
          marginTop: '60px',
          width: '100%',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '20px'
        }}>
          {/* Mock Stat Panel */}
          <div className="glass-panel" style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '12px', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Daily Sync Status</span>
              <span style={{ padding: '3px 8px', borderRadius: '12px', background: 'rgba(0, 255, 135, 0.1)', color: 'var(--color-green)', fontSize: '11px', fontWeight: '600' }}>Active Live</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
              <span style={{ fontSize: '32px', fontWeight: '800' }}>8,432</span>
              <span style={{ fontSize: '14px', color: 'var(--text-muted)' }}>/ 10,000 steps</span>
            </div>
            <div style={{ height: '6px', borderRadius: '3px', background: 'rgba(255, 255, 255, 0.05)', overflow: 'hidden' }}>
              <div style={{ width: '84.3%', height: '100%', background: 'linear-gradient(90deg, var(--color-blue), var(--color-cyan))' }}></div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-muted)' }}>
              <span>🔥 420 kcal burned</span>
              <span>💧 1.8 L drunk</span>
            </div>
          </div>

          {/* Mock AI Conversation */}
          <div className="glass-panel" style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '12px', height: '100%' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#00f2fe', boxShadow: '0 0 8px #00f2fe' }}></div>
              <span style={{ fontSize: '13px', fontWeight: '700' }}>AI Personal Coach</span>
            </div>
            <div style={{
              background: 'rgba(255, 255, 255, 0.03)',
              borderRadius: '8px',
              padding: '10px',
              fontSize: '12px',
              lineHeight: '1.4',
              color: 'var(--text-muted)'
            }}>
              "Excellent workout earlier, Alex! Your heart rate reached the aerobic zone for 22 mins. Let's aim to hit 25g of protein in your next meal to optimize recovery."
            </div>
            <div style={{
              background: 'rgba(0, 242, 254, 0.05)',
              borderRadius: '8px',
              padding: '8px 10px',
              fontSize: '12px',
              textAlign: 'right',
              color: '#00f2fe',
              alignSelf: 'flex-end',
              border: '1px solid rgba(0, 242, 254, 0.1)'
            }}>
              "Will do! Adding high protein chicken wrap now."
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" style={{
        padding: '80px 20px',
        maxWidth: '1200px',
        margin: '0 auto',
        width: '100%',
        background: 'radial-gradient(circle at 50% 50%, rgba(161, 84, 242, 0.03) 0%, transparent 60%)'
      }}>
        <h3 style={{ fontSize: '32px', fontWeight: '800', textAlign: 'center', marginBottom: '15px' }}>
          Explore Next-Level Fitness Capabilities
        </h3>
        <p style={{ color: 'var(--text-muted)', textAlign: 'center', maxWidth: '600px', margin: '0 auto 50px auto', fontSize: '15px' }}>
          A cohesive ecosystem that links web, mobile, and machine intelligence to streamline your health routines.
        </p>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '24px'
        }}>
          {/* Card 1: AI Coach */}
          <div
            className="glass-panel"
            onMouseEnter={() => setHoveredFeature(0)}
            onMouseLeave={() => setHoveredFeature(null)}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '15px',
              borderColor: hoveredFeature === 0 ? 'rgba(161, 84, 242, 0.3)' : 'var(--glass-border)',
              boxShadow: hoveredFeature === 0 ? 'var(--glow-violet)' : 'none'
            }}
          >
            <div style={{
              width: '45px',
              height: '45px',
              borderRadius: '12px',
              background: 'rgba(161, 84, 242, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--color-violet)'
            }}>
              <Sparkles size={22} />
            </div>
            <h4 style={{ fontSize: '18px', fontWeight: '700' }}>Interactive AI Coach</h4>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: '1.5' }}>
              Chat with a dedicated fitness assistant powered by Gemini. Get instant workout plans, form instructions, and personalized motivation.
            </p>
          </div>

          {/* Card 2: Real-time Sync */}
          <div
            className="glass-panel"
            onMouseEnter={() => setHoveredFeature(1)}
            onMouseLeave={() => setHoveredFeature(null)}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '15px',
              borderColor: hoveredFeature === 1 ? 'rgba(0, 242, 254, 0.3)' : 'var(--glass-border)',
              boxShadow: hoveredFeature === 1 ? 'var(--glow-cyan)' : 'none'
            }}
          >
            <div style={{
              width: '45px',
              height: '45px',
              borderRadius: '12px',
              background: 'rgba(79, 172, 254, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#00f2fe'
            }}>
              <Link2 size={22} />
            </div>
            <h4 style={{ fontSize: '18px', fontWeight: '700' }}>Seamless Live Syncing</h4>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: '1.5' }}>
              Track steps, sleep, and heart rate on the mobile app, and watch your stats update instantly on the desktop dashboard via WebSockets.
            </p>
          </div>

          {/* Card 3: Workout Logs */}
          <div
            className="glass-panel"
            onMouseEnter={() => setHoveredFeature(2)}
            onMouseLeave={() => setHoveredFeature(null)}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '15px',
              borderColor: hoveredFeature === 2 ? 'rgba(0, 255, 135, 0.3)' : 'var(--glass-border)',
              boxShadow: hoveredFeature === 2 ? 'var(--glow-green)' : 'none'
            }}
          >
            <div style={{
              width: '45px',
              height: '45px',
              borderRadius: '12px',
              background: 'rgba(0, 255, 135, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--color-green)'
            }}>
              <Dumbbell size={22} />
            </div>
            <h4 style={{ fontSize: '18px', fontWeight: '700' }}>Deep Workout Tracking</h4>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: '1.5' }}>
              Log weight, reps, sets, and workout categories. Visualize historic growth and progressive overload parameters with ease.
            </p>
          </div>

          {/* Card 4: Nutrition insight */}
          <div
            className="glass-panel"
            onMouseEnter={() => setHoveredFeature(3)}
            onMouseLeave={() => setHoveredFeature(null)}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '15px',
              borderColor: hoveredFeature === 3 ? 'rgba(255, 51, 102, 0.3)' : 'var(--glass-border)',
              boxShadow: hoveredFeature === 3 ? '0 0 15px rgba(255, 51, 102, 0.25)' : 'none'
            }}
          >
            <div style={{
              width: '45px',
              height: '45px',
              borderRadius: '12px',
              background: 'rgba(255, 51, 102, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--color-red)'
            }}>
              <Apple size={22} />
            </div>
            <h4 style={{ fontSize: '18px', fontWeight: '700' }}>Nutrition Analytics</h4>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: '1.5' }}>
              Keep tabs on daily proteins, fats, carbs, and water. Set customized target macros and inspect daily calorie breakdown.
            </p>
          </div>
        </div>
      </section>

      {/* Interactive Tool Section */}
      <section id="calculator" style={{
        padding: '60px 20px',
        maxWidth: '750px',
        margin: '0 auto',
        width: '100%'
      }}>
        <div className="glass-panel" style={{
          padding: '40px 30px',
          border: '1px solid rgba(79, 172, 254, 0.2)',
          boxShadow: 'var(--glow-cyan)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '15px' }}>
            <Calculator style={{ color: '#00f2fe' }} size={24} />
            <h3 style={{ fontSize: '24px', fontWeight: '800' }}>Active Calorie Burn Estimator</h3>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '25px', lineHeight: '1.5' }}>
            Try our interactive MET-based tool. Input your stats below to calculate an estimate of active calories burned for different fitness routines!
          </p>

          <form onSubmit={handleCalculate} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '15px' }}>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '600' }}>Weight (kg)</label>
                <input
                  type="number"
                  min="30"
                  max="200"
                  value={weight}
                  onChange={(e) => setWeight(Number(e.target.value))}
                  className="input-glass"
                  required
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '600' }}>Duration (minutes)</label>
                <input
                  type="number"
                  min="5"
                  max="300"
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                  className="input-glass"
                  required
                />
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '600' }}>Workout Activity Type</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
                {Object.keys(ACTIVITIES).map((key) => {
                  const act = ACTIVITIES[key];
                  const isSelected = activity === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setActivity(key)}
                      style={{
                        background: isSelected ? act.color : 'rgba(255, 255, 255, 0.02)',
                        color: isSelected ? '#000' : 'var(--text-main)',
                        border: '1px solid',
                        borderColor: isSelected ? act.color : 'var(--glass-border)',
                        padding: '12px',
                        borderRadius: '10px',
                        fontSize: '13px',
                        fontWeight: '700',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        transition: 'all 0.2s'
                      }}
                    >
                      <Activity size={16} />
                      {act.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <button type="submit" className="btn-gradient" style={{ width: '100%', justifyContent: 'center', padding: '12px 0', fontSize: '14px' }}>
              <Flame size={16} /> Estimate Calories Burned
            </button>
          </form>

          {calculatedCalories !== null && (
            <div style={{
              marginTop: '30px',
              padding: '20px',
              borderRadius: '12px',
              background: 'rgba(0, 242, 254, 0.05)',
              border: '1px solid rgba(0, 242, 254, 0.15)',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              animation: 'fadeIn 0.3s ease-out'
            }}>
              <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase' }}>Estimated Energy Expenditure</span>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px', color: '#00f2fe' }}>
                <span style={{ fontSize: '48px', fontWeight: '800', textShadow: '0 0 10px rgba(0, 242, 254, 0.3)' }}>{calculatedCalories}</span>
                <span style={{ fontSize: '16px', fontWeight: '600' }}>kcal</span>
              </div>
              <p style={{ fontSize: '11px', color: 'var(--text-muted)', maxWidth: '400px' }}>
                Based on a MET value of {ACTIVITIES[activity].met} for {ACTIVITIES[activity].name.toLowerCase()} at {weight}kg for {duration} mins.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Stats Section */}
      <section id="stats" style={{
        padding: '60px 20px 80px 20px',
        maxWidth: '1000px',
        margin: '0 auto',
        width: '100%'
      }}>
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-around',
          gap: '30px',
          textAlign: 'center'
        }}>
          <div>
            <h5 style={{ fontSize: '40px', fontWeight: '800', color: '#00f2fe', textShadow: 'var(--glow-cyan)' }}>12,400+</h5>
            <span style={{ fontSize: '13px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Active Trainees</span>
          </div>
          <div>
            <h5 style={{ fontSize: '40px', fontWeight: '800', color: 'var(--color-violet)', textShadow: 'var(--glow-violet)' }}>52,900+</h5>
            <span style={{ fontSize: '13px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Workouts Recorded</span>
          </div>
          <div>
            <h5 style={{ fontSize: '40px', fontWeight: '800', color: 'var(--color-green)', textShadow: 'var(--glow-green)' }}>99.9%</h5>
            <span style={{ fontSize: '13px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Real-time Sync Rate</span>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        marginTop: 'auto',
        borderTop: '1px solid var(--glass-border)',
        padding: '30px 20px',
        textAlign: 'center',
        fontSize: '13px',
        color: 'var(--text-muted)',
        background: 'var(--bg-secondary)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
          <div style={{
            width: '24px',
            height: '24px',
            borderRadius: '6px',
            background: 'linear-gradient(135deg, var(--color-blue), var(--color-violet))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white'
          }}>
            <Dumbbell size={12} />
          </div>
          <span style={{ fontWeight: '700', color: 'var(--text-main)' }}>Fitwave</span>
        </div>
        <p>&copy; {new Date().getFullYear()} Fitwave AI Ecosystem. All rights reserved.</p>
      </footer>
    </div>
  );
}
