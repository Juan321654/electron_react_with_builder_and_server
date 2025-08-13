NOTE: `Build` can take up a long time, unless it cancels itself it can go up to 15 minutes

`master` `branch` status: working


1. npx create-react-app <your_app_name>
2. npm i cross-env electron-is-dev cors express
3. npm i -D concurrently electron electron-builder wait-on
4. Now create a file “electron.js” inside Public folder of your project directory, and paste code below inside that —
5.
```js
const electron = require("electron");
const app = electron.app;
const BrowserWindow = electron.BrowserWindow;
const path = require("path");
// const isDev = require("electron-is-dev");  // this package seems to have broken in the latest changes so we are using a custom checker
const isDev = process.env.NODE_ENV !== 'production' && 
             !app.isPackaged && 
             process.defaultApp;

// Import our Express server module
const createServer = require('./server');

// API Server configuration
const API_PORT = 3001;
let apiServer;

let mainWindow;
function createWindow() {
  mainWindow = new BrowserWindow({ 
    width: 900, 
    height: 680,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false
    } 
  });
  mainWindow.loadURL(
    isDev
      ? "http://localhost:3000"
      : `file://${path.join(__dirname, "../build/index.html")}`
  );
  mainWindow.on("closed", () => (mainWindow = null));
}
app.on("ready", () => {
  // Start the API server
  apiServer = createServer(API_PORT);
  
  // Create the main application window
  createWindow();
  
  // Log that API server is started
  console.log(`API Server started at http://localhost:${API_PORT}`);
});
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

// Clean up the API server when the app is quitting
app.on("will-quit", () => {
  if (apiServer && apiServer.server) {
    apiServer.server.close(() => {
      console.log("API Server closed");
    });
  }
});
app.on("activate", () => {
  if (mainWindow === null) {
    createWindow();
  }
});
```
6. server: create a file in `public` called `server.js`
```js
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

```

7. accessing in the front end:
```js
const API_BASE_URL = 'http://localhost:3001/api';
const response = await fetch(`${API_BASE_URL}/system-info`);
```

8. in `package.json` add the following
```
"description": "<your project description>",
"author": "<author of app>",
"build": {
"appId": "<com.your_app>"
},
"main": "public/electron.js",
"homepage": "./",
```
9. update `"scripts"`
```
"scripts": {
  "react-start": "react-scripts start",
  "react-build": "react-scripts build",
  "react-test": "react-scripts test --env=jsdom",
  "react-eject": "react-scripts eject",
  "electron-build": "electron-builder",
  "release": "yarn react-build && electron-builder --publish=always",
  "build": "yarn react-build && yarn electron-build",
  "start": "concurrently \"cross-env BROWSER=none yarn react-start\" \"wait-on http://localhost:3000 && electron .\"",
  "clean": "rm -rf build && rm -rf dist"
},
```
10. to test and see it on development
`npm run start`

11. to `build` 
`npm run build`

12. a new folder will appear in the root folder and you only need the 
`<react app name> Setup <version>` installer to distribute to others