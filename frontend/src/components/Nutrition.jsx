import React, { useState } from 'react';
import { Plus, Trash2, Apple, Flame, Droplet, Clock, Sparkles, Check, Search, Utensils } from 'lucide-react';

export default function Nutrition({ dietData, healthData, user, onAddMeal, onDeleteMeal, onUpdateHealth }) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [mealCategory, setMealCategory] = useState('Breakfast');
  const [name, setName] = useState('');
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fats, setFats] = useState('');

  const meals = dietData?.meals || [];

  // Water comes from healthData (persisted in HealthLog via onUpdateHealth) — never hardcoded
  const waterLogged = healthData?.waterIntake ?? 0;
  
  // Calculate totals
  const totalCalories = meals.reduce((sum, m) => sum + (m.calories || 0), 0);
  const totalProtein = meals.reduce((sum, m) => sum + (m.protein || 0), 0);
  const totalCarbs = meals.reduce((sum, m) => sum + (m.carbs || 0), 0);
  const totalFats = meals.reduce((sum, m) => sum + (m.fats || 0), 0);

  const calorieGoal = user?.dailyCalorieGoal || 2650;
  const proteinGoal = user?.macroGoals?.protein || 175;
  const carbsGoal = user?.macroGoals?.carbs || 260;
  const fatsGoal = user?.macroGoals?.fats || 65;
  const waterGoal = user?.dailyWaterGoal || 3200;

  const presets = [
    { name: 'Oatmeal & Whey Protein', calories: 460, protein: 36, carbs: 60, fats: 8, time: '08:30' },
    { name: 'Grilled Chicken & Jasmine Rice Bowl', calories: 650, protein: 52, carbs: 70, fats: 12, time: '13:15' },
    { name: 'Greek Yogurt & Mixed Berries', calories: 280, protein: 24, carbs: 32, fats: 4, time: '17:00' },
    { name: 'Baked Salmon & Sweet Potato', calories: 620, protein: 46, carbs: 54, fats: 20, time: '20:00' },
    { name: '3 Whole Eggs & Sourdough Toast', calories: 380, protein: 22, carbs: 30, fats: 18, time: '09:00' }
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || !calories) return;

    onAddMeal({
      name: `[${mealCategory}] ${name}`,
      calories: Number(calories),
      protein: Number(protein) || 0,
      carbs: Number(carbs) || 0,
      fats: Number(fats) || 0,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });

    setName('');
    setCalories('');
    setProtein('');
    setCarbs('');
    setFats('');
    setShowAddForm(false);
  };

  const handleLogWater = (amount) => {
    if (onUpdateHealth) onUpdateHealth({ waterIntake: waterLogged + amount });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h1 style={{ fontSize: '28px', fontWeight: '800', fontFamily: 'Outfit', letterSpacing: '-0.5px' }}>
              Nutrition & Macro Tracker
            </h1>
            <span className="badge-cyan">Macro Target: 40/40/20</span>
          </div>
          <p style={{ color: '#94a3b8', fontSize: '14px', marginTop: '4px' }}>
            Track energetic intake, amino acid targets, and cellular hydration levels.
          </p>
        </div>

        <button onClick={() => setShowAddForm(!showAddForm)} className="btn-cyan">
          <Plus size={16} /> Log Meal / Snack
        </button>
      </div>

      {/* Top 4 Calorie & Macro Target Progress Cards */}
      <div className="grid-responsive-4">
        {/* Calories Ring Card */}
        <div className="glass-panel" style={{ background: 'rgba(10, 16, 30, 0.85)', padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '12px', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase' }}>Calories Logged</span>
            <Flame size={18} color="#00e5ff" />
          </div>
          <div style={{ fontSize: '32px', fontWeight: '800', fontFamily: 'Outfit', color: '#f8fafc' }}>
            {totalCalories} <span style={{ fontSize: '13px', color: '#64748b' }}>/ {calorieGoal} kcal</span>
          </div>
          <div style={{ height: '6px', background: 'rgba(255, 255, 255, 0.08)', borderRadius: '3px', marginTop: '10px', overflow: 'hidden' }}>
            <div style={{ width: `${Math.min((totalCalories / calorieGoal) * 100, 100)}%`, height: '100%', background: 'linear-gradient(90deg, #00e5ff 0%, #3b82f6 100%)' }} />
          </div>
          <div style={{ fontSize: '11px', color: '#10b981', marginTop: '6px' }}>
            {calorieGoal - totalCalories > 0 ? `${calorieGoal - totalCalories} kcal remaining` : 'Target reached!'}
          </div>
        </div>

        {/* Protein Target */}
        <div className="glass-panel" style={{ background: 'rgba(10, 16, 30, 0.85)', padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '12px', fontWeight: '700', color: '#00e5ff', textTransform: 'uppercase' }}>Protein Target</span>
            <span style={{ fontSize: '12px', color: '#00e5ff', fontWeight: '700' }}>{Math.round((totalProtein / proteinGoal) * 100)}%</span>
          </div>
          <div style={{ fontSize: '32px', fontWeight: '800', fontFamily: 'Outfit', color: '#00e5ff' }}>
            {totalProtein}g <span style={{ fontSize: '13px', color: '#64748b' }}>/ {proteinGoal}g</span>
          </div>
          <div style={{ height: '6px', background: 'rgba(255, 255, 255, 0.08)', borderRadius: '3px', marginTop: '10px', overflow: 'hidden' }}>
            <div style={{ width: `${Math.min((totalProtein / proteinGoal) * 100, 100)}%`, height: '100%', background: '#00e5ff' }} />
          </div>
          <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '6px' }}>Muscle protein synthesis</div>
        </div>

        {/* Carbs Target */}
        <div className="glass-panel" style={{ background: 'rgba(10, 16, 30, 0.85)', padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '12px', fontWeight: '700', color: '#8b5cf6', textTransform: 'uppercase' }}>Carbohydrates</span>
            <span style={{ fontSize: '12px', color: '#8b5cf6', fontWeight: '700' }}>{Math.round((totalCarbs / carbsGoal) * 100)}%</span>
          </div>
          <div style={{ fontSize: '32px', fontWeight: '800', fontFamily: 'Outfit', color: '#8b5cf6' }}>
            {totalCarbs}g <span style={{ fontSize: '13px', color: '#64748b' }}>/ {carbsGoal}g</span>
          </div>
          <div style={{ height: '6px', background: 'rgba(255, 255, 255, 0.08)', borderRadius: '3px', marginTop: '10px', overflow: 'hidden' }}>
            <div style={{ width: `${Math.min((totalCarbs / carbsGoal) * 100, 100)}%`, height: '100%', background: '#8b5cf6' }} />
          </div>
          <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '6px' }}>Muscular glycogen storage</div>
        </div>

        {/* Fats Target */}
        <div className="glass-panel" style={{ background: 'rgba(10, 16, 30, 0.85)', padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '12px', fontWeight: '700', color: '#f59e0b', textTransform: 'uppercase' }}>Essential Fats</span>
            <span style={{ fontSize: '12px', color: '#f59e0b', fontWeight: '700' }}>{Math.round((totalFats / fatsGoal) * 100)}%</span>
          </div>
          <div style={{ fontSize: '32px', fontWeight: '800', fontFamily: 'Outfit', color: '#f59e0b' }}>
            {totalFats}g <span style={{ fontSize: '13px', color: '#64748b' }}>/ {fatsGoal}g</span>
          </div>
          <div style={{ height: '6px', background: 'rgba(255, 255, 255, 0.08)', borderRadius: '3px', marginTop: '10px', overflow: 'hidden' }}>
            <div style={{ width: `${Math.min((totalFats / fatsGoal) * 100, 100)}%`, height: '100%', background: '#f59e0b' }} />
          </div>
          <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '6px' }}>Endocrine & hormone support</div>
        </div>
      </div>

      {/* Add Meal Form (Collapsible) */}
      {showAddForm && (
        <form onSubmit={handleSubmit} className="glass-panel" style={{ background: 'rgba(10, 16, 30, 0.95)', border: '1px solid rgba(0, 229, 255, 0.3)', padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#f8fafc' }}>
              Log Meal / Macro Entry
            </h3>
            <div style={{ display: 'flex', gap: '6px' }}>
              {['Breakfast', 'Lunch', 'Dinner', 'Snack'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setMealCategory(cat)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '8px',
                    border: mealCategory === cat ? '1px solid #00e5ff' : '1px solid rgba(255, 255, 255, 0.1)',
                    background: mealCategory === cat ? 'rgba(0, 229, 255, 0.15)' : 'transparent',
                    color: mealCategory === cat ? '#00e5ff' : '#94a3b8',
                    fontSize: '12px',
                    fontWeight: '600',
                    cursor: 'pointer'
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr', gap: '12px', alignItems: 'end' }}>
            <div>
              <label style={{ fontSize: '11px', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>Meal Description</label>
              <input
                type="text"
                placeholder="e.g. Grilled Chicken & Quinoa"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input-control"
                style={{ marginTop: '4px' }}
                required
              />
            </div>
            <div>
              <label style={{ fontSize: '11px', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>Calories</label>
              <input
                type="number"
                placeholder="kcal"
                value={calories}
                onChange={(e) => setCalories(e.target.value)}
                className="input-control"
                style={{ marginTop: '4px' }}
                required
              />
            </div>
            <div>
              <label style={{ fontSize: '11px', color: '#00e5ff', fontWeight: '700', textTransform: 'uppercase' }}>Protein (g)</label>
              <input
                type="number"
                placeholder="g"
                value={protein}
                onChange={(e) => setProtein(e.target.value)}
                className="input-control"
                style={{ marginTop: '4px' }}
              />
            </div>
            <div>
              <label style={{ fontSize: '11px', color: '#8b5cf6', fontWeight: '700', textTransform: 'uppercase' }}>Carbs (g)</label>
              <input
                type="number"
                placeholder="g"
                value={carbs}
                onChange={(e) => setCarbs(e.target.value)}
                className="input-control"
                style={{ marginTop: '4px' }}
              />
            </div>
            <div>
              <label style={{ fontSize: '11px', color: '#f59e0b', fontWeight: '700', textTransform: 'uppercase' }}>Fats (g)</label>
              <input
                type="number"
                placeholder="g"
                value={fats}
                onChange={(e) => setFats(e.target.value)}
                className="input-control"
                style={{ marginTop: '4px' }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
            <button type="submit" className="btn-cyan" style={{ padding: '10px 24px' }}>
              <Plus size={16} /> Add to Daily Journal
            </button>
            <button type="button" onClick={() => setShowAddForm(false)} className="btn-secondary" style={{ padding: '10px 18px' }}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Main Grid: Meal Timeline & Hydration Cylinder */}
      <div className="grid-responsive-3" style={{ gridTemplateColumns: '2fr 1fr' }}>
        {/* Meals Timeline List */}
        <div className="glass-panel" style={{ background: 'rgba(10, 16, 30, 0.85)', padding: '24px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#f8fafc', marginBottom: '16px' }}>
            Today's Logged Meals
          </h3>

          {meals.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0', color: '#64748b' }}>
              No meals logged today yet. Click "Log Meal" or choose a quick preset below.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {meals.map((meal) => (
                <div
                  key={meal._id}
                  style={{
                    background: 'rgba(14, 21, 38, 0.7)',
                    border: '1px solid rgba(255, 255, 255, 0.06)',
                    borderRadius: '14px',
                    padding: '14px 18px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '10px',
                      background: 'rgba(0, 229, 255, 0.1)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#00e5ff'
                    }}>
                      <Utensils size={18} />
                    </div>
                    <div>
                      <div style={{ fontSize: '15px', fontWeight: '700', color: '#f8fafc' }}>
                        {meal.name}
                      </div>
                      <div style={{ fontSize: '12px', color: '#94a3b8', display: 'flex', gap: '10px', marginTop: '2px' }}>
                        <span style={{ color: '#00e5ff' }}>{meal.protein || 0}g Protein</span>
                        <span style={{ color: '#8b5cf6' }}>{meal.carbs || 0}g Carbs</span>
                        <span style={{ color: '#f59e0b' }}>{meal.fats || 0}g Fats</span>
                        {meal.time && <span>• {meal.time}</span>}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{ fontSize: '16px', fontWeight: '800', color: '#f8fafc', fontFamily: 'Outfit' }}>
                      {meal.calories} <span style={{ fontSize: '12px', color: '#64748b' }}>kcal</span>
                    </div>
                    <button
                      onClick={() => onDeleteMeal(meal._id?.toString?.() || meal._id)}
                      style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', padding: '4px' }}
                      title="Delete Meal"
                      onMouseEnter={(e) => (e.currentTarget.style.color = '#f43f5e')}
                      onMouseLeave={(e) => (e.currentTarget.style.color = '#64748b')}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Quick Add Presets */}
          <div style={{ marginTop: '24px' }}>
            <h4 style={{ fontSize: '13px', color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase', marginBottom: '10px' }}>
              ⚡ Quick Food Presets
            </h4>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {presets.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => onAddMeal(p)}
                  className="btn-secondary"
                  style={{ padding: '8px 14px', fontSize: '12px' }}
                >
                  <Plus size={13} /> {p.name} ({p.calories}k)
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Hydration Tracker */}
        <div className="glass-panel" style={{ background: 'rgba(10, 16, 30, 0.85)', padding: '24px', textAlign: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '17px', fontWeight: '700', color: '#f8fafc' }}>
              Hydration Tracker
            </h3>
            <Droplet size={18} color="#00e5ff" />
          </div>

          <div style={{ fontSize: '38px', fontWeight: '800', fontFamily: 'Outfit', color: '#00e5ff' }}>
            {waterLogged} <span style={{ fontSize: '16px', color: '#94a3b8' }}>/ {waterGoal} ml</span>
          </div>
          <div style={{ fontSize: '12px', color: '#10b981', margin: '4px 0 16px 0' }}>
            {Math.round((waterLogged / waterGoal) * 100)}% of daily target reached
          </div>

          {/* Quick Water Log Buttons */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
            <button onClick={() => handleLogWater(250)} className="btn-secondary" style={{ padding: '8px 0', fontSize: '12px' }}>
              +250ml
            </button>
            <button onClick={() => handleLogWater(500)} className="btn-secondary" style={{ padding: '8px 0', fontSize: '12px' }}>
              +500ml
            </button>
            <button onClick={() => handleLogWater(1000)} className="btn-secondary" style={{ padding: '8px 0', fontSize: '12px' }}>
              +1000ml
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
