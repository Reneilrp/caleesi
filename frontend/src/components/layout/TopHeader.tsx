import type { AppTab, CurrentUser } from '../../types';

interface TopHeaderProps {
  activeTab: string;
  setActiveTab: (tab: AppTab) => void;
  currentUser: CurrentUser;
}

export function TopHeader({ activeTab, setActiveTab, currentUser }: TopHeaderProps) {
  return (
    <header className="top-header">
      <div className="page-title-section">
        <h1 className="page-title">
          {activeTab === 'dashboard' && 'Parent Dashboard'}
          {activeTab === 'capsule' && (currentUser.role === 'godparent' ? 'Family Circle' : 'Time Capsule Gallery')}
          {activeTab === 'registry' && 'Milestone Gift Registry'}
          {activeTab === 'treasury' && (currentUser.role === 'parent' ? 'Family funds' : 'Shared plans')}
          {activeTab === 'godparents' && 'Godparent Registry'}
          {activeTab === 'settings' && 'Account settings'}
          {activeTab === 'messages' && (currentUser.role === 'parent' ? 'Family conversations' : 'My conversations')}
          {activeTab === 'landing' && 'Home'}
        </h1>
      </div>

      {activeTab !== 'landing' && <button 
        id="btn-back-to-landing"
        className="btn-secondary" 
        onClick={() => setActiveTab('landing')}
        style={{display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', borderRadius: '8px', fontSize: '0.9rem'}}
      >
        <svg className="nav-icon" style={{width: '18px', height: '18px', margin: 0}} viewBox="0 0 24 24">
          <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>
        </svg>
        <span>Home</span>
      </button>}
    </header>
  );
}
