import { useState } from 'react';
import type { FormEvent } from 'react';
import type { AppTab, CurrentUser, GrowthMeasurement, Memory, PaymentMethod } from '../../types';

interface LandingPageProps {
  currentUser: CurrentUser;
  onLogout: () => Promise<void>;
  setActiveTab: (tab: AppTab) => void;
  ageString: string;
  memories: Memory[];
  growthMeasurements: GrowthMeasurement[];
  onAddGrowth: (measurement: { measured_at: string; height_cm: number | null; weight_kg: number | null; notes: string }) => Promise<void>;
  growthError: string;
  collegeBalance: number;
  birthdayBalance: number;
  clothingBalance: number;
  paymentMethods: PaymentMethod[];
  showHeader?: boolean;
}

export function LandingPage({
  currentUser,
  onLogout,
  setActiveTab,
  ageString,
  memories,
  growthMeasurements,
  onAddGrowth,
  growthError,
  collegeBalance,
  birthdayBalance,
  clothingBalance,
  paymentMethods,
  showHeader = true
}: LandingPageProps) {
  const latestGrowth = growthMeasurements[0];
  const featuredMemory = memories[0];
  const fundProgress = (balance: number, goal: number) => Math.min(100, Math.round((balance / goal) * 100));
  const [showGrowthForm, setShowGrowthForm] = useState(false);
  const [growthDate, setGrowthDate] = useState(new Date().toISOString().slice(0, 10));
  const [growthHeight, setGrowthHeight] = useState('');
  const [growthWeight, setGrowthWeight] = useState('');
  const [growthNotes, setGrowthNotes] = useState('');
  const submitGrowth = async (event: FormEvent) => {
    event.preventDefault();
    await onAddGrowth({
      measured_at: growthDate,
      height_cm: growthHeight ? Number(growthHeight) : null,
      weight_kg: growthWeight ? Number(growthWeight) : null,
      notes: growthNotes,
    });
    setGrowthHeight('');
    setGrowthWeight('');
    setGrowthNotes('');
    setShowGrowthForm(false);
  };
  return (
    <div className={`landing-full-width ${showHeader ? '' : 'landing-integrated'}`}>
      <div className="landing-container-box">
        
        {showHeader && <header className="landing-header-bar">
          <span className="landing-brand-title">CALEESI</span>
          <div className="landing-actions">
            <span style={{fontSize: '0.9rem', color: 'var(--text-secondary)', marginRight: '16px'}}>
              Logged in as: <strong>{currentUser.name}</strong> ({currentUser.role === 'parent' ? 'Parent / Admin' : 'Godparent / Viewer'})
            </span>
            <button 
              id="btn-go-to-dashboard"
              className="btn-primary" 
              onClick={() => setActiveTab(currentUser.role === 'parent' ? 'dashboard' : 'treasury')}
            >
              Go to Dashboard
            </button>
            <button 
              id="btn-logout"
              className="btn-secondary" 
              onClick={() => void onLogout()}
            >
              Sign out
            </button>
          </div>
        </header>}

        {/* Landing Page Content Grid */}
        
        {/* 1. Hero Section (The "Right Now" View) */}
        <section className="landing-hero">
          <div className="hero-greet-section">
            <h2 className="hero-greeting text-gradient-gold">
              A living album for Caleesi's little moments
            </h2>
            <p style={{color: 'var(--text-secondary)', fontSize: '1.05rem', maxWidth: '500px'}}>
              Keep the memories, milestones, and family conversations that make her story feel close, even when everyone is far apart.
            </p>
            
            <div className="age-tracker" style={{marginTop: '10px'}}>
              <span className="age-title">Growing every day</span>
              <div className="age-counter-display">
                👶 {ageString || "Calculating..."}
              </div>
            </div>
          </div>

          <div className="hero-media-wrapper">
            <div style={{width: '100%', height: '100%', background: featuredMemory?.bgGradient ?? 'linear-gradient(225deg, #718b76 0%, #a8bfa3 50%, #56715c 100%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', position: 'relative', color: 'var(--text-primary)'}}>
              <svg style={{width: '64px', height: '64px', fill: 'var(--accent-gold)', filter: 'drop-shadow(0 0 10px var(--accent-gold-glow))', marginBottom: '16px'}} viewBox="0 0 24 24">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z"/>
              </svg>
              <span style={{fontFamily: 'var(--font-title)', fontSize: '1.1rem', fontWeight: 600}}>{featuredMemory?.title ?? 'Your latest family memory'}</span>
              <span style={{fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px'}}>{featuredMemory ? `Uploaded by ${featuredMemory.uploader}` : 'Upload a memory to feature it here'}</span>
              
              <div className="hero-media-overlay">
                <span className="memory-card-tag">{featuredMemory?.era ?? 'Memory'}</span>
                {featuredMemory?.duration && <span style={{fontSize: '0.75rem', color: '#fff', background: 'rgba(0,0,0,0.6)', padding: '2px 8px', borderRadius: '4px'}}>{featuredMemory.duration}</span>}
              </div>
            </div>
          </div>
        </section>

        {/* 2. The "Baby Sides" Bento Box Grid */}
        <section className="bento-grid">
          
          {/* Favorites Card */}
          <div className="glass-panel bento-card bento-span-4">
            <h3 className="bento-card-title text-gradient-gold">
            🧸 Right now
            </h3>
            <p className="empty-state">Personal favorites will appear here once they are added to the child profile.</p>
          </div>

          {/* Growth Stats Card */}
          <div className="glass-panel bento-card bento-span-4">
            <h3 className="bento-card-title text-gradient-cosmic">
              📈 Growth Tracker
            </h3>
            <div className="growth-metrics">
              <div className="growth-stat-box">
                <div className="growth-stat-lbl">Height</div>
                <div className="growth-stat-val">{latestGrowth?.height_cm ? `${latestGrowth.height_cm} cm` : 'Not recorded'}</div>
                <span className="growth-trend-pill">Latest entry</span>
              </div>
              <div style={{height: '40px', width: '1px', background: 'var(--border-color)'}}></div>
              <div className="growth-stat-box">
                <div className="growth-stat-lbl">Weight</div>
                <div className="growth-stat-val">{latestGrowth?.weight_kg ? `${latestGrowth.weight_kg} kg` : 'Not recorded'}</div>
                <span className="growth-trend-pill">Latest entry</span>
              </div>
            </div>
            <div style={{fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: '14px'}}>
              {latestGrowth ? `Last measured: ${latestGrowth.measured_at}${latestGrowth.recorder ? ` by ${latestGrowth.recorder.name}` : ''}` : 'No growth measurements yet'}
            </div>
            {currentUser.role === 'parent' && (
              <button type="button" className="btn-secondary growth-add-button" onClick={() => setShowGrowthForm(value => !value)}>
                {showGrowthForm ? 'Close form' : 'Add measurement'}
              </button>
            )}
            {showGrowthForm && (
              <form className="growth-form" onSubmit={submitGrowth}>
                <label>Date<input type="date" className="form-input" value={growthDate} onChange={event => setGrowthDate(event.target.value)} required /></label>
                <label>Height (cm)<input type="number" className="form-input" min="0" max="300" step="0.1" value={growthHeight} onChange={event => setGrowthHeight(event.target.value)} /></label>
                <label>Weight (kg)<input type="number" className="form-input" min="0" max="300" step="0.1" value={growthWeight} onChange={event => setGrowthWeight(event.target.value)} /></label>
                <label>Notes<textarea className="form-textarea" value={growthNotes} onChange={event => setGrowthNotes(event.target.value)} rows={2} /></label>
                {growthError && <p className="form-error" role="alert">{growthError}</p>}
                <button type="submit" className="btn-primary">Save measurement</button>
              </form>
            )}
          </div>

          {/* Recent Milestones Overview Card (walk, talk, goes to school etc.) */}
          <div className="glass-panel bento-card bento-span-4">
            <h3 className="bento-card-title text-gradient-fire">
            🏆 Little milestones
            </h3>
            {memories.length ? <ul className="favorites-list">
              {memories.slice(0, 3).map(memory => (
                <li className="favorite-item" key={memory.id}>
                  <span className="favorite-label">{memory.era}</span>
                  <span className="favorite-value">{memory.title}</span>
                </li>
              ))}
            </ul> : <p className="empty-state">Your recorded memories will appear here as milestones.</p>}
          </div>

        </section>

        {/* 3. The Time Machine (Quick Jump Timeline) */}
        <section className="glass-panel" style={{padding: '30px'}}>
          <h3 className="bento-card-title text-gradient-gold" style={{marginBottom: '20px'}}>
            ⏰ The Time Machine
          </h3>
          
          <div className="timeline-pills">
            <button type="button" className="timeline-pill active" onClick={() => setActiveTab('capsule')}>All Eras</button>
            <button type="button" className="timeline-pill" onClick={() => setActiveTab('capsule')}>Year 1</button>
            <button type="button" className="timeline-pill" onClick={() => setActiveTab('capsule')}>Year 2</button>
            <button type="button" className="timeline-pill" onClick={() => setActiveTab('capsule')}>First Christmas</button>
            <button type="button" className="timeline-pill" onClick={() => setActiveTab('capsule')}>Baptism</button>
          </div>

          <div className="memories-carousel">
            {memories.map(mem => (
              <button key={mem.id} type="button" className="memory-carousel-card" onClick={() => setActiveTab('capsule')}>
                <div style={{position: 'absolute', inset: 0, background: mem.bgGradient}}></div>
                <div className="memory-card-overlay">
                  <span className="memory-card-tag">{mem.era}</span>
                  <h4 className="memory-card-title">{mem.title}</h4>
                  <span className="memory-card-date">{mem.date}</span>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* 4. Family circle and shared plans */}
        <section className="glass-panel" style={{padding: '30px'}}>
          <div className="panel-header">
            <h3 className="bento-card-title text-gradient-cosmic" style={{margin: '0'}}>
              🤝 Family circle and shared plans
            </h3>
            <button className="btn-secondary" id="btn-village-ledger" onClick={() => setActiveTab('treasury')}>Full Ledger</button>
          </div>

          <div style={{display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '30px', marginTop: '20px'}}>
            <div className="fund-progress-container">
              
              <div className="fund-bar-item">
                <div className="fund-bar-labels">
                  <span className="fund-bar-lbl">🎓 College Fund</span>
                  <span className="fund-bar-val">{fundProgress(collegeBalance, 100000)}% of Yearly Goal (₱{collegeBalance.toLocaleString()} / ₱100,000)</span>
                </div>
                <div className="stat-bar-outer" style={{height: '10px'}}>
                  <div className="stat-bar-inner spirit" style={{width: `${fundProgress(collegeBalance, 100000)}%`}}></div>
                </div>
              </div>

              <div className="fund-bar-item">
                <div className="fund-bar-labels">
                  <span className="fund-bar-lbl">🎂 2nd Birthday Party Fund</span>
                  <span className="fund-bar-val">{fundProgress(birthdayBalance, 2500)}% (₱{birthdayBalance.toLocaleString()} / ₱2,500)</span>
                </div>
                <div className="stat-bar-outer" style={{height: '10px'}}>
                  <div className="stat-bar-inner energy" style={{width: `${fundProgress(birthdayBalance, 2500)}%`}}></div>
                </div>
              </div>

              <div className="fund-bar-item">
                <div className="fund-bar-labels">
                  <span className="fund-bar-lbl">👕 Clothing & Daily Care</span>
                  <span className="fund-bar-val">{fundProgress(clothingBalance, 2000)}% (₱{clothingBalance.toLocaleString()} / ₱2,000)</span>
                </div>
                <div className="stat-bar-outer" style={{height: '10px'}}>
                  <div className="stat-bar-inner fire" style={{width: `${fundProgress(clothingBalance, 2000)}%`}}></div>
                </div>
              </div>

            </div>

            <div style={{display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '16px'}}>
              <div className="nudge-container" style={{margin: '0'}}>
                <svg className="nudge-icon" viewBox="0 0 24 24">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/>
                </svg>
                <div className="nudge-text">
                  <strong>Keep the family story current</strong>
                  <p style={{fontSize: '0.8rem', opacity: 0.95, marginTop: '2px'}}>Add a memory, growth measurement, or registry item so everyone sees the latest updates.</p>
                </div>
              </div>

              <div style={{padding: '16px', background: 'rgba(232, 117, 97, 0.08)', border: '1px solid rgba(232, 117, 97, 0.24)', borderRadius: '8px', display: 'flex', flexDirection: 'column', gap: '10px'}}>
                <span style={{fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--accent-gold-light)', fontWeight: 600, letterSpacing: '0.05em'}}>💳 Support Contribution Channels</span>
                <div style={{display: 'flex', flexDirection: 'column', gap: '8px'}}>
                  {paymentMethods.length ? paymentMethods.map(pm => (
                    <div key={pm.id} style={{fontSize: '0.85rem', borderBottom: '1px dashed rgba(255,255,255,0.05)', paddingBottom: '6px'}}>
                      <div style={{fontWeight: 600, color: 'var(--text-primary)'}}>{pm.type === 'GCash' ? 'GCash' : pm.detail}:</div>
                      <div style={{color: 'var(--text-secondary)', fontSize: '0.8rem'}}>Holder: {pm.name}</div>
                      <div style={{color: 'var(--accent-gold-light)', fontWeight: 600}}>{pm.identifier}</div>
                    </div>
                  )) : <span style={{fontSize: '0.85rem', color: 'var(--text-secondary)'}}>No payment channels have been added yet.</span>}
                </div>
              </div>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}
