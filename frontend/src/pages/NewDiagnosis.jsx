import React, { useState } from 'react';
import { Activity, Brain, Heart, Stethoscope, Upload, AlertCircle, CheckCircle, Loader2, User, FileText, Cpu, ShieldCheck } from 'lucide-react';
import { submitDiagnosis } from '../services/api';

export default function NewDiagnosis({ initialCancerType = 'lung', onDiagnosisComplete }) {
  const [cancerType, setCancerType] = useState(initialCancerType);
  const [patientName, setPatientName] = useState('');
  const [patientAge, setPatientAge] = useState('');
  const [patientGender, setPatientGender] = useState('Male');
  const [patientIdCode, setPatientIdCode] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  const [loading, setLoading] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [errorMsg, setErrorMsg] = useState(null);

  const cancerModules = [
    { id: 'lung', title: 'Lung CT Scan Engine', icon: Activity, color: '#06b6d4', format: '.png, .jpg, .jpeg, .dcm', engine: 'Deep CNN' },
    { id: 'brain', title: 'Brain MRI Diagnostic', icon: Brain, color: '#8b5cf6', format: '.jpg, .png, .jpeg', engine: 'Hybrid ResNet' },
    { id: 'kidney', title: 'Kidney CT Engine', icon: Heart, color: '#10b981', format: '.png, .jpg, .nii, .dcm', engine: '3D Volumetric U-Net' },
    { id: 'breast', title: 'Breast Ultrasound Engine', icon: Stethoscope, color: '#ec4899', format: '.png, .jpg, .bmp', engine: 'Enhanced ResNet' },
    { id: 'liver', title: 'Liver CT Engine', icon: Activity, color: '#f59e0b', format: '.png, .jpg, .jpeg, .nii, .dcm', engine: '2D U-Net Segmentor' }
  ];

  const currentModule = cancerModules.find(m => m.id === cancerType) || cancerModules[0];

  const handleModuleChange = (modId) => {
    setCancerType(modId);
    if (modId === 'breast') {
      setPatientGender('Female');
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      if (file.type.startsWith('image/')) {
        setPreviewUrl(URL.createObjectURL(file));
      } else {
        setPreviewUrl(null);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setErrorMsg('Please select a medical scan image to analyze.');
      return;
    }
    if (!patientName || !patientAge) {
      setErrorMsg('Please fill in patient name and age.');
      return;
    }
    if (cancerType === 'breast' && patientGender !== 'Female') {
      setErrorMsg('Breast cancer diagnostic module is restricted to Female patients only.');
      return;
    }

    setErrorMsg(null);
    setLoading(true);
    setStepIndex(1);

    const formData = new FormData();
    formData.append('cancer_type', cancerType);
    formData.append('patient_name', patientName);
    formData.append('patient_age', patientAge);
    formData.append('patient_gender', patientGender);
    if (patientIdCode) formData.append('patient_id_code', patientIdCode);
    formData.append('medical_scan', selectedFile);

    const t1 = setTimeout(() => setStepIndex(2), 600);
    const t2 = setTimeout(() => setStepIndex(3), 1400);

    try {
      const result = await submitDiagnosis(formData);
      setStepIndex(4);
      setTimeout(() => {
        onDiagnosisComplete(result);
      }, 600);
    } catch (err) {
      console.error(err);
      const detail = err.response?.data?.detail || 'An unexpected error occurred during prediction analysis.';
      setErrorMsg(detail);
      setLoading(false);
    } finally {
      clearTimeout(t1);
      clearTimeout(t2);
    }
  };

  return (
    <div style={{ padding: '2rem 1rem', maxWidth: '1180px', margin: '0 auto' }}>
      {/* Top Header */}
      <div style={{ marginBottom: '1.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '2.25rem', fontWeight: 800, margin: 0 }}>AI Diagnostic Workstation</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: '0.25rem 0 0' }}>
            High-throughput clinical scan evaluation and automated feature extraction pipeline
          </p>
        </div>

        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          padding: '0.4rem 0.85rem',
          borderRadius: '20px',
          background: 'rgba(16, 185, 129, 0.1)',
          border: '1px solid rgba(16, 185, 129, 0.3)',
          color: '#34d399',
          fontSize: '0.8rem',
          fontWeight: 700
        }}>
          <ShieldCheck size={16} /> Workstation Ready
        </div>
      </div>

      {/* Module Selection Tabs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.85rem', marginBottom: '2rem' }}>
        {cancerModules.map((mod) => {
          const IconC = mod.icon;
          const isSelected = cancerType === mod.id;
          return (
            <div
              key={mod.id}
              onClick={() => handleModuleChange(mod.id)}
              className={isSelected ? "glass-panel-glow" : "glass-panel"}
              style={{
                padding: '1rem 1.25rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.85rem',
                borderColor: isSelected ? mod.color : 'var(--border-color)',
                backgroundColor: isSelected ? `${mod.color}15` : 'var(--bg-card)',
                transition: 'all 0.2s ease'
              }}
            >
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                backgroundColor: `${mod.color}20`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                <IconC size={20} color={mod.color} />
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: '0.85rem', color: isSelected ? mod.color : 'var(--text-primary)' }}>
                  {mod.title}
                </div>
                <div style={{ fontSize: '0.725rem', color: 'var(--text-muted)' }}>
                  {mod.engine}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {errorMsg && (
        <div style={{
          padding: '1rem',
          borderRadius: '10px',
          backgroundColor: 'rgba(239, 68, 68, 0.15)',
          border: '1px solid rgba(239, 68, 68, 0.4)',
          color: '#f87171',
          marginBottom: '1.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem'
        }}>
          <AlertCircle size={20} />
          <span style={{ fontSize: '0.9rem' }}>{errorMsg}</span>
        </div>
      )}

      {/* Production Form Layout */}
      <form onSubmit={handleSubmit}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.75rem', marginBottom: '2rem' }}>
          
          {/* Left Panel: Patient Demographics */}
          <div className="glass-panel" style={{ padding: '1.75rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#38bdf8' }}>
              <User size={18} /> Patient Demographics
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.48rem', fontWeight: 600 }}>
                  Patient Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  placeholder="e.g. Eleanor Vance"
                  style={{
                    width: '100%',
                    padding: '0.8rem 1rem',
                    borderRadius: '8px',
                    background: 'rgba(0,0,0,0.35)',
                    border: '1px solid var(--border-color)',
                    color: '#fff',
                    fontSize: '0.9rem'
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.48rem', fontWeight: 600 }}>
                    Age (Years) *
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    max="120"
                    value={patientAge}
                    onChange={(e) => setPatientAge(e.target.value)}
                    placeholder="e.g. 52"
                    style={{
                      width: '100%',
                      padding: '0.8rem 1rem',
                      borderRadius: '8px',
                      background: 'rgba(0,0,0,0.35)',
                      border: '1px solid var(--border-color)',
                      color: '#fff',
                      fontSize: '0.9rem'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.48rem', fontWeight: 600 }}>
                    Gender
                  </label>
                  <select
                    value={cancerType === 'breast' ? 'Female' : patientGender}
                    disabled={cancerType === 'breast'}
                    onChange={(e) => setPatientGender(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.8rem 1rem',
                      borderRadius: '8px',
                      background: 'rgba(0,0,0,0.35)',
                      border: '1px solid var(--border-color)',
                      color: '#fff',
                      fontSize: '0.9rem',
                      opacity: cancerType === 'breast' ? 0.85 : 1,
                      cursor: cancerType === 'breast' ? 'not-allowed' : 'pointer'
                    }}
                  >
                    <option value="Female">Female</option>
                    {cancerType !== 'breast' && <option value="Male">Male</option>}
                    {cancerType !== 'breast' && <option value="Other">Other</option>}
                  </select>
                  {cancerType === 'breast' && (
                    <div style={{ fontSize: '0.725rem', color: '#ec4899', marginTop: '0.35rem', fontWeight: 600 }}>
                      * Breast module restricted to Female patients
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.48rem', fontWeight: 600 }}>
                  Patient Medical Record Code (Optional ID)
                </label>
                <input
                  type="text"
                  value={patientIdCode}
                  onChange={(e) => setPatientIdCode(e.target.value)}
                  placeholder="e.g. MRN-90281-X"
                  style={{
                    width: '100%',
                    padding: '0.8rem 1rem',
                    borderRadius: '8px',
                    background: 'rgba(0,0,0,0.35)',
                    border: '1px solid var(--border-color)',
                    color: '#fff',
                    fontSize: '0.9rem',
                    fontFamily: 'var(--font-mono)'
                  }}
                />
              </div>
            </div>
          </div>

          {/* Right Panel: Medical Scan Dropzone */}
          <div className="glass-panel" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: currentModule.color }}>
              <FileText size={18} /> {currentModule.title} Upload
            </h3>

            <div style={{
              flex: 1,
              border: `2px dashed ${selectedFile ? currentModule.color : 'var(--border-color)'}`,
              borderRadius: '12px',
              padding: '1.75rem',
              textAlign: 'center',
              backgroundColor: 'rgba(0,0,0,0.3)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
              cursor: 'pointer',
              minHeight: '220px'
            }}>
              <input
                type="file"
                onChange={handleFileChange}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  opacity: 0,
                  cursor: 'pointer'
                }}
              />

              {previewUrl ? (
                <div>
                  <img
                    src={previewUrl}
                    alt="Selected scan preview"
                    style={{ maxHeight: '160px', borderRadius: '8px', marginBottom: '0.75rem', objectFit: 'contain' }}
                  />
                  <div style={{ fontSize: '0.9rem', fontWeight: 700, color: currentModule.color }}>
                    {selectedFile.name}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                    {(selectedFile.size / 1024).toFixed(1)} KB • Click or drag to change file
                  </div>
                </div>
              ) : (
                <div>
                  <Upload size={38} color={currentModule.color} style={{ marginBottom: '0.75rem' }} />
                  <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.35rem' }}>
                    Drag & drop DICOM / Image file here
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Supported: <strong style={{ color: '#fff' }}>{currentModule.format}</strong>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Action Controls */}
        {loading ? (
          <div className="glass-panel" style={{
            padding: '2rem',
            textAlign: 'center',
            borderColor: `${currentModule.color}40`,
            backgroundColor: `${currentModule.color}08`
          }}>
            <Loader2 size={34} color={currentModule.color} className="animate-spin" style={{ margin: '0 auto 1rem' }} />
            <h4 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '0.75rem' }}>Executing Neural AI Pipeline...</h4>
            
            <div style={{ display: 'flex', justifyContent: 'center', gap: '1.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              <span style={{ color: stepIndex >= 1 ? '#34d399' : 'var(--text-muted)', fontWeight: 600 }}>• Uploading Image</span>
              <span style={{ color: stepIndex >= 2 ? '#34d399' : 'var(--text-muted)', fontWeight: 600 }}>• Preprocessing Normalization</span>
              <span style={{ color: stepIndex >= 3 ? '#34d399' : 'var(--text-muted)', fontWeight: 600 }}>• Feature Extraction</span>
              <span style={{ color: stepIndex >= 4 ? '#34d399' : 'var(--text-muted)', fontWeight: 600 }}>• Generating ROI Report</span>
            </div>
          </div>
        ) : (
          <button
            type="submit"
            className="btn-primary"
            style={{
              width: '100%',
              justifyContent: 'center',
              padding: '1.1rem',
              fontSize: '1.1rem',
              fontWeight: 800,
              backgroundColor: currentModule.color,
              borderColor: currentModule.color,
              color: '#000',
              borderRadius: '10px'
            }}
          >
            Execute {currentModule.title} AI Pipeline
          </button>
        )}
      </form>
    </div>
  );
}


