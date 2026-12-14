import User from '../models/User.js';
import Otp from '../models/Otp.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { sendOtpEmail } from '../services/emailService.js';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadDir = path.join(__dirname, '..', 'uploads');

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    cb(null, 'profile-' + Date.now() + path.extname(file.originalname));
  }
});

export const upload = multer({ storage: storage });

const JWT_SECRET = process.env.JWT_SECRET || 'fitwave_super_secret_jwt_key_2026';

// 1. Send OTP to User's Email for Registration
export const sendRegistrationOtp = async (req, res) => {
  try {
    const { email, name } = req.body;

    if (!email || !email.includes('@')) {
      return res.status(400).json({ success: false, message: 'Please provide a valid email address' });
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Check if user already exists with this email
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists. Please log in.' });
    }

    // Generate random 4-digit numeric OTP
    const generatedOtp = Math.floor(1000 + Math.random() * 9000).toString();

    // Delete any previous pending OTPs for this email
    await Otp.deleteMany({ email: normalizedEmail });

    // Save new OTP in database (with automatic 5-minute TTL)
    const otpDoc = new Otp({
      email: normalizedEmail,
      otp: generatedOtp
    });
    await otpDoc.save();

    // Send email using Brevo SMTP
    let emailSent = false;
    try {
      const emailResult = await sendOtpEmail(normalizedEmail, generatedOtp, name || 'Athlete');
      emailSent = emailResult && emailResult.success;
    } catch (emailError) {
      console.error('Brevo SMTP error while sending OTP:', emailError);
      emailSent = false;
    }

    // If email failed (e.g. IP not whitelisted), return OTP in response as fallback
    if (!emailSent) {
      return res.status(200).json({
        success: true,
        emailFailed: true,
        devOtp: generatedOtp,
        message: `Email delivery failed. Use this code to verify: ${generatedOtp}`
      });
    }

    res.status(200).json({
      success: true,
      message: `Verification code sent to ${normalizedEmail}`
    });
  } catch (error) {
    console.error('Error in sendRegistrationOtp:', error);
    res.status(500).json({ success: false, message: 'Server error sending verification code' });
  }
};

// 2. Verify OTP & Complete Registration
export const verifyOtpAndRegister = async (req, res) => {
  try {
    const { name, email, password, otp } = req.body;

    if (!name || !email || !password || !otp) {
      return res.status(400).json({ success: false, message: 'All fields (Name, Email, Password, OTP) are required' });
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Check if user already exists
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }

    // Find and verify OTP in database
    const otpRecord = await Otp.findOne({
      email: normalizedEmail,
      otp: otp.trim()
    });

    if (!otpRecord) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired verification code. Please request a new code.'
      });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user with default biometrics
    const user = new User({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      age: 25,
      gender: 'Male',
      weight: 75,
      height: 175,
      fitnessGoal: 'build_muscle',
      activityLevel: 'moderately_active',
      dailyStepGoal: 10000,
      dailyCalorieGoal: 2650,
      dailyWaterGoal: 3000
    });

    await user.save();

    // Clean up OTP record
    await Otp.deleteMany({ email: normalizedEmail });

    // Generate JWT token
    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '30d' });

    res.status(201).json({
      success: true,
      message: 'Email verified and account registered successfully!',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        age: user.age,
        gender: user.gender,
        weight: user.weight,
        height: user.height,
        fitnessGoal: user.fitnessGoal,
        activityLevel: user.activityLevel,
        dailyStepGoal: user.dailyStepGoal,
        dailyCalorieGoal: user.dailyCalorieGoal,
        dailyWaterGoal: user.dailyWaterGoal,
        avatar: user.avatar
      }
    });
  } catch (error) {
    console.error('Error in verifyOtpAndRegister:', error);
    res.status(500).json({ success: false, message: 'Server error during registration' });
  }
};

