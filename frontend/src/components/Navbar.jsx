import React, { useEffect, useState } from 'react';
import { Activity, ShieldCheck, Cpu, Database, RefreshCw } from 'lucide-react';
import { getHealthStatus } from '../services/api';

export default function Navbar({ activePage, setActivePage }) {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchHealth = async () => {
    setLoading(true);
    try {
      const data = await getHealthStatus();
      setHealth(data);
    } catch (err) {
      console.error('Health check failed', err);
      setHealth({ status: 'offline', models: {} });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHealth();
    const interval = setInterval(fetchHealth, 30000);
    return () => clearInterval(interval);
  }, []);

  const activeModelsCount = health?.models
    ? Object.values(health.models).filter(Boolean).length
    : 0;

  return (
    <header style={{
      height: '70px',
      borderBottom: '1px solid var(--border-color)',
      background: 'rgba(11, 15, 25, 0.85)',
      backdropFilter: 'blur(16px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 2rem',
      position: 'sticky',
      top: 0,
      zIndex: 50
    }}>
      {/* Brand */}
      <div 
        onClick={() => setActivePage('landing')}
        style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}
      >
        <div style={{
          width: '40px',
          height: '40px',
          borderRadius: '12px',
          background: 'linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 0 15px rgba(6, 182, 212, 0.4)'
        }}>
          <Activity size={24} color="#ffffff" />
        </div>
        <div>
          <h1 style={{ fontSize: '1.25rem', fontWeight: 800, letterSpacing: '-0.02em', margin: 0 }}>
            Quantum<span className="text-gradient">Scan</span> AI
          </h1>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0 }}>
            Unified Clinical AI Platform
          </p>
        </div>
      </div>

      {/* Navigation Quick Links */}
      <nav style={{ display: 'flex', gap: '1rem' }}>
        {[
          { id: 'landing', label: 'Home' },
          { id: 'dashboard', label: 'Dashboard' },
          { id: 'new-diagnosis', label: 'New Scan' },
          { id: 'history', label: 'History Log' },
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => setActivePage(item.id)}
            style={{
              background: activePage === item.id ? 'rgba(56, 189, 248, 0.12)' : 'transparent',
              color: activePage === item.id ? '#38bdf8' : 'var(--text-secondary)',
              border: activePage === item.id ? '1px solid rgba(56, 189, 248, 0.3)' : '1px solid transparent',
              padding: '0.5rem 1rem',
              borderRadius: '8px',
              fontWeight: 600,
              fontSize: '0.875rem',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {/* System Health Badge */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          padding: '0.4rem 0.85rem',
          borderRadius: '20px',
          background: health?.status === 'healthy' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
          border: `1px solid ${health?.status === 'healthy' ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
          fontSize: '0.8rem',
          fontWeight: 600,
          color: health?.status === 'healthy' ? '#34d399' : '#f87171'
        }}>
          <span style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            backgroundColor: health?.status === 'healthy' ? '#10b981' : '#ef4444',
            boxShadow: health?.status === 'healthy' ? '0 0 8px #10b981' : '0 0 8px #ef4444'
          }} />
          <Cpu size={14} />
          {activeModelsCount}/4 AI Models Ready
        </div>

        <button 
          onClick={fetchHealth}
          title="Refresh model status"
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--text-muted)',
            cursor: 'pointer',
            padding: '0.25rem'
          }}
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
        </button>
      </div>
    </header>
  );
}
