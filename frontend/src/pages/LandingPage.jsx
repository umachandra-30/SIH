import React from 'react';
import { Activity, Brain, Heart, Stethoscope, ArrowRight, Sparkles, Shield, Cpu, Zap, Layers } from 'lucide-react';

export default function LandingPage({ onSelectModule }) {
  const modules = [
    {
      id: 'lung',
      title: 'Lung CT Engine',
      subtitle: 'Pulmonary Nodule Detection',
      icon: Activity,
      color: '#06b6d4',
      model: 'Deep CNN Architecture',
      classes: ['Benign', 'Malignant', 'Normal'],
      input: 'CT Chest Scan',
      desc: 'High-precision deep convolutional pipeline for identifying pulmonary nodules and tissue density anomalies.'
    },
    {
      id: 'brain',
      title: 'Brain MRI Engine',
      subtitle: 'Multi-Class Tumor Profiling',
      icon: Brain,
      color: '#8b5cf6',
      model: 'Hybrid ResNet Engine',
      classes: ['Glioma', 'Meningioma', 'No Tumor', 'Pituitary'],
      input: 'Brain MRI Scan',
      desc: 'Advanced neural classification pipeline extracting biometric feature vectors for multi-class brain tumor analysis.'
    },
    {
      id: 'kidney',
      title: 'Kidney CT Engine',
      subtitle: '3D Volumetric Segmentation',
      icon: Heart,
      color: '#10b981',
      model: '3D Volumetric U-Net',
      classes: ['Non-Malignant', 'Malignant'],
      input: 'Abdominal CT Scan',
      desc: '3D U-Net volumetric region-of-interest segmentation and feature classifier for renal tissue evaluation.'
    },
    {
      id: 'breast',
      title: 'Breast Sonogram Engine',
      subtitle: 'Ultrasound Lesion Profiling',
      icon: Stethoscope,
      color: '#ec4899',
      model: 'Enhanced ResNet Classifier',
      classes: ['Benign', 'Malignant'],
      input: 'Breast Ultrasound Scan',
      desc: 'Contrast-enhanced feature extraction and neural network classifier for ultrasound tissue profiling.'
    },
    {
      id: 'liver',
      title: 'Liver CT Engine',
      subtitle: 'Hepatic Tumor & Lesion Profiling',
      icon: Activity,
      color: '#f59e0b',
      model: '2D U-Net Volumetric Segmentor',
      classes: ['Background', 'Liver', 'Tumor'],
      input: 'Abdominal CT / Image Scan',
      desc: 'High-resolution UNet segmentation for liver parenchyma boundaries and hepatic tumor detection.'
    }
  ];

  const stats = [
    { label: 'Neural Pipelines Active', value: '5 ML Engines', icon: Cpu, color: '#38bdf8' },
    { label: 'Volumetric Segmentation', value: '2D/3D U-Net Architectures', icon: Layers, color: '#10b981' },
    { label: 'Supported Scans', value: 'DICOM • NIfTI • PNG', icon: Shield, color: '#8b5cf6' },
    { label: 'Inference Latency', value: '< 1.2s Real-Time', icon: Zap, color: '#f59e0b' },
  ];

  return (
    <div style={{ padding: '2.5rem 0', maxWidth: '1320px', margin: '0 auto' }}>
      {/* Hero Header */}
      <div style={{ textAlign: 'center', marginBottom: '3.5rem', padding: '2rem 1rem' }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.5rem',
          padding: '0.4rem 1.1rem',
          borderRadius: '30px',
          background: 'rgba(6, 182, 212, 0.12)',
          border: '1px solid rgba(6, 182, 212, 0.25)',
          color: '#38bdf8',
          fontSize: '0.85rem',
          fontWeight: 700,
          letterSpacing: '0.04em',
          marginBottom: '1.5rem',
          textTransform: 'uppercase'
        }}>
          <Sparkles size={15} /> Production Clinical AI Workstation
        </div>
        
        <h1 style={{ fontSize: '3.5rem', fontWeight: 900, lineHeight: 1.12, letterSpacing: '-0.03em', marginBottom: '1.25rem' }}>
          Next-Generation Diagnostic <br />
          <span className="text-gradient">Medical Intelligence Suite</span>
        </h1>
        
        <p style={{ fontSize: '1.15rem', color: 'var(--text-secondary)', maxWidth: '780px', margin: '0 auto 2.5rem', lineHeight: 1.6 }}>
          Integrated multi-modal diagnostic suite powering rapid, deep-learning cancer evaluations across Lung, Brain, Kidney, and Breast medical imaging modalities.
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
          <button 
            className="btn-primary" 
            onClick={() => onSelectModule('lung')}
            style={{ fontSize: '1rem', padding: '0.9rem 2.25rem', borderRadius: '10px' }}
          >
            Launch Diagnostic Workstation <ArrowRight size={18} />
          </button>
        </div>
      </div>

      {/* Production Live Metrics Ticker Bar */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '1.25rem',
        marginBottom: '4rem',
        padding: '0 1rem'
      }}>
        {stats.map((s, idx) => {
          const IconC = s.icon;
          return (
            <div key={idx} className="glass-panel" style={{ padding: '1.25rem 1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{
                width: '42px',
                height: '42px',
                borderRadius: '10px',
                backgroundColor: `${s.color}15`,
                border: `1px solid ${s.color}30`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <IconC size={20} color={s.color} />
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
                  {s.label}
                </div>
                <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#fff', marginTop: '0.1rem' }}>
                  {s.value}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Production Diagnostic Modules Grid */}
      <div style={{ padding: '0 1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '1.75rem' }}>
          <div>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 800, margin: 0 }}>Clinical AI Diagnostic Engines</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: '0.25rem 0 0' }}>
              Select an engine to initiate high-throughput medical scan processing
            </p>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '1.5rem' }}>
          {modules.map((m) => {
            const IconComp = m.icon;
            return (
              <div 
                key={m.id} 
                className="glass-panel-glow"
                style={{
                  padding: '2rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  position: 'relative',
                  overflow: 'hidden',
                  borderColor: `${m.color}35`
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
                    <div style={{
                      width: '50px',
                      height: '50px',
                      borderRadius: '14px',
                      backgroundColor: `${m.color}15`,
                      border: `1px solid ${m.color}40`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <IconComp size={26} color={m.color} />
                    </div>

                    <span style={{
                      padding: '0.25rem 0.6rem',
                      borderRadius: '6px',
                      fontSize: '0.725rem',
                      fontWeight: 800,
                      backgroundColor: `${m.color}20`,
                      color: m.color,
                      letterSpacing: '0.03em',
                      textTransform: 'uppercase'
                    }}>
                      ONLINE
                    </span>
                  </div>

                  <h3 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: '0.25rem' }}>
                    {m.title}
                  </h3>
                  <div style={{ fontSize: '0.8rem', color: m.color, fontWeight: 700, marginBottom: '0.85rem' }}>
                    {m.subtitle}
                  </div>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '1.5rem', minHeight: '54px', lineHeight: 1.5 }}>
                    {m.desc}
                  </p>

                  {/* Specifications Card */}
                  <div style={{
                    background: 'rgba(0,0,0,0.3)',
                    padding: '1rem 1.1rem',
                    borderRadius: '10px',
                    marginBottom: '1.5rem',
                    fontSize: '0.8rem',
                    border: '1px solid var(--border-color)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.6rem'
                  }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '100px 1fr', gap: '0.5rem', alignItems: 'baseline' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Architecture:</span>
                      <span style={{ color: '#fff', fontWeight: 600 }}>{m.model}</span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '100px 1fr', gap: '0.5rem', alignItems: 'baseline' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Input Scan:</span>
                      <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{m.input}</span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '100px 1fr', gap: '0.5rem', alignItems: 'baseline' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Output Classes:</span>
                      <span style={{ color: m.color, fontWeight: 700 }}>{m.classes.join(' • ')}</span>
                    </div>
                  </div>
                </div>

                <button 
                  className="btn-primary" 
                  onClick={() => onSelectModule(m.id)}
                  style={{
                    width: '100%',
                    justifyContent: 'center',
                    backgroundColor: m.color,
                    borderColor: m.color,
                    color: '#000',
                    fontWeight: 800
                  }}
                >
                  Open {m.title.split(' ')[0]} Workstation <ArrowRight size={16} />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}


