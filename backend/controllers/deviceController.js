import { google } from 'googleapis';

const SCOPES = [
  'https://www.googleapis.com/auth/fitness.activity.read',
  'https://www.googleapis.com/auth/fitness.heart_rate.read',
  'https://www.googleapis.com/auth/fitness.body.read',
  'https://www.googleapis.com/auth/fitness.sleep.read',
];

function getOAuth2Client() {
  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI || 'http://localhost:5000/api/devices/google-fit/callback'
  );
}

// Step 1: Generate Google OAuth URL
export const getGoogleFitAuthUrl = (req, res) => {
  const oauth2Client = getOAuth2Client();
  const url = oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: SCOPES,
    prompt: 'consent',
  });
  res.json({ success: true, url });
};

// Step 2: Handle OAuth callback & exchange code for tokens
export const handleGoogleFitCallback = async (req, res) => {
  const { code } = req.query;
  try {
    const oauth2Client = getOAuth2Client();
    const { tokens } = await oauth2Client.getToken(code);
    // Redirect to frontend with tokens in query (for demo; in production use secure session/DB)
    const frontendUrl = `http://localhost:5173/devices?access_token=${tokens.access_token}&refresh_token=${tokens.refresh_token || ''}`;
    res.redirect(frontendUrl);
  } catch (err) {
    console.error('Google OAuth callback error:', err);
    res.redirect('http://localhost:5173/devices?error=auth_failed');
  }
};

// Step 3: Fetch health data from Google Fit using stored token
export const syncGoogleFitData = async (req, res) => {
  const { access_token } = req.body;
  if (!access_token) {
    return res.status(400).json({ success: false, message: 'Access token required' });
  }

  try {
    const oauth2Client = getOAuth2Client();
    oauth2Client.setCredentials({ access_token });

    const fitness = google.fitness({ version: 'v1', auth: oauth2Client });

    const now = Date.now();
    const oneDayAgo = now - 24 * 60 * 60 * 1000;

    // Fetch Steps
    const stepsRes = await fitness.users.dataset.aggregate({
      userId: 'me',
      requestBody: {
        aggregateBy: [{ dataTypeName: 'com.google.step_count.delta' }],
        bucketByTime: { durationMillis: 86400000 },
        startTimeMillis: oneDayAgo,
        endTimeMillis: now,
      },
    });

    // Fetch Calories
    const calRes = await fitness.users.dataset.aggregate({
      userId: 'me',
      requestBody: {
        aggregateBy: [{ dataTypeName: 'com.google.calories.expended' }],
        bucketByTime: { durationMillis: 86400000 },
        startTimeMillis: oneDayAgo,
        endTimeMillis: now,
      },
    });

    // Fetch Heart Rate
    const hrRes = await fitness.users.dataset.aggregate({
      userId: 'me',
      requestBody: {
        aggregateBy: [{ dataTypeName: 'com.google.heart_rate.bpm' }],
        bucketByTime: { durationMillis: 86400000 },
        startTimeMillis: oneDayAgo,
        endTimeMillis: now,
      },
    });

    // Parse values safely
    const steps = stepsRes.data.bucket?.[0]?.dataset?.[0]?.point?.[0]?.value?.[0]?.intVal || 0;
    const calories = Math.round(calRes.data.bucket?.[0]?.dataset?.[0]?.point?.[0]?.value?.[0]?.fpVal || 0);
    const heartRate = Math.round(hrRes.data.bucket?.[0]?.dataset?.[0]?.point?.[0]?.value?.[0]?.fpVal || 0);

    res.json({
      success: true,
      data: { steps, caloriesBurned: calories, heartRate },
      source: 'Google Fit',
      syncedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error('Google Fit sync error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to sync Google Fit data. Token may be expired.' });
  }
};
