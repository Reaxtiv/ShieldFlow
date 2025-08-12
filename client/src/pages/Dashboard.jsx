import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

// Premium StatCard component (unchanged)
const StatCard = ({ icon, value, label, change, changePositive = true, gradient }) => {
  return (
    <div className="stat-card" style={{ 
      background: gradient || 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', 
      borderRadius: 16, 
      padding: 28, 
      color: 'white',
      position: 'relative',
      overflow: 'hidden',
      boxShadow: '0 10px 30px rgba(0, 0, 0, 0.1)',
      transition: 'all 0.3s ease',
      cursor: 'pointer'
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.transform = 'translateY(-5px)';
      e.currentTarget.style.boxShadow = '0 20px 40px rgba(0, 0, 0, 0.15)';
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.transform = 'translateY(0)';
      e.currentTarget.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.1)';
    }}>
      <div style={{
        position: 'absolute',
        top: -50,
        right: -50,
        width: 100,
        height: 100,
        background: 'rgba(255, 255, 255, 0.1)',
        borderRadius: '50%'
      }}></div>
      
      <div className="stat-icon" style={{ fontSize: 32, marginBottom: 16, position: 'relative', zIndex: 2 }}>
        {icon}
      </div>
      
      <div className="stat-value" style={{ fontSize: 42, fontWeight: 800, marginBottom: 8, position: 'relative', zIndex: 2 }}>
        {value}
      </div>
      <div className="stat-label" style={{ fontSize: 14, fontWeight: 500, opacity: 0.9, position: 'relative', zIndex: 2 }}>
        {label}
      </div>
      {change && (
        <div className="stat-change" style={{ fontSize: 12, fontWeight: 600, marginTop: 12, opacity: 0.8, position: 'relative', zIndex: 2 }}>
          {change}
        </div>
      )}
    </div>
  );
};

