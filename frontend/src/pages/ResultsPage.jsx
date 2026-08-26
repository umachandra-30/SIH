import React from 'react';
import { CheckCircle, AlertTriangle, Download, ArrowLeft, Cpu, User, Layers } from 'lucide-react';

export default function ResultsPage({ diagnosis, onNewAnalysis, onBackToHistory }) {
  if (!diagnosis) return null;

  const isMalignant = ['malignant', 'glioma', 'meningioma', 'pituitary', 'cancer detected'].includes(diagnosis.prediction.toLowerCase());
  const statusColor = isMalignant ? '#ef4444' : '#10b981';

  const downloadJSONReport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(diagnosis, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `Diagnosis_Report_${diagnosis.diagnosis_id}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div style={{ padding: '2rem 1rem', maxWidth: '1000px', margin: '0 auto' }}>
      {/* Back Button Header */}
      <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button className="btn-secondary" onClick={onBackToHistory}>
          <ArrowLeft size={16} /> Back to History Log
        </button>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn-secondary" onClick={downloadJSONReport}>
            <Download size={16} /> Export JSON Report
          </button>
          <button className="btn-primary" onClick={onNewAnalysis}>
            + New Analysis
          </button>
        </div>
      </div>

      {/* Main Result Banner */}
      <div className="glass-panel-glow" style={{ padding: '2.5rem', marginBottom: '2rem', borderColor: `${statusColor}50` }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '2rem' }}>
          <div>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.4rem 0.85rem',
              borderRadius: '20px',
              backgroundColor: `${statusColor}20`,
              color: statusColor,
              fontSize: '0.85rem',
              fontWeight: 700,
              marginBottom: '1rem',
              textTransform: 'uppercase'
            }}>
              {isMalignant ? <AlertTriangle size={16} /> : <CheckCircle size={16} />}
              {diagnosis.cancer_type} Cancer Evaluation Result
            </div>

            <h1 style={{ fontSize: '2.75rem', fontWeight: 800, textTransform: 'uppercase', marginBottom: '0.5rem' }}>
              {diagnosis.prediction}
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
              Evaluation executed via <strong style={{ color: '#fff' }}>{diagnosis.model_used}</strong>
            </p>
          </div>

          {/* Confidence Indicator Gauge */}
          {diagnosis.confidence != null && (
            <div style={{
              background: 'rgba(0,0,0,0.4)',
              padding: '1.25rem 2rem',
              borderRadius: '16px',
              textAlign: 'center',
              border: '1px solid var(--border-color)',
              minWidth: '180px'
            }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700, marginBottom: '0.25rem' }}>
                MODEL CONFIDENCE
              </div>
              <div style={{ fontSize: '2.5rem', fontWeight: 800, color: statusColor }}>
                {(diagnosis.confidence * 100).toFixed(1)}%
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                Softmax / Probability
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Grid: Patient Info & Detailed Class Probabilities */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
        {/* Patient Details */}
        <div className="glass-panel" style={{ padding: '1.75rem' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <User size={18} color="#38bdf8" /> Patient Information
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', fontSize: '0.9rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Patient Name:</span>
              <span style={{ fontWeight: 700 }}>{diagnosis.patient_name}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Age & Gender:</span>
              <span style={{ fontWeight: 600 }}>{diagnosis.patient_age} yrs, {diagnosis.patient_gender}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Record ID:</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>{diagnosis.diagnosis_id}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Scan Date:</span>
              <span>{new Date(diagnosis.created_at).toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Model Probabilities / Technical Breakdown */}
        <div className="glass-panel" style={{ padding: '1.75rem' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Cpu size={18} color="#8b5cf6" /> Model Output Probabilities
          </h3>

          {diagnosis.details?.class_probabilities ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {Object.entries(diagnosis.details.class_probabilities).map(([cls, prob]) => {
                const probPercent = (prob * 100).toFixed(1);
                return (
                  <div key={cls}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.25rem' }}>
                      <span style={{ textTransform: 'capitalize', fontWeight: 600 }}>{cls}</span>
                      <span style={{ fontWeight: 700 }}>{probPercent}%</span>
                    </div>
                    <div style={{ width: '100%', height: '8px', borderRadius: '4px', backgroundColor: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
                      <div style={{
                        width: `${probPercent}%`,
                        height: '100%',
                        backgroundColor: cls.toLowerCase() === diagnosis.prediction.toLowerCase() ? statusColor : '#38bdf8',
                        borderRadius: '4px',
                        transition: 'width 0.5s ease'
                      }} />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              <div>Model: {diagnosis.model_used}</div>
              <div style={{ marginTop: '0.5rem' }}>Status: Evaluation verified without secondary probability array.</div>
            </div>
          )}
        </div>
      </div>

      {/* 3D Segmentation or Scan Visualization Overlay */}
      {diagnosis.visualization_url && (
        <div className="glass-panel" style={{ padding: '1.75rem', marginBottom: '2rem' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Layers size={18} color="#10b981" /> 3D U-Net Segmentation & Clinical Visualization Overlay
          </h3>

          <div style={{ textAlign: 'center', backgroundColor: '#000', borderRadius: '12px', padding: '1rem', border: '1px solid var(--border-color)' }}>
            <img
              src={`http://127.0.0.1:8000${diagnosis.visualization_url}`}
              alt="Medical AI Diagnostic Segmentation Overlay"
              style={{ maxWidth: '100%', maxHeight: '400px', borderRadius: '8px', objectFit: 'contain' }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
