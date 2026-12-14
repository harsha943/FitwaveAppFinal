import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

// Initialize Gemini API if key is present and not the placeholder
const apiKey = process.env.GEMINI_API_KEY;
const isApiKeyConfigured = apiKey && apiKey !== 'YOUR_GEMINI_API_KEY_HERE' && apiKey.trim() !== '';

let genAI = null;
if (isApiKeyConfigured) {
  genAI = new GoogleGenerativeAI(apiKey);
}

// Default local expert rule templates for fallback
const FALLBACK_ANSWERS = {
  workout: (goal, weight, height) => `### 🏋️ Personalized Workout Plan (${goal.replace('_', ' ')})
Based on your metrics (${weight}kg, ${height}cm), here is a tailored routine:

| Exercise | Sets | Reps | Focus |
| :--- | :--- | :--- | :--- |
| **Warm-up: Cardio** | 1 | 5-10m | Light jog / Dynamic stretching |
| **Barbell Squats** | 4 | 8-10 | Lower body power / Core |
| **Bench Press / Push Ups** | 3 | 10-12 | Chest, shoulders & triceps |
| **Dumbbell Row / Pull-ups**| 3 | 10-12 | Upper back & biceps |
| **Planks / Hanging Core**  | 3 | 45-60s | Core stabilization |

**Coach Tip:** Focus on form over weight. Rest 90 seconds between sets. Keep pushing! 💪`,

  diet: (goal, weight) => `### 🥗 Personalized Nutrition & Macros (${goal.replace('_', ' ')})
To support your stats and ${goal.replace('_', ' ')} goals, try this daily distribution:

*   **Total Calories:** ~${goal === 'lose_weight' ? 1800 : goal === 'build_muscle' ? 2600 : 2200} kcal
*   **Protein:** ~${Math.round(weight * 2)}g (Build & Repair)
*   **Carbs:** ~220g (Energy & Fuel)
*   **Fats:** ~70g (Hormonal Health)

**Recommended Meal Plan:**
1.  **Breakfast:** 3 scrambled egg whites + 1 whole egg, oatmeal with banana, black coffee.
2.  **Lunch:** 150g grilled chicken breast, 1 cup brown rice, steamed broccoli.
3.  **Snack:** Whey protein shake, handful of almonds or raw walnuts.
4.  **Dinner:** 150g salmon or tofu, sweet potato, avocado side salad.`,

  general: "Hey! I am your Fitwave AI Coach. Tell me about your fitness goals (e.g., 'Suggest a quick home chest workout' or 'How much water should I drink?'), and let's get crushing! 🚀"
};

export async function getAiResponse(userMessage, userStats) {
  const { fitnessGoal = 'get_fit', weight = 70, height = 175, age = 25, gender = 'Male' } = userStats || {};
  const lowercaseMsg = userMessage.toLowerCase();

  // If no Gemini API key configured, use high quality fallback rules immediately
  if (!genAI) {
    if (lowercaseMsg.includes('workout') || lowercaseMsg.includes('exercise') || lowercaseMsg.includes('gym') || lowercaseMsg.includes('train')) {
      return FALLBACK_ANSWERS.workout(fitnessGoal, weight, height);
    }
    if (lowercaseMsg.includes('diet') || lowercaseMsg.includes('food') || lowercaseMsg.includes('eat') || lowercaseMsg.includes('macro') || lowercaseMsg.includes('calorie')) {
      return FALLBACK_ANSWERS.diet(fitnessGoal, weight);
    }
    return `### Fitwave Coach Response
Based on your profile (${gender}, ${age}yo, ${weight}kg, goal: ${fitnessGoal.replace('_', ' ')}):

${userMessage.length < 5 ? FALLBACK_ANSWERS.general : `To optimize your ${fitnessGoal.replace('_', ' ')} journey:
1. Ensure you hit your daily protein requirements (${Math.round(weight * 1.8)}g).
2. Incorporate progressive overload in your resistance workouts.
3. Prioritize 7-8 hours of sleep for muscle recovery.

How else can I assist your gym routine or nutrition plan today?`}`;
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const systemPrompt = `You are a certified professional Gym Trainer and Sports Nutritionist named "Fitwave Coach".
The user stats are:
- Age: ${age}
- Gender: ${gender}
- Weight: ${weight} kg
- Height: ${height} cm
- Fitness Goal: ${fitnessGoal}
Provide direct, personalized, encouraging, and actionable response. Use bold text, bullet points, and clean Markdown tables for workout routines or diets. Keep responses to under 250 words. Do not refer to yourself in the third person.`;

    const prompt = `${systemPrompt}\n\nUser Message: "${userMessage}"\nFitwave Coach Response:`;
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text().trim();
  } catch (error) {
    console.error('Error generating AI response via Gemini:', error);
    // Graceful fallback on API error
    if (lowercaseMsg.includes('workout')) {
      return FALLBACK_ANSWERS.workout(fitnessGoal, weight, height);
    }
    if (lowercaseMsg.includes('diet')) {
      return FALLBACK_ANSWERS.diet(fitnessGoal, weight);
    }
    return `I apologize, I had a connection hiccup, but as your Coach, my main advice for your stats is to drink plenty of water (~2.5L), get active, and sleep well. How can I help you customize your workouts or nutrition today?`;
  }
}
