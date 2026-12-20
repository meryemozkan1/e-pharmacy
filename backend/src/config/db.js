const mongoose = require('mongoose');

const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error('MONGO_URI ortam değişkeni tanımlı değil.');
  }

  const conn = await mongoose.connect(mongoUri);
  console.log(`MongoDB bağlantısı kuruldu: ${conn.connection.host}`);
  return conn;
};

module.exports = connectDB;

