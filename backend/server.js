require('dotenv').config();
const app = require('./src/app');
const connectDB = require('./src/config/db');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    const server = app.listen(PORT, () => {
      console.log(`E-Pharmacy sunucusu ${PORT} portunda çalışıyor (${process.env.NODE_ENV || 'development'}).`);
    });

    const shutdown = (signal) => {
      console.log(`${signal} sinyali alındı, sunucu kapatılıyor...`);
      server.close(() => {
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (err) {
    console.error('Sunucu başlatılamadı:', err.message);
    process.exit(1);
  }
};

startServer();

