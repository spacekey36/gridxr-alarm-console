import React, { useState, useEffect } from 'react';
import { 
  LayoutGrid, 
  Clock, 
  Shield, 
  Settings, 
  Filter, 
  Check, 
  Sparkles, 
  TrendingUp,
  AlertTriangle,
  Info as InfoIcon,
  Search,
  Bell,
  CheckSquare,
  AlertCircle,
  HelpCircle,
  RefreshCw,
  Sun,
  Moon,
  Palette
} from 'lucide-react';
import { initialAlarms, initialTimelineEvents } from './mockData';
import './App.css';

function App() {
  // --- States ---
  const [theme, setTheme] = useState(() => localStorage.getItem('gridxr-theme') || 'light');
  const [showSettingsMenu, setShowSettingsMenu] = useState(false);
  const [alarms, setAlarms] = useState(initialAlarms);

  useEffect(() => {
    document.body.className = theme === 'dark' ? 'theme-dark' : 'theme-light';
    localStorage.setItem('gridxr-theme', theme);
  }, [theme]);
  const [timeline, setTimeline] = useState(initialTimelineEvents);
  const [selectedAlarms, setSelectedAlarms] = useState([]);
  
  // Filters
  const [selectedSeverity, setSelectedSeverity] = useState('ALL');
  const [selectedVoltage, setSelectedVoltage] = useState('ALL');
  const [selectedRegion, setSelectedRegion] = useState('ALL');
  const [selectedTime, setSelectedTime] = useState('1H');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Uptime state (simulated ticking)
  const [uptimeStr, setUptimeStr] = useState("142d 06h 12m");
  
  // AI Alarm Assistance State
  const [aiApplied, setAiApplied] = useState(false);
  const [aiConfidence, setAiConfidence] = useState(82);

  // Network context
  const [networkContext, setNetworkContext] = useState("National Backbone Grid");

  // --- Dynamic Stats calculation ---
  // Count how many active, critical, and unacknowledged alerts are currently in the database
  const activeAlarms = alarms.filter(a => a.status !== 'resolved');
  const criticalCount = activeAlarms.filter(a => a.severity === 'critical').length;
  const activeCount = activeAlarms.length;
  const unackCount = activeAlarms.filter(a => a.status === 'unack').length;

  // Live Summary counts
  const liveSummary = {
    critical: alarms.filter(a => a.severity === 'critical' && a.status !== 'resolved').length,
    major: alarms.filter(a => a.severity === 'major' && a.status !== 'resolved').length,
    minor: alarms.filter(a => a.severity === 'minor' && a.status !== 'resolved').length,
    info: alarms.filter(a => a.severity === 'info' && a.status !== 'resolved').length,
  };

  // --- Uptime timer simulation ---
  useEffect(() => {
    let seconds = 30;
    let minutes = 12;
    let hours = 6;
    let days = 142;

    const interval = setInterval(() => {
      seconds += 1;
      if (seconds >= 60) {
        seconds = 0;
        minutes += 1;
        if (minutes >= 60) {
          minutes = 0;
          hours += 1;
          if (hours >= 24) {
            hours = 0;
            days += 1;
          }
        }
      }
      // Format: 142d 06h 12m
      const hrsStr = hours.toString().padStart(2, '0');
      const minsStr = minutes.toString().padStart(2, '0');
      setUptimeStr(`${days}d ${hrsStr}h ${minsStr}m`);
    }, 10000); // update every 10s to be subtle

    return () => clearInterval(interval);
  }, []);

  // --- Handlers ---
  const handleToggleSelectAll = (isFilteredList) => {
    const visibleAlarms = getFilteredAlarms();
    if (selectedAlarms.length === visibleAlarms.length) {
      setSelectedAlarms([]);
    } else {
      setSelectedAlarms(visibleAlarms.map(a => a.id));
    }
  };

  const handleToggleSelectRow = (id) => {
    if (selectedAlarms.includes(id)) {
      setSelectedAlarms(selectedAlarms.filter(item => item !== id));
    } else {
      setSelectedAlarms([...selectedAlarms, id]);
    }
  };

  const handleAcknowledgeSelected = () => {
    if (selectedAlarms.length === 0) return;
    
    // Update statuses to "ack" or "logged" based on severity, or simply mark ack
    setAlarms(prevAlarms => 
      prevAlarms.map(alarm => {
        if (selectedAlarms.includes(alarm.id)) {
          return {
            ...alarm,
            status: alarm.severity === 'info' ? 'logged' : 'ack',
            operator: 'J. Miller' // Assume logged in operator
          };
        }
        return alarm;
      })
    );

    // Add to timeline
    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2,'0')}:${now.getMinutes().toString().padStart(2,'0')}:${now.getSeconds().toString().padStart(2,'0')}.${Math.floor(Math.random()*1000).toString().padStart(3,'0')}`;
    
    const newTimelineEvents = selectedAlarms.map((id, index) => {
      const alarm = alarms.find(a => a.id === id);
      return {
        id: Date.now() + index,
        timestamp: timeStr,
        description: `Alarm ACKNOWLEDGED: ${alarm.assetId} - ${alarm.description}`,
        severity: 'resolved',
        isHistorical: false
      };
    });

    setTimeline(prev => [...newTimelineEvents, ...prev]);
    setSelectedAlarms([]);
  };

  const handleClearAlarm = () => {
    if (selectedAlarms.length === 0) return;

    // Resolve / Clear alarms from the list
    setAlarms(prevAlarms =>
      prevAlarms.map(alarm => {
        if (selectedAlarms.includes(alarm.id)) {
          return {
            ...alarm,
            status: 'resolved'
          };
        }
        return alarm;
      })
    );

    // Add resolution event to timeline
    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2,'0')}:${now.getMinutes().toString().padStart(2,'0')}:${now.getSeconds().toString().padStart(2,'0')}.${Math.floor(Math.random()*1000).toString().padStart(3,'0')}`;
    
    const newTimelineEvents = selectedAlarms.map((id, index) => {
      const alarm = alarms.find(a => a.id === id);
      return {
        id: Date.now() + 100 + index,
        timestamp: timeStr,
        description: `RESOLVED: ${alarm.assetId} - ${alarm.description}`,
        severity: 'resolved',
        isHistorical: false
      };
    });

    setTimeline(prev => [...newTimelineEvents, ...prev]);
    setSelectedAlarms([]);
  };

  // Apply AI Suggestion
  const handleApplyAiSuggestion = () => {
    setAiApplied(true);
    setAiConfidence(100);

    // Apply suggestion: Change RAM-765-L1 (Critical) to Acknowledged and update description/detail to show action taken.
    setAlarms(prevAlarms => 
      prevAlarms.map(alarm => {
        if (alarm.assetId === 'RAM-765-L1' && alarm.severity === 'critical') {
          return {
            ...alarm,
            status: 'ack',
            description: 'Breaker TRIPPED - Load shifted to Line L3 (AI Applied)',
            operator: 'AI / SYSTEM'
          };
        }
        return alarm;
      })
    );

    // Add event to timeline
    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2,'0')}:${now.getMinutes().toString().padStart(2,'0')}:${now.getSeconds().toString().padStart(2,'0')}.088`;
    
    const aiEvent = {
      id: Date.now() + 500,
      timestamp: timeStr,
      description: "AI Action Executed: Load shifted to L3 via Bus Coupler BC-01.",
      severity: 'info',
      isHistorical: false
    };

    setTimeline(prev => [aiEvent, ...prev]);
  };

  // Skip AI Suggestion
  const handleSkipAiSuggestion = () => {
    setAiApplied(false);
    setAiConfidence(0);
  };

  // --- Filtering Logic ---
  const getFilteredAlarms = () => {
    return alarms.filter(alarm => {
      // 1. Severity filter
      if (selectedSeverity !== 'ALL' && alarm.severity.toUpperCase() !== selectedSeverity) {
        return false;
      }
      
      // 2. Voltage level filter
      if (selectedVoltage !== 'ALL') {
        if (selectedVoltage === '765 KV' && !alarm.assetId.includes('765')) return false;
        if (selectedVoltage === '400 KV' && !alarm.assetId.includes('400')) return false;
        if (selectedVoltage === '220 KV' && !alarm.assetId.includes('220')) return false;
      }
      
      // 3. Search query filter
      if (searchQuery.trim() !== '') {
        const query = searchQuery.toLowerCase();
        const matchesAsset = alarm.assetId.toLowerCase().includes(query);
        const matchesDesc = alarm.description.toLowerCase().includes(query);
        const matchesOp = alarm.operator.toLowerCase().includes(query);
        if (!matchesAsset && !matchesDesc && !matchesOp) return false;
      }

      // Hide resolved alarms to keep console clean
      if (alarm.status === 'resolved') {
        return false;
      }

      return true;
    });
  };

  const filteredAlarms = getFilteredAlarms();
  const activeFiltered = filteredAlarms.filter(a => !a.isHistorical);
  const historicalFiltered = filteredAlarms.filter(a => a.isHistorical);

  // Determine color matching for timestamps in table based on severity
  const getSeverityColorClass = (severity) => {
    switch (severity) {
      case 'critical': return 'critical';
      case 'major': return 'major';
      case 'minor': return 'minor';
      case 'info': return 'info';
      default: return '';
    }
  };

  return (
    <div className="app-container">
      {/* Top Header */}
      <header className="app-header lt-header">
        <div className="lt-header-left">
          {/* 3x3 square grid icon */}
          <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
            <rect x="3" y="3" width="4" height="4" rx="0.5" />
            <rect x="10" y="3" width="4" height="4" rx="0.5" />
            <rect x="17" y="3" width="4" height="4" rx="0.5" />
            <rect x="3" y="10" width="4" height="4" rx="0.5" />
            <rect x="10" y="10" width="4" height="4" rx="0.5" />
            <rect x="17" y="10" width="4" height="4" rx="0.5" />
            <rect x="3" y="17" width="4" height="4" rx="0.5" />
            <rect x="10" y="17" width="4" height="4" rx="0.5" />
            <rect x="17" y="17" width="4" height="4" rx="0.5" />
          </svg>
          
          <div className="lt-header-sep"></div>
          
          {/* L&T stylized circular logo */}
          <svg viewBox="0 0 100 100" width="38" height="38" style={{ display: 'block' }}>
            <circle cx="50" cy="50" r="44" fill="none" stroke="currentColor" strokeWidth="5.5"/>
            {/* Slanted L */}
            <path d="M 44,26 L 20,74 L 68,74 L 68,64 L 34,64 L 51,26 Z" fill="currentColor" />
            {/* Slanted T */}
            <path d="M 57,26 L 80,26 L 80,36 L 62,36 L 52,56 L 42,56 L 52,36 Z" fill="currentColor" />
          </svg>
          
          <div className="lt-header-sep"></div>
          
          <div className="lt-brand-text">
            <div className="lt-brand-title">
              Digital Energy Soluti
              <span className="lt-solutions-o" style={{ display: 'inline-block', lineHeight: 0, verticalAlign: 'middle', margin: '0 1px' }}>
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" style={{ display: 'block' }}>
                  {/* The letter 'o' circle */}
                  <circle cx="12" cy="15" r="4" fill="none" stroke="currentColor" strokeWidth="1.8" />
                  {/* The upward arrowhead inside the circle */}
                  <path d="M12,12.5 L14.5,16 L9.5,16 Z" fill="currentColor" />
                  {/* The connection lines going out of the circle */}
                  <line x1="12" y1="11" x2="6" y2="5" stroke="currentColor" strokeWidth="1.2" />
                  <line x1="12" y1="11" x2="13" y2="4" stroke="currentColor" strokeWidth="1.2" />
                  <line x1="12" y1="11" x2="19" y2="6" stroke="currentColor" strokeWidth="1.2" />
                  
                  {/* The top nodes */}
                  <circle cx="6" cy="5" r="1.5" fill="currentColor" stroke="currentColor" />
                  <circle cx="13" cy="4" r="1.5" fill="currentColor" stroke="currentColor" />
                  <circle cx="19" cy="6" r="1.5" fill="currentColor" stroke="currentColor" />
                  
                  {/* Connection lines between top nodes */}
                  <line x1="6" y1="5" x2="13" y2="4" stroke="currentColor" strokeWidth="1" />
                  <line x1="13" y1="4" x2="19" y2="6" stroke="currentColor" strokeWidth="1" />
                </svg>
              </span>
              ns
            </div>
            <div className="lt-brand-subtitle">Power Transmission & Distribution</div>
            <div className="lt-brand-powered">Powered by L&T Spark™</div>
          </div>
        </div>
        
        <div className="header-right">
          <div className="status-item">
            <Clock size={14} />
            <span>UPTIME: {uptimeStr}</span>
          </div>
          <div className="status-item">
            <Shield size={14} />
            <span>NETWORK: <span className="secure-network">SECURE [AES-256]</span></span>
          </div>
          <div className="header-actions">
            <div className="settings-menu-container">
              <button 
                className="icon-btn" 
                onClick={() => setShowSettingsMenu(!showSettingsMenu)}
                title="Console Settings"
                style={{ 
                  backgroundColor: showSettingsMenu ? 'var(--primary-light)' : 'transparent',
                  color: showSettingsMenu ? 'var(--primary)' : 'var(--text-muted)' 
                }}
              >
                <Settings size={18} />
              </button>
              
              {showSettingsMenu && (
                <div className="settings-menu">
                  <div className="settings-menu-title">Console Settings</div>
                  <div className="settings-item">
                    <div className="settings-item-label">Interface Theme</div>
                    <select
                      className="settings-select"
                      value={theme}
                      onChange={(e) => setTheme(e.target.value)}
                    >
                      <option value="light">Light Theme</option>
                      <option value="dark">Dark Theme</option>
                    </select>
                  </div>
                </div>
              )}
            </div>
            
            <img 
              className="user-avatar" 
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80" 
              alt="User profile" 
            />
          </div>
        </div>
      </header>

      {/* Sub-Header / Console Title Bar */}
      <div className="console-title-bar">
        <div className="title-left">
          <div className="title-accent"></div>
          <h1>Alarm & Event Console</h1>
          <div className="title-badges">
            <div className="badge badge-critical">Critical: {criticalCount}</div>
            <div className="badge badge-active">Active: {activeCount}</div>
            <div className="badge badge-unack">Unack: {unackCount}</div>
          </div>
        </div>
        
        <div className="title-right">
          <div className="system-status-pill">
            <div className="status-dot"></div>
            <span>SYSTEM STATUS: NORMAL</span>
          </div>
        </div>
      </div>

      {/* Dashboard Main Grid */}
      <div className="dashboard-grid">
        
        {/* Left Sidebar */}
        <aside className="sidebar-left">
          
          {/* Network Context */}
          <div className="widget">
            <div className="widget-title">Network Context</div>
            <div className="context-select-wrapper">
              <select 
                className="context-select"
                value={networkContext}
                onChange={(e) => setNetworkContext(e.target.value)}
              >
                <option value="National Backbone Grid">National Backbone Grid</option>
                <option value="Western Grid Segment">Western Grid Segment</option>
                <option value="Northern Transmission Link">Northern Transmission Link</option>
              </select>
            </div>
            
            <div className="context-stats">
              <div className="stat-box">
                <span className="stat-number">16</span>
                <span className="stat-label">Substations</span>
              </div>
              <div className="stat-box">
                <span className="stat-number">24</span>
                <span className="stat-label">Lines</span>
              </div>
            </div>

            <div className="context-filters">
              <button 
                className={`pill-btn ${selectedVoltage === '765 KV' ? 'active' : ''}`}
                onClick={() => setSelectedVoltage(selectedVoltage === '765 KV' ? 'ALL' : '765 KV')}
              >
                765 kV
              </button>
              <button 
                className={`pill-btn ${selectedVoltage === '400 KV' ? 'active' : ''}`}
                onClick={() => setSelectedVoltage(selectedVoltage === '400 KV' ? 'ALL' : '400 KV')}
              >
                400 kV
              </button>
              <button 
                className={`pill-btn ${selectedVoltage === '220 KV' ? 'active' : ''}`}
                onClick={() => setSelectedVoltage(selectedVoltage === '220 KV' ? 'ALL' : '220 KV')}
              >
                220 kV
              </button>
            </div>
          </div>

          {/* Live Summary */}
          <div className="widget">
            <div className="widget-title">Live Summary</div>
            <div className="summary-list">
              <div 
                className={`summary-row summary-critical`} 
                onClick={() => setSelectedSeverity(selectedSeverity === 'CRITICAL' ? 'ALL' : 'CRITICAL')}
              >
                <span className="summary-name">Critical</span>
                <span className="summary-value">{liveSummary.critical.toString().padStart(2, '0')}</span>
              </div>
              <div 
                className={`summary-row summary-major`}
                onClick={() => setSelectedSeverity(selectedSeverity === 'MAJOR' ? 'ALL' : 'MAJOR')}
              >
                <span className="summary-name">Major</span>
                <span className="summary-value">{liveSummary.major.toString().padStart(2, '0')}</span>
              </div>
              <div 
                className={`summary-row summary-minor`}
                onClick={() => setSelectedSeverity(selectedSeverity === 'MINOR' ? 'ALL' : 'MINOR')}
              >
                <span className="summary-name">Minor</span>
                <span className="summary-value">{liveSummary.minor.toString().padStart(2, '0')}</span>
              </div>
              <div 
                className={`summary-row summary-info`}
                onClick={() => setSelectedSeverity(selectedSeverity === 'INFO' ? 'ALL' : 'INFO')}
              >
                <span className="summary-name">Info</span>
                <span className="summary-value">{liveSummary.info.toString().padStart(2, '0')}</span>
              </div>
            </div>
          </div>

          {/* AI Alarm Assistance */}
          <div className="ai-assistance-widget">
            <div className="ai-header">
              <Sparkles size={12} fill="currentColor" />
              <span>AI Alarm Assistance</span>
            </div>
            
            <div className="ai-card">
              <span className="ai-card-subtitle">Probable Cause</span>
              <span className="ai-card-title">
                {aiApplied 
                  ? "Load shifted successfully. System normal." 
                  : "Transformer T2 Overload @ Rampur Substation"}
              </span>
              
              <div className="ai-confidence">
                <div className="confidence-info">
                  <span>Confidence</span>
                  <span>{aiConfidence}%</span>
                </div>
                <div className="confidence-bar-bg">
                  <div 
                    className="confidence-bar-fill" 
                    style={{ width: `${aiConfidence}%`, transition: 'width 0.5s ease-out' }}
                  ></div>
                </div>
              </div>
            </div>

            <div className="ai-card">
              <span className="ai-action-text">Suggested Action</span>
              <p className="ai-suggestion">
                {aiApplied 
                  ? "Monitoring system loading parameters on adjacent lines." 
                  : "Shift load to Line L3 via Bus Coupler BC-01."}
              </p>
            </div>

            <div className="ai-buttons">
              {!aiApplied ? (
                <>
                  <button className="btn-primary" onClick={handleApplyAiSuggestion}>Apply</button>
                  <button className="btn-secondary" onClick={handleSkipAiSuggestion}>Skip Suggestion</button>
                </>
              ) : (
                <button 
                  className="btn-secondary" 
                  onClick={() => { setAiApplied(false); setAiConfidence(82); }}
                >
                  Reset AI Suggestion
                </button>
              )}
            </div>
          </div>

        </aside>

        {/* Center Main Content (Table) */}
        <main className="main-content">
          
          {/* Filters Toolbar */}
          <div className="filters-toolbar">
            <div className="filters-left">
              <div className="filters-title-btn">
                <Filter size={12} />
                <span>Filters</span>
              </div>
              
              <div className="filter-dropdown-wrapper">
                <select 
                  className="filter-select"
                  value={selectedSeverity}
                  onChange={(e) => setSelectedSeverity(e.target.value)}
                >
                  <option value="ALL">All Severities</option>
                  <option value="CRITICAL">Critical</option>
                  <option value="MAJOR">Major</option>
                  <option value="MINOR">Minor</option>
                  <option value="INFO">Info</option>
                </select>
              </div>

              <div className="filter-dropdown-wrapper">
                <select 
                  className="filter-select"
                  value={selectedVoltage}
                  onChange={(e) => setSelectedVoltage(e.target.value)}
                >
                  <option value="ALL">All Voltage Levels</option>
                  <option value="765 KV">765 kV</option>
                  <option value="400 KV">400 kV</option>
                  <option value="220 KV">220 kV</option>
                </select>
              </div>

              <div className="filter-dropdown-wrapper">
                <select 
                  className="filter-select"
                  value={selectedRegion}
                  onChange={(e) => setSelectedRegion(e.target.value)}
                >
                  <option value="ALL">Region: All</option>
                  <option value="NORTH">Region: North</option>
                  <option value="WEST">Region: West</option>
                  <option value="SOUTH">Region: South</option>
                </select>
              </div>

              <div className="filter-dropdown-wrapper">
                <select 
                  className="filter-select"
                  value={selectedTime}
                  onChange={(e) => setSelectedTime(e.target.value)}
                >
                  <option value="1H">Time: Last 1h</option>
                  <option value="6H">Time: Last 6h</option>
                  <option value="24H">Time: Last 24h</option>
                </select>
              </div>
            </div>

            {/* Quick search input */}
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <input 
                type="text" 
                placeholder="Search description/asset..." 
                className="filter-select"
                style={{ 
                  paddingLeft: '24px', 
                  border: '1px solid var(--border-color)', 
                  backgroundColor: '#fff',
                  width: '160px',
                  textTransform: 'none'
                }}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <Search size={10} style={{ position: 'absolute', left: '8px', color: 'var(--text-light)' }} />
            </div>
          </div>

          {/* Alarm Table Grid */}
          <div className="table-wrapper">
            <table className="alarm-table">
              <thead>
                <tr>
                  <th className="col-checkbox">
                    <div 
                      className={`custom-checkbox ${selectedAlarms.length > 0 && selectedAlarms.length === filteredAlarms.length ? 'checked' : ''}`}
                      onClick={() => handleToggleSelectAll()}
                    >
                      {selectedAlarms.length > 0 && selectedAlarms.length === filteredAlarms.length && <Check />}
                    </div>
                  </th>
                  <th>Timestamp</th>
                  <th>Asset ID</th>
                  <th>Event Description</th>
                  <th>Severity</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {activeFiltered.map(alarm => {
                  const isSelected = selectedAlarms.includes(alarm.id);
                  return (
                    <tr 
                      key={alarm.id} 
                      className={isSelected ? 'selected' : ''}
                      onClick={() => handleToggleSelectRow(alarm.id)}
                    >
                      <td className="col-checkbox" onClick={(e) => e.stopPropagation()}>
                        <div 
                          className={`custom-checkbox ${isSelected ? 'checked' : ''}`}
                          onClick={() => handleToggleSelectRow(alarm.id)}
                        >
                          {isSelected && <Check />}
                        </div>
                      </td>
                      <td className={`cell-timestamp ${getSeverityColorClass(alarm.severity)}`}>
                        {alarm.timestamp}
                      </td>
                      <td className="cell-asset">{alarm.assetId}</td>
                      <td className="cell-description">{alarm.description}</td>
                      <td>
                        <span className={`severity-pill ${alarm.severity}`}>
                          {alarm.severity}
                        </span>
                      </td>
                      <td>
                        <span className={`status-cell ${alarm.status.replace(/\s+/g, '-')}`}>
                          {alarm.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}

                {/* Historical Buffer Row separator */}
                {historicalFiltered.length > 0 && (
                  <tr className="historical-buffer-row">
                    <td colSpan="6">... Historical Buffer ...</td>
                  </tr>
                )}

                {historicalFiltered.map(alarm => {
                  const isSelected = selectedAlarms.includes(alarm.id);
                  return (
                    <tr 
                      key={alarm.id} 
                      className={isSelected ? 'selected' : ''}
                      onClick={() => handleToggleSelectRow(alarm.id)}
                    >
                      <td className="col-checkbox" onClick={(e) => e.stopPropagation()}>
                        <div 
                          className={`custom-checkbox ${isSelected ? 'checked' : ''}`}
                          onClick={() => handleToggleSelectRow(alarm.id)}
                        >
                          {isSelected && <Check />}
                        </div>
                      </td>
                      <td className={`cell-timestamp ${getSeverityColorClass(alarm.severity)}`} style={{ opacity: 0.6 }}>
                        {alarm.timestamp}
                      </td>
                      <td className="cell-asset" style={{ opacity: 0.6 }}>{alarm.assetId}</td>
                      <td className="cell-description" style={{ opacity: 0.6 }}>{alarm.description}</td>
                      <td>
                        <span className={`severity-pill ${alarm.severity}`} style={{ opacity: 0.6 }}>
                          {alarm.severity}
                        </span>
                      </td>
                      <td>
                        <span className={`status-cell ${alarm.status}`} style={{ opacity: 0.6 }}>
                          {alarm.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}

                {filteredAlarms.length === 0 && (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '32px 0', color: 'var(--text-light)' }}>
                      No active alerts matching the selected filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Footer Action Bar */}
          <div className="table-footer">
            <div className="footer-left">
              <button 
                className="btn-action-solid"
                disabled={selectedAlarms.length === 0}
                onClick={handleAcknowledgeSelected}
              >
                Acknowledge Selected
              </button>
              <button 
                className="btn-action-outline"
                disabled={selectedAlarms.length === 0}
                onClick={handleClearAlarm}
              >
                Clear Alarm
              </button>
              {selectedAlarms.length > 0 && (
                <span className="selected-count">
                  {selectedAlarms.length} selected
                </span>
              )}
            </div>
            
            <div className="footer-right">
              <button 
                className="btn-action-outline"
                onClick={() => alert("Loading Grid Substation Topology View...")}
                style={{ color: 'var(--primary)', borderColor: 'var(--primary)' }}
              >
                Investigate Topology
              </button>
            </div>
          </div>

        </main>

        {/* Right Sidebar */}
        <aside className="sidebar-right">
          
          {/* SOE Timeline */}
          <div className="widget timeline-widget">
            <div className="widget-title">
              <span>SOE Timeline</span>
              <span className="timeline-header-badge">Buffer: 5000 Events</span>
            </div>
            
            <div className="timeline-container">
              {timeline.map((event) => (
                <div key={event.id} className="timeline-item">
                  <div className={`timeline-dot ${event.severity}`} />
                  <div className="timeline-content">
                    <span className={`timeline-time ${event.severity}`}>
                      {event.timestamp}
                    </span>
                    <span className={`timeline-desc ${event.isHistorical ? 'historical' : ''}`}>
                      {event.description}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Shift Statistics */}
          <div className="widget">
            <div className="widget-title">Shift Statistics</div>
            <div className="stats-grid">
              
              <div className="stat-row-large">
                <span className="stat-name">Events Today</span>
                <span className="stat-big-val">56</span>
              </div>
              
              <div className="ratio-bar-container">
                <div className="ratio-bar">
                  <div className="ratio-fill critical" style={{ width: '6%' }}></div>
                  <div className="ratio-fill resolved" style={{ width: '91%' }}></div>
                  <div className="ratio-fill active" style={{ width: '3%' }}></div>
                </div>
                <div className="ratio-labels">
                  <div className="ratio-label-item critical">
                    <span className="ratio-label-text">Critical</span>
                    <span className="ratio-label-num">03</span>
                  </div>
                  <div className="ratio-label-item resolved">
                    <span className="ratio-label-text">Resolved</span>
                    <span className="ratio-label-num">51</span>
                  </div>
                </div>
              </div>

              <div className="avg-response-wrapper">
                <span className="avg-response-label">Avg Response</span>
                <span className="avg-response-val">38s</span>
              </div>

            </div>
          </div>

        </aside>

      </div>
    </div>
  );
}

export default App;
