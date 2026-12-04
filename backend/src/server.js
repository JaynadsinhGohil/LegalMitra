const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../.env') });

const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

const { reminderService } = require('./services/reminderService');
const { recoverInterruptedJobs } = require('./jobs/processingJob');

// Validate mandatory environment configuration in production
function validateEnvConfig() {
  if (process.env.NODE_ENV === 'production') {
    const missing = [];
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET === 'supersecretlegalmitrakey') {
      missing.push('JWT_SECRET (must be configured with a secure non-default secret)');
    }
    if (!process.env.MONGODB_URI) {
      missing.push('MONGODB_URI');
    }
    const provider = (process.env.LLM_PROVIDER || 'gemini').toLowerCase();
    if (provider === 'openai' && !process.env.OPENAI_API_KEY) {
      missing.push('OPENAI_API_KEY (required for LLM_PROVIDER=openai)');
    } else if (provider === 'gemini' && !process.env.GEMINI_API_KEY) {
      missing.push('GEMINI_API_KEY (required for LLM_PROVIDER=gemini)');
    }

    if (missing.length > 0) {
      console.error('[FATAL] Missing required production configuration:');
      missing.forEach((item) => console.error(`  - ${item}`));
      process.exit(1);
    }
  }
}

validateEnvConfig();

// Connect to Database and start Server
connectDB().then(async () => {
  try {
    const recovered = await recoverInterruptedJobs();
    if (recovered > 0) {
      console.log(`[Server] Successfully recovered and re-enqueued ${recovered} interrupted document(s).`);
    }
  } catch (recErr) {
    console.warn('[Server] Job recovery warning:', recErr.message);
  }

  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log(`Backend API Health Check: http://localhost:${PORT}/api/health`);
    reminderService.startCron();
  });
}).catch((err) => {
  console.error('Failed to start server due to DB connection error:', err);
});
