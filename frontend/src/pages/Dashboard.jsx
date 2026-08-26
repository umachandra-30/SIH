import React, { useEffect, useState } from 'react';
import { Activity, Brain, Heart, Stethoscope, Users, FileText, ArrowUpRight, Clock, Search } from 'lucide-react';
import { getDiagnosisHistory, getPatients } from '../services/api';

export default function Dashboard({ onSelectModule, onViewDiagnosis }) {
  const [history, setHistory] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [histData, patData] = await Promise.all([
          getDiagnosisHistory(),
          getPatients()
        ]);
        setHistory(histData || []);
        setPatients(patData || []);
      } catch (err) {
        console.error('Failed to load dashboard data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const totalDiagnoses = history.length;
  const totalPatients = patients.length;

  const countByCancer = {
    lung: history.filter(h => h.cancer_type === 'lung').length,
    brain: history.filter(h => h.cancer_type === 'brain').length,
    kidney: history.filter(h => h.cancer_type === 'kidney').length,
    breast: history.filter(h => h.cancer_type === 'breast').length,
    liver: history.filter(h => h.cancer_type === 'liver').length,
  };

  const getModuleColor = (type) => {
    switch (type) {
      case 'lung': return '#06b6d4';
      case 'brain': return '#8b5cf6';
      case 'kidney': return '#10b981';
      case 'breast': return '#ec4899';
      case 'liver': return '#f59e0b';
      default: return '#3b82f6';
    }
  };

  return (
    <div style={{ padding: '2rem 1rem', maxWidth: '1280px', margin: '0 auto' }}>
      {/* Page Title */}
      <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>Clinical Analytics Dashboard</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Real-time summary of AI cancer evaluations</p>
        </div>
        <button 
          className="btn-primary" 
          onClick={() => onSelectModule('lung')}
        >
          + New Diagnosis Scan
        </button>
      </div>

      {/* Stat Cards Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem', marginBottom: '2.5rem' }}>
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 600 }}>TOTAL EVALUATIONS</span>
            <FileText size={20} color="#06b6d4" />
          </div>
          <div style={{ fontSize: '2.25rem', fontWeight: 800 }}>{totalDiagnoses}</div>
          <div style={{ fontSize: '0.75rem', color: '#34d399', marginTop: '0.25rem' }}>
            All 5 AI models active
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 600 }}>REGISTERED PATIENTS</span>
            <Users size={20} color="#8b5cf6" />
          </div>
          <div style={{ fontSize: '2.25rem', fontWeight: 800 }}>{totalPatients}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
            Unique patient records
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 600 }}>LUNG CT EVALS</span>
            <Activity size={20} color="#06b6d4" />
          </div>
          <div style={{ fontSize: '2.25rem', fontWeight: 800 }}>{countByCancer.lung}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
            Deep CNN Engine
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 600 }}>LIVER CT EVALS</span>
            <Activity size={20} color="#f59e0b" />
          </div>
          <div style={{ fontSize: '2.25rem', fontWeight: 800 }}>{countByCancer.liver}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
            U-Net Volumetric Engine
          </div>
        </div>
      </div>

      {/* Quick Launch Cards */}
      <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem' }}>Launch Cancer Diagnostic Module</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '2.5rem' }}>
        {[
          { id: 'lung', name: 'Lung CT Scan', icon: Activity, color: '#06b6d4', desc: 'Pulmonary nodule detection' },
          { id: 'brain', name: 'Brain MRI Scan', icon: Brain, color: '#8b5cf6', desc: 'Multi-class tumor classification' },
          { id: 'kidney', name: 'Kidney CT Scan', icon: Heart, color: '#10b981', desc: '3D U-Net ROI segmentation' },
          { id: 'breast', name: 'Breast Ultrasound', icon: Stethoscope, color: '#ec4899', desc: 'Ultrasound lesion profiling' },
          { id: 'liver', name: 'Liver CT Scan', icon: Activity, color: '#f59e0b', desc: 'U-Net hepatic lesion profiling' }
        ].map((mod) => {
          const IconC = mod.icon;
          return (
            <div 
              key={mod.id}
              onClick={() => onSelectModule(mod.id)}
              className="glass-panel"
              style={{
                padding: '1.25rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                borderLeft: `4px solid ${mod.color}`
              }}
            >
              <div style={{
                width: '42px',
                height: '42px',
                borderRadius: '10px',
                backgroundColor: `${mod.color}15`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <IconC size={22} color={mod.color} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{mod.name}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{mod.desc}</div>
              </div>
              <ArrowUpRight size={18} color="var(--text-muted)" />
            </div>
          );
        })}
      </div>

      {/* Recent Activity Table */}
      <div className="glass-panel" style={{ padding: '1.5rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem' }}>Recent Diagnostic Analysis Log</h2>
        {history.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
            No diagnostic scans registered yet. Select a module above to perform the first AI scan analysis!
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                  <th style={{ padding: '0.75rem 1rem' }}>DATE / TIME</th>
                  <th style={{ padding: '0.75rem 1rem' }}>PATIENT</th>
                  <th style={{ padding: '0.75rem 1rem' }}>MODULE</th>
                  <th style={{ padding: '0.75rem 1rem' }}>PREDICTION</th>
                  <th style={{ padding: '0.75rem 1rem' }}>CONFIDENCE</th>
                  <th style={{ padding: '0.75rem 1rem' }}>AI MODEL</th>
                  <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>ACTION</th>
                </tr>
              </thead>
              <tbody>
                {history.slice(0, 10).map((row) => (
                  <tr 
                    key={row.diagnosis_id}
                    style={{ borderBottom: '1px solid var(--border-color)', transition: 'background 0.2s' }}
                  >
                    <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>
                      {new Date(row.created_at).toLocaleString()}
                    </td>
                    <td style={{ padding: '1rem', fontWeight: 600 }}>
                      {row.patient_name} <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>({row.patient_age}y, {row.patient_gender})</span>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <span style={{
                        padding: '0.25rem 0.6rem',
                        borderRadius: '6px',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        backgroundColor: `${getModuleColor(row.cancer_type)}15`,
                        color: getModuleColor(row.cancer_type),
                        textTransform: 'uppercase'
                      }}>
                        {row.cancer_type}
                      </span>
                    </td>
                    <td style={{ padding: '1rem', fontWeight: 700, textTransform: 'uppercase' }}>
                      {row.prediction}
                    </td>
                    <td style={{ padding: '1rem' }}>
                      {row.confidence != null ? `${(row.confidence * 100).toFixed(1)}%` : 'N/A'}
                    </td>
                    <td style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                      {row.model_used}
                    </td>
                    <td style={{ padding: '1rem', textAlign: 'right' }}>
                      <button
                        className="btn-secondary"
                        onClick={() => onViewDiagnosis(row)}
                        style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem' }}
                      >
                        View Report
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
