import mongoose from 'mongoose';

console.log('Test: Connecting to MongoDB...');
try {
  await mongoose.connect('mongodb://127.0.0.1:27017/fitwave', {
    serverSelectionTimeoutMS: 5000
  });
  console.log('Test: Connected successfully!');
  await mongoose.connection.close();
  console.log('Test: Connection closed.');
} catch (err) {
  console.error('Test: Connection failed!', err);
}
process.exit(0);