function Dashboard() {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [testMethod, setTestMethod] = useState('api'); // 'api', 'url', 'lighthouse'
  const navigate = useNavigate();

  useEffect(() => {
    // Remove any redirect to login to allow public access
    fetchApps();
  }, []);

  const fetchApps = async () => {
    try {
      setError(null);
      const response = await api.get('/api/apps');
      setApps(response.data);
    } catch (error) {
      console.error('Error fetching apps:', error);
      setError('Could not load applications. Please check your backend connection.');
      setApps([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateApp = async (e) => {
    e.preventDefault();
    setCreating(true);
    const formData = new FormData(e.target);
    
    const appData = {
      name: formData.get('name'),
      test_method: testMethod,
      bubble_app_url: formData.get('bubble_app_url'),
      bubble_api_token: testMethod === 'api' ? formData.get('bubble_api_token') : null
    };

    try {
      await api.post('/api/apps', appData);
      await fetchApps();
      setShowModal(false);
      e.target.reset();
      alert('✅ App created successfully!');
    } catch (error) {
      console.error('Error creating app:', error);
      alert('❌ Error creating application.');
    } finally {
      setCreating(false);
    }
  };

  if (loading) return (
    <div className="loading" style={{ 
      display: 'flex', 
      flexDirection: 'column',
      justifyContent: 'center', 
      alignItems: 'center', 
      height: '100vh',
      width: '100vw',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      color: 'white',
      fontSize: 18,
      fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      margin: 0,
      padding: 0
    }}>
      <div style={{
        width: 40,
        height: 40,
        border: '4px solid rgba(255, 255, 255, 0.3)',
        borderTop: '4px solid white',
        borderRadius: '50%',
        animation: 'spin 1s linear infinite',
        marginBottom: 20
      }}></div>
      Loading ShieldFlow...
      <style>
        {`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}
      </style>
    </div>
  );

  // Style constants
  const dashboardStyle = { 
    display: 'flex', 
    height: '100vh',
    width: '100vw',
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif", 
    backgroundColor: '#f8fafc', 
    color: '#1a202c',
    margin: 0,
    padding: 0,
    overflow: 'hidden',
    position: 'fixed',
    top: 0,
    left: 0
  };

  const sidebarStyle = { 
    width: 280, 
    background: 'linear-gradient(180deg, #2d3748 0%, #1a202c 100%)', 
    padding: 0,
    overflowY: 'auto',
    boxShadow: '4px 0 20px rgba(0, 0, 0, 0.1)',
    position: 'relative'
  };

  const navItemStyle = (active) => ({
    display: 'flex',
    alignItems: 'center',
    padding: '16px 24px',
    margin: '4px 0',
    color: active ? 'white' : 'rgba(255, 255, 255, 0.7)',
    textDecoration: 'none',
    background: active ? 'linear-gradient(135deg, rgba(102, 126, 234, 0.3) 0%, rgba(118, 75, 162, 0.3) 100%)' : 'transparent',
    borderRadius: 12,
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    fontSize: '16px',
    fontWeight: active ? '700' : '500',
    position: 'relative',
    overflow: 'hidden'
  });

  const mainContentStyle = { 
    flex: 1, 
    padding: 0,
    overflowY: 'auto',
    height: '100vh',
    background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)'
  };

  const headerStyle = { 
    background: 'white',
    padding: '32px 48px',
    display: 'flex', 
    justifyContent: 'space-between', 
    alignItems: 'center',
    borderBottom: '1px solid #e2e8f0',
    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.05)'
  };

  const addAppBtnStyle = {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    border: 'none',
    padding: '16px 24px',
    borderRadius: 12,
    fontWeight: 700,
    fontSize: '16px',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: '0 8px 20px rgba(102, 126, 234, 0.3)',
    display: 'flex',
    alignItems: 'center'
  };

  const appCardStyle = {
    border: '1px solid #e2e8f0',
    borderRadius: 16,
    padding: 28,
    background: 'white',
    transition: 'all 0.3s ease',
    cursor: 'pointer',
    position: 'relative',
    overflow: 'hidden'
  };

  const modalOverlayStyle = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    backdropFilter: 'blur(8px)'
  };

  const modalContentStyle = {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 48,
    width: '90%',
    maxWidth: 600,
    maxHeight: '90vh',
    overflowY: 'auto',
    boxShadow: '0 25px 50px rgba(0, 0, 0, 0.25)',
    position: 'relative'
  };

  const methodButtonStyle = {
    flex: 1,
    padding: '12px 16px',
    borderRadius: 12,
    border: 'none',
    cursor: 'pointer',
    fontWeight: 600,
    fontSize: 14,
    transition: 'all 0.2s',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  };

  const inputStyle = {
    width: '100%', 
    padding: '16px 20px', 
    border: '2px solid #e2e8f0', 
    borderRadius: 12, 
    fontSize: 16,
    outline: 'none',
    transition: 'all 0.2s',
    fontFamily: 'inherit',
    backgroundColor: '#f8fafc'
  };

  const labelStyle = { 
    display: 'block', 
    fontWeight: 700, 
    color: '#1a202c', 
    marginBottom: 12, 
    fontSize: 16 
  };

  return (
    <div className="dashboard" style={dashboardStyle}>
      {/* Sidebar */}
      <nav className="sidebar" style={sidebarStyle}>
        <div style={{
          position: 'absolute',
          top: 0,
          right: 0,
          width: '100%',
          height: 200,
          background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%)',
          pointerEvents: 'none'
        }}></div>
        
        <div className="logo" style={{ 
          padding: '40px 32px', 
          display: 'flex', 
          alignItems: 'center',
          position: 'relative',
          zIndex: 2
        }}>
          <div style={{
            width: 48,
            height: 48,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            borderRadius: 12,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: 16,
            boxShadow: '0 8px 20px rgba(102, 126, 234, 0.3)'
          }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2L3 7V12C3 16.55 6.84 20.74 11.25 21.97C11.66 21.99 12.34 21.99 12.75 21.97C17.16 20.74 21 16.55 21 12V7L12 2Z" fill="white"/>
              <path d="M9 12L11 14L15 10" stroke="#667eea" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div>
            <div style={{ fontSize: 24, fontWeight: 800, color: 'white', letterSpacing: '-0.5px' }}>
              ShieldFlow
            </div>
            <div style={{ fontSize: 12, color: 'rgba(255, 255, 255, 0.6)', fontWeight: 500, marginTop: 2 }}>
              Premium Monitoring
            </div>
          </div>
        </div>

        <div style={{ padding: '0 16px' }}>
          {[
            { icon: '📊', label: 'Dashboard', active: true },
            { icon: '🛡️', label: 'My Apps', active: false },
            { icon: '🔄', label: 'Tests', active: false },
            { icon: '📈', label: 'Analytics', active: false },
            { icon: '🚨', label: 'Alerts', active: false },
            { icon: '⚙️', label: 'Settings', active: false }
          ].map((item, index) => (
            <a key={index} href="#" style={navItemStyle(item.active)}>
              <div style={{ width: 24, height: 24, marginRight: 16, fontSize: '18px' }}>{item.icon}</div>
              {item.label}
            </a>
          ))}
        </div>

        <div style={{
          position: 'absolute',
          bottom: 32,
          left: 16,
          right: 16,
          padding: 16,
          background: 'rgba(255, 255, 255, 0.1)',
          borderRadius: 12,
          backdropFilter: 'blur(10px)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{
              width: 40,
              height: 40,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontWeight: 600,
              marginRight: 12
            }}>
              U
            </div>
            <div>
              <div style={{ color: 'white', fontSize: 14, fontWeight: 600 }}>User</div>
              <div style={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: 12 }}>Premium Plan</div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="main-content" style={mainContentStyle}>
        <div className="header" style={headerStyle}>
          <div>
            <h1 style={{ fontSize: 32, fontWeight: 800, color: '#1a202c', margin: 0, marginBottom: 4 }}>
              Dashboard
            </h1>
            <p style={{ color: '#64748b', margin: 0, fontSize: 16 }}>
              Monitor and protect your applications in real-time
            </p>
          </div>
          <button className="add-app-btn" onClick={() => setShowModal(true)} style={addAppBtnStyle}>
            <span style={{ marginRight: 8, fontSize: 18 }}>+</span>
            Add App
          </button>
        </div>

        <div style={{ padding: '48px' }}>
          {error && (
            <div style={{ 
              background: 'linear-gradient(135deg, #fed7d7 0%, #feb2b2 100%)', 
              border: '1px solid #fc8181', 
              color: '#c53030', 
              padding: 20, 
              borderRadius: 12, 
              marginBottom: 32,
              boxShadow: '0 4px 15px rgba(197, 48, 48, 0.1)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <span style={{ marginRight: 12, fontSize: 20 }}>⚠️</span>
                {error}
              </div>
            </div>
          )}

          <div className="stats-grid" style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', 
            gap: 32, 
            marginBottom: 48 
          }}>
            <StatCard 
              icon="✅" 
              value={apps.length.toString()} 
              label="Monitored Apps" 
              gradient="linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
            />
            <StatCard 
              icon="🚀" 
              value="0" 
              label="Tests Executed" 
              gradient="linear-gradient(135deg, #f093fb 0%, #f5576c 100%)"
            />
            <StatCard 
              icon="🎯" 
              value="--" 
              label="Average Uptime" 
              gradient="linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)"
            />
            <StatCard 
              icon="⚡" 
              value="0" 
              label="Active Issues" 
              gradient="linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)"
            />
          </div>

          <div className="apps-section" style={{ 
            background: 'white', 
            borderRadius: 20, 
            boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1)',
            overflow: 'hidden'
          }}>
            <div className="section-header" style={{ 
              padding: '40px 40px 0', 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center' 
            }}>
              <div>
                <h2 style={{ fontSize: 28, fontWeight: 700, color: '#1a202c', margin: 0, marginBottom: 8 }}>
                  Your Applications
                </h2>
                <p style={{ color: '#64748b', margin: 0, fontSize: 16 }}>
                  Manage and monitor all your connected apps
                </p>
              </div>
              <div style={{
                padding: '8px 16px',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                borderRadius: 20,
                fontSize: 14,
                fontWeight: 600
              }}>
                Last updated: 2 min ago
              </div>
            </div>

            <div className="apps-content" style={{ padding: '40px' }}>
              {apps.length === 0 ? (
                <div className="empty-state" style={{ textAlign: 'center', padding: '80px 40px' }}>
                  <div style={{
                    width: 120,
                    height: 120,
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 32px',
                    fontSize: 48,
                    color: 'white'
                  }}>
                    🛡️
                  </div>
                  <h3 style={{ fontSize: 28, fontWeight: 700, color: '#1a202c', marginBottom: 16, margin: 0 }}>
                    Ready to get started?
                  </h3>
                  <p style={{ color: '#64748b', fontSize: 18, marginBottom: 32, maxWidth: 400, margin: '0 auto 32px' }}>
                    Connect your first application and start monitoring
                  </p>
                  <div style={{ display: 'flex', gap: 16, justifyContent: 'center' }}>
                    <button 
                      onClick={() => {
                        setTestMethod('api');
                        setShowModal(true);
                      }}
                      style={{
                        ...addAppBtnStyle,
                        fontSize: 16,
                        padding: '16px 32px'
                      }}
                    >
                      <span style={{ marginRight: 8 }}>🔌</span> API Connection
                    </button>
                    <button 
                      onClick={() => {
                        setTestMethod('url');
                        setShowModal(true);
                      }}
                      style={{
                        background: 'white',
                        color: '#64748b',
                        border: '2px solid #e2e8f0',
                        borderRadius: 12,
                        padding: '16px 32px',
                        fontSize: 16,
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        transition: 'all 0.3s ease'
                      }}
                    >
                      <span style={{ marginRight: 8 }}>🌐</span> URL Testing
                    </button>
                  </div>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))', gap: 32 }}>
                  {apps.map(app => (
                    <div key={app.id} className="app-card" style={appCardStyle}>
                      <div className="app-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
                        <div className="app-info">
                          <h3 style={{ fontSize: 20, fontWeight: 700, color: '#1a202c', marginBottom: 8, margin: 0 }}>
                            {app.name}
                          </h3>
                          <div style={{ color: '#64748b', fontSize: 14 }}>
                            {app.bubble_app_url}
                          </div>
                        </div>
                        <span style={{
                          padding: '6px 16px',
                          borderRadius: 20,
                          fontSize: 12,
                          fontWeight: 600,
                          backgroundColor: app.status === 'healthy' ? '#dcfce7' : app.status === 'warning' ? '#fef3c7' : '#fecaca',
                          color: app.status === 'healthy' ? '#166534' : app.status === 'warning' ? '#92400e' : '#991b1b'
                        }}>
                          {app.status === 'healthy' ? 'Healthy' : app.status === 'warning' ? 'Warning' : 'Error'}
                        </span>
                      </div>

                      <div className="app-metrics" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20, marginBottom: 20 }}>
                        <div className="metric" style={{ textAlign: 'center' }}>
                          <div style={{ fontSize: 24, fontWeight: 800, color: '#1a202c', marginBottom: 4 }}>
                            {app.uptime || '--'}
                          </div>
                          <div style={{ fontSize: 12, color: '#64748b', fontWeight: 600 }}>
                            Uptime
                          </div>
                        </div>
                        <div className="metric" style={{ textAlign: 'center' }}>
                          <div style={{ fontSize: 24, fontWeight: 800, color: '#1a202c', marginBottom: 4 }}>
                            {app.loadTime || '--'}
                          </div>
                          <div style={{ fontSize: 12, color: '#64748b', fontWeight: 600 }}>
                            Load Time
                          </div>
                        </div>
                        <div className="metric" style={{ textAlign: 'center' }}>
                          <div style={{ fontSize: 24, fontWeight: 800, color: '#1a202c', marginBottom: 4 }}>
                            {app.testsCount || '0'}
                          </div>
                          <div style={{ fontSize: 12, color: '#64748b', fontWeight: 600 }}>
                            Tests
                          </div>
                        </div>
                      </div>

                      {app.tests && app.tests.length > 0 && (
                        <div className="app-tests" style={{ borderTop: '1px solid #e2e8f0', paddingTop: 20 }}>
                          {app.tests.map((test, index) => (
                            <div key={index} className="test-item" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0' }}>
                              <span style={{ fontSize: 14, color: '#475569', fontWeight: 500 }}>
                                {test.name}
                              </span>
                              <div style={{
                                width: 10,
                                height: 10,
                                borderRadius: '50%',
                                backgroundColor: test.status === 'pass' ? '#22c55e' : test.status === 'fail' ? '#ef4444' : '#f59e0b'
                              }}></div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Modal */}
      {showModal && (
        <div style={modalOverlayStyle} onClick={(e) => e.target === e.currentTarget && setShowModal(false)}>
          <div style={modalContentStyle}>
            <button
              onClick={() => setShowModal(false)}
              style={{
                position: 'absolute',
                top: 20,
                right: 20,
                background: 'none',
                border: 'none',
                fontSize: 24,
                color: '#64748b',
                cursor: 'pointer',
                width: 40,
                height: 40,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              ×
            </button>

            <h2 style={{ fontSize: 32, fontWeight: 800, color: '#1a202c', marginBottom: 12, margin: 0 }}>
              Add New App
            </h2>
            <p style={{ color: '#64748b', marginBottom: 40, fontSize: 18, margin: '0 0 40px 0' }}>
              {testMethod === 'api' ? 'Connect your Bubble app via API for full monitoring' : 
               testMethod === 'url' ? 'Test your public Bubble app via URL' : 
               'Analyze your app with Lighthouse'}
            </p>

            <form onSubmit={handleCreateApp}>
              <div style={{ marginBottom: 32 }}>
                <label style={labelStyle}>App Name</label>
                <input 
                  type="text" 
                  name="name"
                  placeholder="My Awesome Store"
                  required
                  style={inputStyle}
                />
              </div>

              <div style={{ marginBottom: 32 }}>
                <label style={labelStyle}>Testing Method</label>
                <div style={{ display: 'flex', gap: 16, marginBottom: 20 }}>
                  <button
                    type="button"
                    style={{
                      ...methodButtonStyle,
                      background: testMethod === 'api' ? '#667eea' : '#f1f5f9',
                      color: testMethod === 'api' ? 'white' : '#64748b'
                    }}
                    onClick={() => setTestMethod('api')}
                  >
                    <span style={{ marginRight: 8 }}>🔌</span> API
                  </button>
                  <button
                    type="button"
                    style={{
                      ...methodButtonStyle,
                      background: testMethod === 'url' ? '#667eea' : '#f1f5f9',
                      color: testMethod === 'url' ? 'white' : '#64748b'
                    }}
                    onClick={() => setTestMethod('url')}
                  >
                    <span style={{ marginRight: 8 }}>🌐</span> URL
                  </button>
                  <button
                    type="button"
                    style={{
                      ...methodButtonStyle,
                      background: testMethod === 'lighthouse' ? '#667eea' : '#f1f5f9',
                      color: testMethod === 'lighthouse' ? 'white' : '#64748b'
                    }}
                    onClick={() => setTestMethod('lighthouse')}
                  >
                    <span style={{ marginRight: 8 }}>💡</span> Lighthouse
                  </button>
                </div>
              </div>

              <div style={{ marginBottom: 32 }}>
                <label style={labelStyle}>
                  {testMethod === 'api' ? 'Bubble App URL' : 'Application URL'}
                </label>
                <input 
                  type="url" 
                  name="bubble_app_url"
                  placeholder={testMethod === 'api' ? "https://myapp.bubbleapps.io" : "https://your-app.bubbleapps.io"}
                  required
                  style={inputStyle}
                />
              </div>

              {testMethod === 'api' && (
                <div style={{ marginBottom: 40 }}>
                  <label style={labelStyle}>Bubble API Token</label>
                  <input 
                    type="password" 
                    name="bubble_api_token"
                    placeholder="Paste your API key here..."
                    required
                    style={inputStyle}
                  />
                  <p style={{ fontSize: 12, color: '#64748b', marginTop: 8 }}>
                    Required for API connection (Starter plan or higher)
                  </p>
                </div>
              )}

              {testMethod === 'url' && (
                <div style={{ background: '#f8fafc', padding: 16, borderRadius: 12, marginBottom: 32 }}>
                  <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
                    <span style={{ marginRight: 8 }}>ℹ️</span>
                    <strong style={{ fontSize: 14 }}>URL Testing Info</strong>
                  </div>
                  <p style={{ fontSize: 13, color: '#64748b', margin: 0 }}>
                    We'll test your public Bubble app using Playwright. Make sure your app is accessible without login.
                  </p>
                </div>
              )}

              {testMethod === 'lighthouse' && (
                <div style={{ background: '#f8fafc', padding: 16, borderRadius: 12, marginBottom: 32 }}>
                  <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
                    <span style={{ marginRight: 8 }}>ℹ️</span>
                    <strong style={{ fontSize: 14 }}>Lighthouse Testing</strong>
                  </div>
                  <p style={{ fontSize: 13, color: '#64748b', margin: 0 }}>
                    We'll analyze your app's performance, accessibility, SEO and more. Works with any public URL.
                  </p>
                </div>
              )}

              <div style={{ display: 'flex', gap: 16, justifyContent: 'flex-end' }}>
                <button 
                  type="button" 
                  onClick={() => setShowModal(false)}
                  disabled={creating}
                  style={{ 
                    padding: '16px 32px', 
                    border: '2px solid #e2e8f0', 
                    background: 'white', 
                    color: '#64748b', 
                    borderRadius: 12, 
                    cursor: 'pointer', 
                    fontWeight: 600,
                    fontSize: 16,
                    transition: 'all 0.2s'
                  }}
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={creating}
                  style={{ 
                    padding: '16px 32px', 
                    background: creating ? '#94a3b8' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', 
                    color: 'white', 
                    border: 'none', 
                    borderRadius: 12, 
                    cursor: creating ? 'not-allowed' : 'pointer', 
                    fontWeight: 700,
                    fontSize: 16,
                    boxShadow: '0 10px 20px rgba(102, 126, 234, 0.3)',
                    transition: 'all 0.2s'
                  }}
                >
                  {creating ? 'Connecting...' : 'Connect App'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;