// 3. Standard Login
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password required' });
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Check if user exists
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid credentials. User not found.' });
    }

    // Compare passwords
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Invalid credentials. Incorrect password.' });
    }

    // Create JWT token
    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '30d' });

    res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        age: user.age,
        gender: user.gender,
        weight: user.weight,
        height: user.height,
        fitnessGoal: user.fitnessGoal,
        activityLevel: user.activityLevel,
        dailyStepGoal: user.dailyStepGoal,
        dailyCalorieGoal: user.dailyCalorieGoal,
        dailyWaterGoal: user.dailyWaterGoal,
        avatar: user.avatar
      }
    });
  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({ success: false, message: 'Server error during login' });
  }
};

// 4. Legacy register endpoint (direct registration without OTP)
export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required' });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      name,
      email: normalizedEmail,
      password: hashedPassword,
    });

    await user.save();

    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '30d' });

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        age: user.age,
        gender: user.gender,
        weight: user.weight,
        height: user.height,
        fitnessGoal: user.fitnessGoal,
        activityLevel: user.activityLevel,
        dailyStepGoal: user.dailyStepGoal,
        dailyCalorieGoal: user.dailyCalorieGoal,
        dailyWaterGoal: user.dailyWaterGoal,
        avatar: user.avatar
      }
    });
  } catch (error) {
    console.error('Register Error:', error);
    res.status(500).json({ success: false, message: 'Server error during registration' });
  }
};

// 5. Get User Profile
export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    console.error('Error fetching profile:', error);
    res.status(500).json({ success: false, message: 'Server error fetching profile' });
  }
};

// 6. Update User Profile
export const updateProfile = async (req, res) => {
  try {
    const allowedFields = [
      'name', 'email', 'age', 'gender', 'weight', 'height', 'bodyFat', 'targetWeight',
      'fitnessGoal', 'activityLevel', 'dailyStepGoal', 'dailyCalorieGoal',
      'dailyWaterGoal', 'macroGoals', 'connectedDevices', 'avatar'
    ];

    const updateData = { profileCompleted: true };
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.userId,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select('-password');

    res.status(200).json({ success: true, data: updatedUser });
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({ success: false, message: 'Server error updating profile' });
  }
};

export const uploadProfilePhoto = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const userId = req.userId;
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const avatarUrl = `http://localhost:5000/uploads/${req.file.filename}`;
    user.avatar = avatarUrl;
    await user.save();

    res.status(200).json({ success: true, avatarUrl, data: user });
  } catch (error) {
    console.error('Error uploading profile photo:', error);
    res.status(500).json({ success: false, message: 'Server error uploading photo' });
  }
};

export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ success: false, message: 'Email is required' });

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });
    
    if (!user) {
      return res.status(200).json({ success: true, message: 'If an account exists, a reset code was sent.' });
    }

    const generatedOtp = Math.floor(1000 + Math.random() * 9000).toString();
    await Otp.deleteMany({ email: normalizedEmail });
    await new Otp({ email: normalizedEmail, otp: generatedOtp }).save();

    try {
      await sendOtpEmail(normalizedEmail, generatedOtp, user.name || 'Athlete');
    } catch (e) {
      console.warn("Email send failed, fallback to returning OTP in dev", e);
      return res.status(200).json({ success: true, message: 'Reset code generated.', devOtp: generatedOtp });
    }

    res.status(200).json({ success: true, message: 'Reset code sent to email.' });
  } catch (error) {
    console.error('Error in forgotPassword:', error);
    res.status(500).json({ success: false, message: 'Server error in forgot password' });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    if (!email || !otp || !newPassword) return res.status(400).json({ success: false, message: 'Missing fields' });

    const normalizedEmail = email.toLowerCase().trim();
    const otpRecord = await Otp.findOne({ email: normalizedEmail, otp: otp.trim() });
    
    if (!otpRecord) {
      return res.status(400).json({ success: false, message: 'Invalid or expired reset code.' });
    }

    const user = await User.findOne({ email: normalizedEmail });
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();
    
    await Otp.deleteMany({ email: normalizedEmail });

    res.status(200).json({ success: true, message: 'Password reset successfully. You can now login.' });
  } catch (error) {
    console.error('Error in resetPassword:', error);
    res.status(500).json({ success: false, message: 'Server error resetting password' });
  }
};
