import React, { useState, useEffect } from 'react';
import { getRoles, getCandidatesByRole, overrideDecision } from '../services/api';
import { Search, ChevronRight, User, MoreVertical, Check, X, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const DashboardView = () => {
  const [roles, setRoles] = useState<any[]>([]);
  const [selectedRoleId, setSelectedRoleId] = useState('');
  const [candidates, setCandidates] = useState<any>({ Advance: [], Hold: [], Reject: [] });
  const [loading, setLoading] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState<any>(null);
  const [overrideModal, setOverrideModal] = useState(false);
  const [overrideData, setOverrideData] = useState({ bucket: '', reason: '' });

  useEffect(() => {
    getRoles().then(res => {
      setRoles(res.data);
      if (res.data.length > 0) setSelectedRoleId(res.data[0].id);
    });
  }, []);

  useEffect(() => {
    if (selectedRoleId) {
      setLoading(true);
      getCandidatesByRole(selectedRoleId)
        .then(res => setCandidates(res.data))
        .finally(() => setLoading(false));
    }
  }, [selectedRoleId]);

  const handleOverride = async () => {
    if (!overrideData.reason) return alert('Reason is required');
    try {
      await overrideDecision({
        applicationId: selectedCandidate.id,
        targetBucket: overrideData.bucket,
        reason: overrideData.reason
      });
      // Refresh
      const res = await getCandidatesByRole(selectedRoleId);
      setCandidates(res.data);
      setOverrideModal(false);
      setSelectedCandidate(null);
    } catch (err) {
      alert('Override failed');
    }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '30px' }}>
      {/* Sidebar */}
      <aside>
        <div className="glass-card" style={{ padding: '20px', height: 'fit-content' }}>
          <h3 style={{ marginBottom: '20px', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-muted)' }}>Roles</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {roles.map(role => (
              <button
                key={role.id}
                onClick={() => setSelectedRoleId(role.id)}
                style={{
                  textAlign: 'left',
                  padding: '12px',
                  borderRadius: '8px',
                  border: 'none',
                  background: selectedRoleId === role.id ? 'var(--primary)' : 'transparent',
                  color: selectedRoleId === role.id ? 'white' : 'var(--text-muted)',
                  cursor: 'pointer',
                  fontWeight: selectedRoleId === role.id ? 600 : 400,
                  transition: '0.2s'
                }}
              >
                {role.title}
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div>
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
          <div>
            <h1 style={{ fontSize: '1.75rem' }}>Candidates for {roles.find(r => r.id === selectedRoleId)?.title}</h1>
            <p style={{ color: 'var(--text-muted)' }}>{candidates.Advance.length + candidates.Hold.length + candidates.Reject.length} total applicants</p>
          </div>
        </header>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '100px' }}>Loading...</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>
            {['Advance', 'Hold', 'Reject'].map(bucket => (
              <section key={bucket}>
                <h3 style={{ marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: `var(--${bucket.toLowerCase() === 'advance' ? 'success' : bucket.toLowerCase() === 'hold' ? 'warning' : 'danger'})` }}></div>
                   {bucket} ({candidates[bucket].length})
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {candidates[bucket].map((app: any) => (
                    <motion.div 
                      key={app.id} 
                      className="glass-card" 
                      style={{ padding: '20px', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                      onClick={() => setSelectedCandidate(app)}
                      whileHover={{ scale: 1.01 }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--bg-card)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <User size={20} />
                        </div>
                        <div>
                          <p style={{ fontWeight: 600 }}>{app.Candidate.name}</p>
                          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{app.Candidate.yearsOfExperience} years • {app.Candidate.location}</p>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '30px' }}>
                        <div style={{ textAlign: 'right' }}>
                          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>AI Score</p>
                          <p style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '1.1rem' }}>{app.score}</p>
                        </div>
                        <ChevronRight size={20} color="var(--text-muted)" />
                      </div>
                    </motion.div>
                  ))}
                  {candidates[bucket].length === 0 && (
                    <p style={{ color: 'var(--text-muted)', fontStyle: 'italic', fontSize: '0.875rem', padding: '10px' }}>No candidates in this bucket.</p>
                  )}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>

      {/* Candidate Modal */}
      <AnimatePresence>
        {selectedCandidate && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', zIndex: 1000, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '20px' }}
            onClick={() => setSelectedCandidate(null)}
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
              style={{ width: '100%', maxWidth: '700px', maxHeight: '90vh', overflow: 'auto' }}
              className="glass-card"
              onClick={e => e.stopPropagation()}
            >
              <div style={{ padding: '30px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '30px' }}>
                  <div>
                    <h2 style={{ fontSize: '2rem' }}>{selectedCandidate.Candidate.name}</h2>
                    <p style={{ fontSize: '1.1rem', color: 'var(--text-muted)' }}>{selectedCandidate.Candidate.phone}</p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div className={`badge badge-${selectedCandidate.currentBucket.toLowerCase()}`} style={{ fontSize: '1rem', padding: '8px 16px' }}>
                      {selectedCandidate.currentBucket}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', marginBottom: '40px' }}>
                  <div style={{ background: 'var(--bg-card)', padding: '20px', borderRadius: '12px' }}>
                    <h4 style={{ color: 'var(--text-muted)', marginBottom: '15px', textTransform: 'uppercase', fontSize: '0.75rem' }}>Recruitment Fit</h4>
                    <div style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--primary)' }}>{selectedCandidate.score}/100</div>
                    <p style={{ marginTop: '10px', lineHeight: 1.6 }}>{selectedCandidate.reasoning}</p>
                  </div>
                  <div style={{ background: 'var(--bg-card)', padding: '20px', borderRadius: '12px' }}>
                    <h4 style={{ color: 'var(--text-muted)', marginBottom: '15px', textTransform: 'uppercase', fontSize: '0.75rem' }}>Candidate Pitch</h4>
                    <p style={{ fontStyle: 'italic', lineHeight: 1.6 }}>"{selectedCandidate.pitch}"</p>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                  {selectedCandidate.currentBucket !== 'Advance' && (
                    <button className="btn btn-primary" onClick={() => { setOverrideData({ bucket: 'Advance', reason: '' }); setOverrideModal(true); }}>
                      Override to Advance
                    </button>
                  )}
                  {selectedCandidate.currentBucket !== 'Reject' && (
                    <button className="btn" style={{ border: '1px solid var(--danger)', color: 'var(--danger)' }} onClick={() => { setOverrideData({ bucket: 'Reject', reason: '' }); setOverrideModal(true); }}>
                      Reject Candidate
                    </button>
                  )}
                  <button className="btn" style={{ border: '1px solid var(--border)' }} onClick={() => setSelectedCandidate(null)}>Close</button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Override Modal */}
      <AnimatePresence>
        {overrideModal && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', zIndex: 1100, display: 'flex', justifyContent: 'center', alignItems: 'center' }}
          >
            <div className="glass-card" style={{ width: '400px', padding: '30px' }}>
              <h3 style={{ marginBottom: '20px' }}>Manual Override</h3>
              <p style={{ marginBottom: '20px', color: 'var(--text-muted)' }}>Moving candidate to <strong>{overrideData.bucket}</strong></p>
              <label>Reason for override (Mandatory)</label>
              <textarea 
                required 
                rows={3} 
                value={overrideData.reason} 
                onChange={e => setOverrideData({...overrideData, reason: e.target.value})}
                placeholder="e.g., Exceptional portfolio despite lower experience score."
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '20px' }}>
                <button className="btn" style={{ border: '1px solid var(--border)' }} onClick={() => setOverrideModal(false)}>Cancel</button>
                <button className="btn btn-primary" onClick={handleOverride}>Confirm Override</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default DashboardView;
