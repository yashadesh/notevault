const mongoose = require('mongoose');

mongoose.set('strictQuery', true);

const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is required');
  }
  await mongoose.connect(process.env.MONGO_URI);
  return mongoose.connection;
};

module.exports = connectDB;
