const express = require('express');
const morgan = require('morgan'); // Logging middleware
const NodeCache = require('node-cache'); // Caching mechanism
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// 1. Advanced Middleware for request processing
app.use(express.json()); // Body parsing middleware
app.use(morgan('dev'));  // Advanced request logging middleware

// 2. Explore Server-side Caching Mechanisms
// Initialize Cache (lives for 60 seconds)
const memoryCache = new NodeCache({ stdTTL: 60 });

// 3. Background Tasks / Job Processing 
// Simple in-memory background job queue to avoid complex external setups like Redis
const jobQueue = {};

const processJobInBackground = async (jobId) => {
  jobQueue[jobId] = { status: 'processing' };
  
  // Simulate a long-running background task (e.g., generating a massive PDF report)
  setTimeout(() => {
    jobQueue[jobId] = { 
      status: 'completed', 
      result: `Successfully processed complex data report for Job #${jobId}` 
    };
    console.log(`[Background Task] Job ${jobId} completed successfully.`);
  }, 5000); // 5-second simulated background task
};

// Serve frontend
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// API endpoint to trigger a background job
app.post('/api/jobs', (req, res) => {
  const jobId = Date.now().toString();
  jobQueue[jobId] = { status: 'queued' };
  
  // Hand off to background processor without blocking the HTTP response
  processJobInBackground(jobId);
  
  res.status(202).json({ jobId, message: 'Job accepted and added to background queue' });
});

// API endpoint to poll background job status
app.get('/api/jobs/:id', (req, res) => {
  const job = jobQueue[req.params.id];
  if (!job) return res.status(404).json({ error: 'Job not found in queue' });
  res.json(job);
});

// Server-side caching API endpoint
app.get('/api/data', async (req, res) => {
  const cacheKey = 'heavy-analytics-data';
  
  // Check if data is already in cache to optimize performance
  const cachedData = memoryCache.get(cacheKey);
  if (cachedData) {
    console.log('[Cache] Serving data from memory cache. (0ms delay)');
    return res.json({ source: 'cache', data: cachedData });
  }

  // Simulate heavy database query or complex calculation
  console.log('[Cache] Cache miss! Processing heavy database query... (2000ms delay)');
  setTimeout(() => {
    const freshData = {
      items: [1024, 2048, 4096, 8192, 16384],
      calculatedTimestamp: new Date().toISOString()
    };
    
    // Save generated data to memory cache for subsequent requests
    memoryCache.set(cacheKey, freshData);
    
    res.json({ source: 'server', data: freshData });
  }, 2000); // 2-second delay for heavy DB simulation
});

app.listen(PORT, () => {
  console.log(`Task 8 Server running at http://localhost:${PORT}`);
});
