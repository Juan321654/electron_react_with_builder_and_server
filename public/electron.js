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