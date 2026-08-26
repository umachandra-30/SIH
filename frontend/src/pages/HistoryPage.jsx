import React, { useEffect, useState } from 'react';
import { Search, Filter, RefreshCw, Eye } from 'lucide-react';
import { getDiagnosisHistory } from '../services/api';

export default function HistoryPage({ onViewDiagnosis }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterCancer, setFilterCancer] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filterCancer) params.cancer_type = filterCancer;
      if (searchTerm) params.search = searchTerm;
      const data = await getDiagnosisHistory(params);
      setHistory(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [filterCancer, searchTerm]);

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
      <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>Diagnostic History Log</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Comprehensive database of patient cancer evaluations</p>
        </div>

        <button className="btn-secondary" onClick={fetchHistory}>
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} /> Refresh
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-panel" style={{ padding: '1.25rem', marginBottom: '1.5rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 1 }}>
          <Search size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            placeholder="Search by patient name, ID, or prediction result..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              padding: '0.75rem 1rem 0.75rem 2.75rem',
              borderRadius: '8px',
              background: 'rgba(0,0,0,0.3)',
              border: '1px solid var(--border-color)',
              color: '#fff',
              fontSize: '0.9rem'
            }}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Filter size={18} color="var(--text-muted)" />
          <select
            value={filterCancer}
            onChange={(e) => setFilterCancer(e.target.value)}
            style={{
              padding: '0.75rem 1rem',
              borderRadius: '8px',
              background: 'rgba(0,0,0,0.3)',
              border: '1px solid var(--border-color)',
              color: '#fff',
              fontSize: '0.9rem',
              cursor: 'pointer'
            }}
          >
            <option value="">All Cancer Modules</option>
            <option value="lung">Lung CT</option>
            <option value="brain">Brain MRI</option>
            <option value="kidney">Kidney CT</option>
            <option value="breast">Breast Ultrasound</option>
            <option value="liver">Liver CT</option>
          </select>
        </div>
      </div>

      {/* History Table */}
      <div className="glass-panel" style={{ padding: '1.5rem' }}>
        {history.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
            No records matched your search filter.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                  <th style={{ padding: '0.75rem 1rem' }}>DATE / TIME</th>
                  <th style={{ padding: '0.75rem 1rem' }}>PATIENT NAME</th>
                  <th style={{ padding: '0.75rem 1rem' }}>AGE / GENDER</th>
                  <th style={{ padding: '0.75rem 1rem' }}>CANCER MODULE</th>
                  <th style={{ padding: '0.75rem 1rem' }}>PREDICTION RESULT</th>
                  <th style={{ padding: '0.75rem 1rem' }}>CONFIDENCE</th>
                  <th style={{ padding: '0.75rem 1rem' }}>AI MODEL</th>
                  <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>ACTION</th>
                </tr>
              </thead>
              <tbody>
                {history.map((row) => (
                  <tr key={row.diagnosis_id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>
                      {new Date(row.created_at).toLocaleString()}
                    </td>
                    <td style={{ padding: '1rem', fontWeight: 700 }}>
                      {row.patient_name}
                    </td>
                    <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>
                      {row.patient_age} yrs, {row.patient_gender}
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
                        className="btn-primary"
                        onClick={() => onViewDiagnosis(row)}
                        style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem' }}
                      >
                        <Eye size={14} /> Details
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
