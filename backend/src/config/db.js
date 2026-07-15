const mongoose = require('mongoose');
const env = require('./env');

async function connectDB() {
  mongoose.set('strictQuery', true);
  await mongoose.connect(env.mongoUri);
  console.log('MongoDB connected');

  mongoose.connection.on('disconnected', () => {
    console.error('MongoDB disconnected, mongoose will retry automatically');
  });
}

module.exports = connectDB;
