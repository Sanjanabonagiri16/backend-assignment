import React, { useState, useEffect } from 'react';
import ApplyView from './components/ApplyView';
import DashboardView from './components/DashboardView';
import { LayoutDashboard, UserPlus } from 'lucide-react';

function App() {
  const [view, setView] = useState<'apply' | 'dashboard'>('apply');

  return (
    <div className="bg-dark">
      <nav className="glass-card" style={{ margin: '20px', padding: '10px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: '20px', zIndex: 100 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: '32px', height: '32px', background: 'var(--primary)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>A</div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>RecruitSmart <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: 400 }}>| AI Pipeline</span></h2>
        </div>
        
        <div style={{ display: 'flex', gap: '12px' }}>
          <button 
            className={`btn ${view === 'apply' ? 'btn-primary' : ''}`} 
            onClick={() => setView('apply')}
            style={{ display: 'flex', alignItems: 'center', gap: '6px', background: view === 'apply' ? 'var(--primary)' : 'transparent', border: view === 'apply' ? 'none' : '1px solid var(--border)' }}
          >
            <UserPlus size={18} /> Apply
          </button>
          <button 
            className={`btn ${view === 'dashboard' ? 'btn-primary' : ''}`} 
            onClick={() => setView('dashboard')}
            style={{ display: 'flex', alignItems: 'center', gap: '6px', background: view === 'dashboard' ? 'var(--primary)' : 'transparent', border: view === 'dashboard' ? 'none' : '1px solid var(--border)' }}
          >
            <LayoutDashboard size={18} /> Recruiter
          </button>
        </div>
      </nav>

      <main className="container">
        {view === 'apply' ? <ApplyView /> : <DashboardView />}
      </main>

      <footer style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
        &copy; 2026 RecruitSmart AI Hiring Pipeline. All rights reserved.
      </footer>
    </div>
  );
}

export default App;
