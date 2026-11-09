import type { Memory, Gift, Godparent } from '../../types';

interface ParentDashboardProps {
  totalVillageBalance: number;
  memories: Memory[];
  gifts: Gift[];
  godparents: Godparent[];
  activityLogs: string[];
  setActiveTab: (tab: 'landing' | 'dashboard' | 'capsule' | 'registry' | 'treasury' | 'godparents' | 'settings') => void;
}

export function ParentDashboard({
  totalVillageBalance,
  memories,
  gifts,
  godparents,
  activityLogs,
  setActiveTab
}: ParentDashboardProps) {
  return (
    <>
      {/* Quick Metrics */}
      <section className="stats-grid" style={{marginBottom: '24px'}}>
        <div className="glass-panel stat-card gold">
          <div className="stat-header">
            <span>Family funds</span>
            <svg className="stat-icon" viewBox="0 0 24 24"><path d="M21 18v1c0 1.1-.9 2-2 2H5c-1.11 0-2-.9-2-2V5c0-1.1.89-2 2-2h14c1.1 0 2 .9 2 2v1h-9c-1.11 0-2 .9-2 2v8c0 1.1.89 2 2 2h9zm-9-2h10V8H12v8zm4-2.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/></svg>
          </div>
          <div className="stat-value text-gradient-gold">₱{totalVillageBalance.toLocaleString()}</div>
          <div className="stat-trend trend-up">
            <span style={{color: 'var(--text-muted)'}}>current persisted balance</span>
          </div>
        </div>

        <div className="glass-panel stat-card purple">
          <div className="stat-header">
            <span>Time Capsule Memories</span>
            <svg className="stat-icon" viewBox="0 0 24 24"><path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/></svg>
          </div>
          <div className="stat-value text-gradient-cosmic">{memories.length} Milestones</div>
          <div className="stat-trend trend-up">
            ▲ Active <span style={{color: 'var(--text-muted)'}}>timeline media feeds</span>
          </div>
        </div>

        <div className="glass-panel stat-card crimson">
          <div className="stat-header">
            <span>Registry Coverage</span>
            <svg className="stat-icon" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
          </div>
          <div className="stat-value text-gradient-fire">
            {gifts.length === 0 ? 0 : Math.round((gifts.filter(g => g.status === 'Claimed').length / gifts.length) * 100)}%
          </div>
          <div className="stat-trend">
            <span className="emerald-glow-dot" style={{marginRight: '6px'}}></span> 
            {gifts.filter(g => g.status === 'Claimed').length} / {gifts.length} claims pledged
          </div>
        </div>

        <div className="glass-panel stat-card emerald">
          <div className="stat-header">
            <span>Family circle members</span>
            <svg className="stat-icon" viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
          </div>
          <div className="stat-value" style={{color: 'var(--accent-emerald-light)'}}>{godparents.length} Active</div>
          <div className="stat-trend text-gradient-gold">
            🔑 Protected connection encryption
          </div>
        </div>
      </section>

      <div className="dashboard-split">
        {/* Left Column: Activity logs and Registry overview */}
        <div className="flex flex-column gap-20">
          <div className="glass-panel" style={{padding: '24px'}}>
            <div className="panel-header">
              <h2 className="panel-title">
                <span className="gold-glow-dot"></span> Time Capsule Notification Feed
              </h2>
            </div>
          
          <div className="chronicle-list">
            {activityLogs.length === 0 && <p className="empty-state">No family activity yet.</p>}
            {activityLogs.map((log, index) => (
              <div key={index} className="chronicle-card success">
                <div className="chronicle-header">
                  <span>SYSTEM ACTION Log</span>
                  <span className="chronicle-time">{index * 15 + 2}m ago</span>
                </div>
                <span className="chronicle-text">{log}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Column: Mini registry and quick links */}
      <div className="flex flex-column gap-20">
        <div className="glass-panel" style={{padding: '24px'}}>
          <div className="panel-header">
            <h2 className="panel-title">👥 Family Godparents</h2>
          </div>
          
          <div style={{display: 'flex', flexDirection: 'column', gap: '14px'}}>
            {godparents.length === 0 && <p className="empty-state">No godparents linked yet.</p>}
            {godparents.map(gp => (
              <div key={gp.id} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', borderRadius: '8px'}}>
                <div style={{display: 'flex', alignItems: 'center', gap: '12px'}}>
                  <span className="emerald-glow-dot"></span>
                  <div>
                    <div style={{fontWeight: 600}}>{gp.name}</div>
                    <div style={{fontSize: '0.75rem', color: 'var(--text-secondary)'}}>{gp.role}</div>
                  </div>
                </div>
                <span style={{fontSize: '0.85rem', color: 'var(--accent-gold-light)'}}>{gp.contributions} deposited</span>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-panel" style={{padding: '24px'}}>
          <h3 className="panel-title" style={{marginBottom: '14px'}}>⚡ Quick Admin Links</h3>
          <div style={{display: 'flex', flexDirection: 'column', gap: '8px'}}>
            <button className="btn-secondary" style={{width: '100%', justifyContent: 'flex-start'}} onClick={() => setActiveTab('godparents')}>Register new Godfather/mother</button>
            <button className="btn-secondary" style={{width: '100%', justifyContent: 'flex-start'}} onClick={() => setActiveTab('capsule')}>Upload media photos</button>
            <button className="btn-secondary" style={{width: '100%', justifyContent: 'flex-start'}} onClick={() => setActiveTab('treasury')}>Record emergency expense</button>
          </div>
        </div>
      </div>
    </div>
  </>
  );
}
