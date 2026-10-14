const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../.env') });

const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

const { reminderService } = require('./services/reminderService');

// Connect to Database and start Server
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log(`Backend API Health Check: http://localhost:${PORT}/api/health`);
    reminderService.startCron();
  });
}).catch((err) => {
  console.error('Failed to start server due to DB connection error:', err);
});
