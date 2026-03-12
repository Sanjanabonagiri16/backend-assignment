import React, { useState, useEffect } from 'react';
import { getRoles, applyForRole } from '../services/api';
import { CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ApplyView = () => {
  const [roles, setRoles] = useState<any[]>([]);
  const [selectedRole, setSelectedRole] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    skills: '',
    yearsOfExperience: '',
    location: '',
    pitch: '',
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getRoles().then(res => setRoles(res.data)).catch(err => console.error(err));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const experience = parseInt(formData.yearsOfExperience);
      const res = await applyForRole({ 
        ...formData, 
        yearsOfExperience: isNaN(experience) ? 0 : experience,
        roleId: selectedRole 
      });
      setResult(res.data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to submit application.');
    } finally {
      setLoading(false);
    }
  };

  if (result) {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 20 }} 
        animate={{ opacity: 1, y: 0 }}
        className="glass-card" 
        style={{ maxWidth: '600px', margin: '0 auto', padding: '40px', textAlign: 'center' }}
      >
        <div style={{ color: result.currentBucket === 'Reject' ? 'var(--danger)' : 'var(--success)', marginBottom: '20px' }}>
          {result.currentBucket === 'Reject' ? <AlertCircle size={64} /> : <CheckCircle2 size={64} />}
        </div>
        <h2 style={{ fontSize: '2rem', marginBottom: '10px' }}>Application Processed</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '30px' }}>
          Your profile for <strong>{result.roleId}</strong> has been evaluated by our AI engine.
        </p>

        <div style={{ background: 'var(--bg-card)', padding: '20px', borderRadius: '12px', textAlign: 'left', marginBottom: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
            <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>AI Score</span>
            <span style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary)' }}>{result.score}/100</span>
          </div>
          <p style={{ fontSize: '0.95rem', lineHeight: 1.6 }}>{result.reasoning}</p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div className={`badge badge-${result.currentBucket.toLowerCase()}`} style={{ fontSize: '1rem', padding: '10px' }}>
            Status: {result.currentBucket}
          </div>
          <button className="btn btn-primary" onClick={() => setResult(null)} style={{ marginTop: '20px' }}>
            Apply for another role
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <header style={{ marginBottom: '40px', textAlign: 'center' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '12px' }}>Join the Future of Engineering</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>
          Submit your profile and let our AI recruitment engine match you with the perfect role.
        </p>
      </header>

      <div className="glass-card" style={{ padding: '40px' }}>
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
            <div>
              <label>Role</label>
              <select 
                required 
                value={selectedRole} 
                onChange={e => setSelectedRole(e.target.value)}
              >
                <option value="">Select a role...</option>
                {roles.map(role => (
                  <option key={role.id} value={role.id}>{role.title}</option>
                ))}
              </select>
            </div>
            <div>
              <label>Full Name</label>
              <input 
                type="text" 
                required 
                placeholder="John Doe"
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
            <div>
              <label>Phone (Unique ID)</label>
              <input 
                type="tel" 
                required 
                placeholder="+1 234 567 890"
                value={formData.phone}
                onChange={e => setFormData({...formData, phone: e.target.value})}
              />
            </div>
            <div>
              <label>Years of Experience</label>
              <input 
                type="number" 
                required 
                min="0"
                value={formData.yearsOfExperience}
                onChange={e => setFormData({...formData, yearsOfExperience: e.target.value})}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
            <div>
              <label>Primary Skills</label>
              <input 
                type="text" 
                required 
                placeholder="Python, React, etc."
                value={formData.skills}
                onChange={e => setFormData({...formData, skills: e.target.value})}
              />
            </div>
            <div>
              <label>Current Location</label>
              <input 
                type="text" 
                required 
                placeholder="e.g., London, UK"
                value={formData.location}
                onChange={e => setFormData({...formData, location: e.target.value})}
              />
            </div>
          </div>

          <div style={{ marginBottom: '30px' }}>
            <label>Why are you a fit? (Short Pitch)</label>
            <textarea 
              required 
              rows={4} 
              placeholder="Tell us about your background and why you are interested in this role..."
              value={formData.pitch}
              onChange={e => setFormData({...formData, pitch: e.target.value})}
            />
          </div>

          {error && <p style={{ color: 'var(--danger)', marginBottom: '20px', fontSize: '0.875rem' }}>{error}</p>}

          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ width: '100%', height: '50px', fontSize: '1.1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}
            disabled={loading}
          >
            {loading ? <Loader2 className="animate-spin" /> : 'Submit Application'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ApplyView;
