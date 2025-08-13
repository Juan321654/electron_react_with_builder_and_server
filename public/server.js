const express = require('express');
const cors = require('cors');
const os = require('os');

// Create Express application
function createServer(port = 3001) {
  const app = express();
  
  // Middleware
  app.use(cors()); // Enable CORS for all routes
  app.use(express.json()); // Parse JSON request bodies
  
  // Basic route for testing
  app.get('/', (req, res) => {
    res.json({ message: 'Pi Hub API Server is running' });
  });
  
  // API route for system information
  app.get('/api/system-info', (req, res) => {
    try {
      const systemInfo = {
        cpuCores: os.cpus().length,
        cpuModel: os.cpus()[0].model,
        totalMemory: os.totalmem(),
        freeMemory: os.freemem(),
        platform: os.platform(),
        osType: os.type(),
        osRelease: os.release(),
        hostname: os.hostname(),
        uptime: os.uptime()
      };
      
      res.json(systemInfo);
    } catch (error) {
      res.status(500).json({ error: error.message || 'Failed to get system information' });
    }
  });
  
  // API route for CPU details
  app.get('/api/cpu', (req, res) => {
    try {
      const cpus = os.cpus();
      res.json({
        count: cpus.length,
        model: cpus[0].model,
        speed: cpus[0].speed,
        details: cpus
      });
    } catch (error) {
      res.status(500).json({ error: error.message || 'Failed to get CPU information' });
    }
  });
  
  // API route for memory details
  app.get('/api/memory', (req, res) => {
    try {
      const totalMem = os.totalmem();
      const freeMem = os.freemem();
      res.json({
        total: totalMem,
        free: freeMem,
        used: totalMem - freeMem,
        percentUsed: ((totalMem - freeMem) / totalMem * 100).toFixed(2)
      });
    } catch (error) {
      res.status(500).json({ error: error.message || 'Failed to get memory information' });
    }
  });
  
  // API route for OS details
  app.get('/api/os', (req, res) => {
    try {
      res.json({
        platform: os.platform(),
        type: os.type(),
        release: os.release(),
        architecture: os.arch(),
        hostname: os.hostname(),
        uptime: os.uptime(),
        userInfo: os.userInfo()
      });
    } catch (error) {
      res.status(500).json({ error: error.message || 'Failed to get OS information' });
    }
  });
  
  // Error handling middleware
  app.use((err, req, res, next) => {
    console.error('Server error:', err);
    res.status(500).json({ error: 'Internal server error' });
  });
  
  // Start the server
  const server = app.listen(port, () => {
    console.log(`API Server listening on port ${port}`);
  });
  
  return { app, server };
}

module.exports = createServer;
