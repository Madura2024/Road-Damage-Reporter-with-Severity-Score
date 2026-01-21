import React, { useState, useEffect } from 'react';

function App() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [location, setLocation] = useState(null);
  const [reports, setReports] = useState([]);

  useEffect(() => {
    const savedReports = localStorage.getItem('roadReports');
    if (savedReports) {
      setReports(JSON.parse(savedReports));
    }
  }, []);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result);
      reader.readAsDataURL(selectedFile);
      setResult(null); // Reset result for new upload
    }
  };

  const getLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          lat: position.coords.latitude.toFixed(6),
          lng: position.coords.longitude.toFixed(6),
        });
      },
      () => {
        alert("Unable to retrieve your location");
      }
    );
  };

  const analyzeDamage = () => {
    if (!file) return;
    
    setIsAnalyzing(true);
    
    // Simulate AI analysis delay
    setTimeout(() => {
      const severities = ["Low", "Medium", "High", "Critical"];
      const priorities = ["Normal", "Moderate", "Urgent", "Immediate"];
      const damageTypes = ["Pothole", "Cracks", "Faded Markings", "Edge Break"];
      
      const randomIdx = Math.floor(Math.random() * severities.length);
      const severityScore = Math.floor(Math.random() * 60) + (randomIdx * 10) + 10; // 10-100 range

      const newResult = {
        severity: severities[randomIdx],
        score: severityScore,
        priority: priorities[randomIdx],
        type: damageTypes[Math.floor(Math.random() * damageTypes.length)],
        timestamp: new Date().toLocaleString(),
      };

      setResult(newResult);
      setIsAnalyzing(false);
      
      if (!location) getLocation();
    }, 2000);
  };

  const saveReport = () => {
    if (!result || !location) return;

    const newReport = {
      ...result,
      location,
      image: preview,
      id: Date.now()
    };

    const updatedReports = [newReport, ...reports];
    setReports(updatedReports);
    localStorage.setItem('roadReports', JSON.stringify(updatedReports));
    
    // Reset after save
    setFile(null);
    setPreview(null);
    setResult(null);
    alert("Report submitted successfully!");
  };

  return (
    <div className="container" style={{ maxWidth: '1000px', margin: '0 auto', padding: '2rem' }}>
      <header style={{ textAlign: 'center', marginBottom: '3rem' }} className="animate-fade-in">
        <h1 className="text-gradient" style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>Road Damage Reporter</h1>
        <p style={{ color: 'var(--text-muted)' }}>AI-Powered Infrastructure Assessment System</p>
      </header>

      <main style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        <section className="glass animate-fade-in" style={{ padding: '2rem', height: 'fit-content' }}>
          <h2 style={{ marginBottom: '1.5rem' }}>New Report</h2>
          
          <div 
            style={{ 
              border: '2px dashed var(--card-border)', 
              borderRadius: '12px', 
              padding: '2rem', 
              textAlign: 'center',
              cursor: 'pointer',
              background: 'rgba(255,255,255,0.02)',
              position: 'relative'
            }}
            onClick={() => document.getElementById('fileInput').click()}
          >
            {preview ? (
              <img src={preview} alt="Preview" style={{ maxWidth: '100%', borderRadius: '8px', maxHeight: '300px' }} />
            ) : (
              <div style={{ color: 'var(--text-muted)' }}>
                <p style={{ fontSize: '3rem', marginBottom: '1rem' }}>📸</p>
                <p>Click or drag photo here to analyze</p>
              </div>
            )}
            <input 
              id="fileInput" 
              type="file" 
              accept="image/*" 
              onChange={handleFileChange} 
              style={{ display: 'none' }} 
            />
          </div>

          <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem' }}>
            <button 
              className="btn-primary" 
              style={{ flex: 1 }}
              disabled={!file || isAnalyzing}
              onClick={analyzeDamage}
            >
              {isAnalyzing ? "Analyzing..." : "Analyze Image"}
            </button>
            <button 
              className="btn-primary" 
              style={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)', flex: '0 0 auto' }}
              onClick={getLocation}
              title="Get Location"
            >
              📍
            </button>
          </div>

          {location && (
            <div style={{ marginTop: '1rem', padding: '1rem', borderRadius: '8px', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
              <p style={{ fontSize: '0.875rem', color: 'var(--success)' }}>
                <strong>Location Tagged:</strong> {location.lat}, {location.lng}
              </p>
            </div>
          )}
        </section>

        <section style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {result && (
            <div className="glass animate-fade-in" style={{ padding: '2rem', borderLeft: `6px solid var(--${result.severity.toLowerCase() === 'critical' ? 'danger' : result.severity.toLowerCase() === 'high' ? 'warning' : 'primary'})` }}>
              <h3 style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'space-between' }}>
                Analysis Result
                <span style={{ fontSize: '0.875rem', fontWeight: 400, color: 'var(--text-muted)' }}>{result.timestamp}</span>
              </h3>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="card">
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Severity</p>
                  <p style={{ fontSize: '1.25rem', fontWeight: 700 }}>{result.severity}</p>
                </div>
                <div className="card">
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Score</p>
                  <p style={{ fontSize: '1.25rem', fontWeight: 700 }}>{result.score}/100</p>
                </div>
                <div className="card">
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Priority</p>
                  <p style={{ fontSize: '1.25rem', fontWeight: 700 }}>{result.priority}</p>
                </div>
                <div className="card">
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Type</p>
                  <p style={{ fontSize: '1.25rem', fontWeight: 700 }}>{result.type}</p>
                </div>
              </div>

              <button 
                className="btn-primary" 
                style={{ width: '100%', marginTop: '1.5rem' }}
                onClick={saveReport}
              >
                Submit Official Report
              </button>
            </div>
          )}

          <div className="glass animate-fade-in" style={{ padding: '2rem', flex: 1 }}>
            <h3 style={{ marginBottom: '1.5rem' }}>Recent Submissions</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', overflowY: 'auto', maxHeight: '400px' }}>
              {reports.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', textAlign: 'center' }}>No reports submitted yet.</p>
              ) : (
                reports.map(report => (
                  <div key={report.id} className="card" style={{ display: 'flex', gap: '1rem', alignItems: 'center', padding: '0.75rem' }}>
                    <img src={report.image} alt="Report" style={{ width: '60px', height: '60px', borderRadius: '4px', objectFit: 'cover' }} />
                    <div style={{ flex: 1 }}>
                      <p style={{ fontWeight: 600 }}>{report.type} - {report.severity}</p>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>📍 {report.location.lat}, {report.location.lng}</p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ 
                        fontSize: '0.7rem', 
                        padding: '2px 6px', 
                        borderRadius: '4px', 
                        background: report.priority === 'Immediate' ? 'var(--danger)' : report.priority === 'Urgent' ? 'var(--warning)' : 'var(--primary)',
                        color: 'white'
                      }}>
                        {report.priority}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      </main>

      <footer style={{ marginTop: '4rem', textAlign: 'center', color: 'var(--text-muted)', paddingBottom: '2rem' }}>
        <p>&copy; 2024 Road Damage Reporter • Advanced Public Response System</p>
      </footer>
    </div>
  );
}

export default App;
