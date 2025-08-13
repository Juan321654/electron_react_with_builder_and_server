import './App.css';
import { useState } from 'react';
import Button from '@mui/material/Button';

// API base URL - will work in both development and production
const API_BASE_URL = 'http://localhost:3001/api';

function App() {
  const [systemInfo, setSystemInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchSystemInfo = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`${API_BASE_URL}/system-info`);
      
      if (!response.ok) {
        throw new Error(`API request failed with status ${response.status}`);
      }
      
      const data = await response.json();
      setSystemInfo(data);
    } catch (error) {
      console.error('Error fetching system info:', error);
      setError(error.message || 'Failed to fetch system information');
      
      // Fallback for development or if API fails
      if (process.env.NODE_ENV === 'development') {
        setSystemInfo({
          cpuCores: 4,
          cpuModel: 'Development Mode - Mock CPU',
          totalMemory: 8589934592,
          freeMemory: 4294967296,
          platform: 'browser',
          osType: 'Browser',
          osRelease: '1.0.0',
          hostname: 'dev-environment',
          uptime: 3600
        });
      }
    } finally {
      setLoading(false);
    }
  };

  // Format bytes to a more readable format (MB, GB)
  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Additional API endpoints
  const [cpuDetails, setCpuDetails] = useState(null);
  const [memoryDetails, setMemoryDetails] = useState(null);
  const [osDetails, setOsDetails] = useState(null);
  const [activeTab, setActiveTab] = useState('system');

  const fetchCpuDetails = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/cpu`);
      if (!response.ok) throw new Error(`API request failed with status ${response.status}`);
      const data = await response.json();
      setCpuDetails(data);
    } catch (error) {
      console.error('Error fetching CPU details:', error);
      setError(error.message || 'Failed to fetch CPU information');
    } finally {
      setLoading(false);
    }
  };

  const fetchMemoryDetails = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/memory`);
      if (!response.ok) throw new Error(`API request failed with status ${response.status}`);
      const data = await response.json();
      setMemoryDetails(data);
    } catch (error) {
      console.error('Error fetching Memory details:', error);
      setError(error.message || 'Failed to fetch Memory information');
    } finally {
      setLoading(false);
    }
  };

  const fetchOsDetails = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/os`);
      if (!response.ok) throw new Error(`API request failed with status ${response.status}`);
      const data = await response.json();
      setOsDetails(data);
    } catch (error) {
      console.error('Error fetching OS details:', error);
      setError(error.message || 'Failed to fetch OS information');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      <h1>PI-HUB System Information</h1>
      
      <div className="tab-container">
        <Button 
          variant={activeTab === 'system' ? "contained" : "outlined"} 
          color="primary" 
          onClick={() => { setActiveTab('system'); fetchSystemInfo(); }}
          disabled={loading}
          className="tab-button"
        >
          System Overview
        </Button>
        
        <Button 
          variant={activeTab === 'cpu' ? "contained" : "outlined"} 
          color="primary" 
          onClick={() => { setActiveTab('cpu'); fetchCpuDetails(); }}
          disabled={loading}
          className="tab-button"
        >
          CPU Details
        </Button>
        
        <Button 
          variant={activeTab === 'memory' ? "contained" : "outlined"} 
          color="primary" 
          onClick={() => { setActiveTab('memory'); fetchMemoryDetails(); }}
          disabled={loading}
          className="tab-button"
        >
          Memory Details
        </Button>
        
        <Button 
          variant={activeTab === 'os' ? "contained" : "outlined"} 
          color="primary" 
          onClick={() => { setActiveTab('os'); fetchOsDetails(); }}
          disabled={loading}
          className="tab-button"
        >
          OS Details
        </Button>
      </div>
      
      {loading && <div className="loading">Loading data...</div>}
      
      {error && (
        <div className="error-message">
          Error: {error}
        </div>
      )}
      
      {activeTab === 'system' && systemInfo && (
        <div className="system-info">
          <h2>System Information</h2>
          <ul>
            <li><strong>CPU Cores:</strong> {systemInfo.cpuCores}</li>
            <li><strong>CPU Model:</strong> {systemInfo.cpuModel}</li>
            <li><strong>Total Memory:</strong> {formatBytes(systemInfo.totalMemory)}</li>
            <li><strong>Free Memory:</strong> {formatBytes(systemInfo.freeMemory)}</li>
            <li><strong>Platform:</strong> {systemInfo.platform}</li>
            <li><strong>OS Type:</strong> {systemInfo.osType}</li>
            <li><strong>OS Release:</strong> {systemInfo.osRelease}</li>
            <li><strong>Hostname:</strong> {systemInfo.hostname}</li>
            <li><strong>Uptime:</strong> {Math.floor(systemInfo.uptime / 60)} minutes</li>
          </ul>
        </div>
      )}
      
      {activeTab === 'cpu' && cpuDetails && (
        <div className="system-info">
          <h2>CPU Details</h2>
          <ul>
            <li><strong>CPU Count:</strong> {cpuDetails.count}</li>
            <li><strong>Model:</strong> {cpuDetails.model}</li>
            <li><strong>Speed:</strong> {cpuDetails.speed} MHz</li>
          </ul>
          <h3>Individual CPU Cores</h3>
          <div className="cpu-cores">
            {cpuDetails.details.map((cpu, index) => (
              <div key={index} className="cpu-core">
                <h4>Core {index}</h4>
                <ul>
                  <li>Model: {cpu.model}</li>
                  <li>Speed: {cpu.speed} MHz</li>
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {activeTab === 'memory' && memoryDetails && (
        <div className="system-info">
          <h2>Memory Details</h2>
          <ul>
            <li><strong>Total Memory:</strong> {formatBytes(memoryDetails.total)}</li>
            <li><strong>Free Memory:</strong> {formatBytes(memoryDetails.free)}</li>
            <li><strong>Used Memory:</strong> {formatBytes(memoryDetails.used)}</li>
            <li><strong>Percentage Used:</strong> {memoryDetails.percentUsed}%</li>
          </ul>
          <div className="memory-bar">
            <div 
              className="memory-used" 
              style={{ width: `${memoryDetails.percentUsed}%` }}
              title={`${memoryDetails.percentUsed}% Used`}
            ></div>
          </div>
        </div>
      )}
      
      {activeTab === 'os' && osDetails && (
        <div className="system-info">
          <h2>Operating System Details</h2>
          <ul>
            <li><strong>Platform:</strong> {osDetails.platform}</li>
            <li><strong>Type:</strong> {osDetails.type}</li>
            <li><strong>Release:</strong> {osDetails.release}</li>
            <li><strong>Architecture:</strong> {osDetails.architecture}</li>
            <li><strong>Hostname:</strong> {osDetails.hostname}</li>
            <li><strong>Uptime:</strong> {Math.floor(osDetails.uptime / 60)} minutes</li>
            <li><strong>User:</strong> {osDetails.userInfo.username}</li>
            <li><strong>Home Directory:</strong> {osDetails.userInfo.homedir}</li>
          </ul>
        </div>
      )}
    </div>
  );
}

export default App;
