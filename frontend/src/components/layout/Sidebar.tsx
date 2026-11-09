import type { AppTab, CurrentUser } from '../../types';

interface SidebarProps {
  currentUser: CurrentUser;
  activeTab: string;
  setActiveTab: (tab: AppTab) => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (collapsed: boolean) => void;
  settingsAvatarImg: string | null;
  settingsAvatar: string;
  gpSettingsAvatarImg: string | null;
  onLogout: () => Promise<void>;
}

export function Sidebar({
  currentUser,
  activeTab,
  setActiveTab,
  sidebarCollapsed,
  setSidebarCollapsed,
  settingsAvatarImg,
  settingsAvatar,
  gpSettingsAvatarImg,
  onLogout
}: SidebarProps) {
  return (
    <aside className={`sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
      <div 
        className="brand-section" 
        style={{
          display: 'flex', 
          flexDirection: sidebarCollapsed ? 'column' : 'row',
          justifyContent: sidebarCollapsed ? 'center' : 'space-between', 
          alignItems: 'center', 
          width: '100%',
          gap: sidebarCollapsed ? '16px' : '0px'
        }}
      >
        <div style={{display: 'flex', alignItems: 'center', gap: '12px'}}>
          <svg className="brand-icon" viewBox="0 0 24 24" width="32" height="32">
            <path d="M12 2C6.48 2 2 6.48 2 12c0 2.85 1.2 5.41 3.12 7.25l1.63-1.63C5.69 16.27 5 14.21 5 12c0-3.87 3.13-7 7-7s7 3.13 7 7c0 2.21-.69 4.27-1.75 5.62l1.63 1.63C20.8 17.41 22 14.85 22 12c0-5.52-4.48-10-10-10zm0 5c-2.76 0-5 2.24-5 5 0 1.22.44 2.33 1.17 3.2l1.42-1.42C9.22 13.23 9 12.64 9 12c0-1.66 1.34-3 3-3s3 1.34 3 3c0 .64-.22 1.23-.59 1.78l1.42 1.42c.73-.87 1.17-1.98 1.17-3.2 0-2.76-2.24-5-5-5zm0 4c-.55 0-1 .45-1 1 0 .21.07.41.18.57l.82-.82c0-.41.34-.75.75-.75.25 0 .48.1.65.26l.82-.82c-.37-.28-.88-.44-1.47-.44zM12 16c-1.1 0-2-.9-2-2 0-.38.11-.73.29-1.03l-1.42-1.42c-.54.67-.87 1.51-.87 2.45 0 2.21 1.79 4 4 4s4-1.79 4-4c0-.94-.33-1.78-.87-2.45l-1.42 1.42c.18.3.29.65.29 1.03 0 1.1-.9 2-2 2z" />
          </svg>
          {!sidebarCollapsed && <span className="brand-logo">Caleesi</span>}
        </div>
        <button 
          id="btn-sidebar-toggle"
          className="sidebar-toggle-btn" 
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          title={sidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
          style={{marginLeft: '0px'}}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            {sidebarCollapsed 
              ? <path d="M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6-1.41-1.41z"/>
              : <path d="M15.41 16.59L10.83 12l4.58-4.59L14 6l-6 6 6 6 1.41-1.41z"/>
            }
          </svg>
        </button>
      </div>

      <ul className="nav-links">
        <li
          id="nav-btn-home"
          className={`nav-item ${activeTab === 'landing' ? 'active' : ''}`}
          onClick={() => setActiveTab('landing')}
          onKeyDown={event => {
            if (event.key === 'Enter' || event.key === ' ') setActiveTab('landing');
          }}
          role="button"
          tabIndex={0}
          aria-current={activeTab === 'landing' ? 'page' : undefined}
        >
          <span className="nav-icon" aria-hidden="true">⌂</span>
          <span className="nav-text-label">Home</span>
        </li>
        
        {currentUser.role === 'parent' && (
          <li 
            id="nav-btn-dashboard"
            className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
            onKeyDown={event => {
              if (event.key === 'Enter' || event.key === ' ') setActiveTab('dashboard');
            }}
            role="button"
            tabIndex={0}
            aria-current={activeTab === 'dashboard' ? 'page' : undefined}
          >
            <svg className="nav-icon" viewBox="0 0 24 24">
              <path d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z"/>
            </svg>
            <span className="nav-text-label">Parent Dashboard</span>
          </li>
        )}

        <li
          id="nav-btn-messages"
          className={`nav-item ${activeTab === 'messages' ? 'active' : ''}`}
          onClick={() => setActiveTab('messages')}
          onKeyDown={event => {
            if (event.key === 'Enter' || event.key === ' ') setActiveTab('messages');
          }}
          role="button"
          tabIndex={0}
          aria-current={activeTab === 'messages' ? 'page' : undefined}
        >
          <span className="nav-icon" aria-hidden="true">💬</span>
          <span className="nav-text-label">{currentUser.role === 'parent' ? 'Family conversations' : 'My conversations'}</span>
        </li>

        <li 
          id="nav-btn-capsule"
          className={`nav-item ${activeTab === 'capsule' ? 'active' : ''}`}
          onClick={() => setActiveTab('capsule')}
          onKeyDown={event => {
            if (event.key === 'Enter' || event.key === ' ') setActiveTab('capsule');
          }}
          role="button"
          tabIndex={0}
          aria-current={activeTab === 'capsule' ? 'page' : undefined}
        >
          <svg className="nav-icon" viewBox="0 0 24 24">
            <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/>
          </svg>
          <span className="nav-text-label">{currentUser.role === 'parent' ? 'Memories' : 'Family Circle'}</span>
        </li>

        <li 
          id="nav-btn-registry"
          className={`nav-item ${activeTab === 'registry' ? 'active' : ''}`}
          onClick={() => setActiveTab('registry')}
          onKeyDown={event => {
            if (event.key === 'Enter' || event.key === ' ') setActiveTab('registry');
          }}
          role="button"
          tabIndex={0}
          aria-current={activeTab === 'registry' ? 'page' : undefined}
        >
          <svg className="nav-icon" viewBox="0 0 24 24">
            <path d="M20 6h-4V4c0-1.11-.89-2-2-2h-4c-1.11 0-2 .89-2 2v2H4c-1.11 0-1.99.89-1.99 2L2 19c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-6 0h-4V4h4v2z"/>
          </svg>
          <span className="nav-text-label">Milestone Registry</span>
        </li>

        <li 
          id="nav-btn-treasury"
          className={`nav-item ${activeTab === 'treasury' ? 'active' : ''}`}
          onClick={() => setActiveTab('treasury')}
          onKeyDown={event => {
            if (event.key === 'Enter' || event.key === ' ') setActiveTab('treasury');
          }}
          role="button"
          tabIndex={0}
          aria-current={activeTab === 'treasury' ? 'page' : undefined}
        >
          <svg className="nav-icon" viewBox="0 0 24 24">
            <path d="M21 18v1c0 1.1-.9 2-2-2H5c-1.11 0-2-.9-2-2V5c0-1.1.89-2 2-2h14c1.1 0 2 .9 2 2v1h-9c-1.11 0-2 .9-2 2v8c0 1.1.89 2 2 2h9zm-9-2h10V8H12v8zm4-2.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/>
          </svg>
          <span className="nav-text-label">{currentUser.role === 'parent' ? 'Family funds' : 'Shared plans'}</span>
        </li>

        {currentUser.role === 'parent' && (
          <li 
            id="nav-btn-godparents"
            className={`nav-item ${activeTab === 'godparents' ? 'active' : ''}`}
            onClick={() => setActiveTab('godparents')}
            onKeyDown={event => {
              if (event.key === 'Enter' || event.key === ' ') setActiveTab('godparents');
            }}
            role="button"
            tabIndex={0}
            aria-current={activeTab === 'godparents' ? 'page' : undefined}
          >
            <svg className="nav-icon" viewBox="0 0 24 24">
              <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
            </svg>
            <span className="nav-text-label">Godparents</span>
          </li>
        )}
      </ul>

      <div className="sidebar-footer">
        {!sidebarCollapsed ? (
          /* Expanded Footer Layout */
          <div className="profile-container-expanded">
            <div className="profile-left-expanded">
              <div className="avatar">
                {currentUser.role === 'parent' && settingsAvatarImg ? (
                  <img src={settingsAvatarImg} style={{width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover'}} alt="Profile" />
                ) : currentUser.role === 'godparent' && gpSettingsAvatarImg ? (
                  <img src={gpSettingsAvatarImg} style={{width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover'}} alt="Profile" />
                ) : (
                  currentUser.role === 'parent' ? settingsAvatar : 'JL'
                )}
              </div>
              <div className="user-info">
                <span className="username">{currentUser.role === 'parent' ? 'Daenerys T.' : 'James L.'}</span>
                <span className="user-role">{currentUser.role === 'parent' ? 'Parent' : 'Godparent'}</span>
              </div>
            </div>
            <div className="profile-actions-expanded">
              <button 
                id="btn-profile-settings-exp"
                className="profile-action-icon-btn" 
                onClick={() => setActiveTab('settings')}
                title="Settings"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19.43 12.98c.04-.32.07-.64.07-.98s-.03-.66-.07-.98l2.11-1.65c.19-.15.24-.42.12-.64l-2-3.46c-.12-.22-.39-.3-.61-.22l-2.49 1c-.52-.4-1.08-.73-1.69-.98l-.38-2.65C14.46 2.18 14.25 2 14 2h-4c-.25 0-.46.18-.49.42l-.38 2.65c-.61.25-1.17.59-1.69.98l-2.49-1c-.23-.09-.49 0-.61.22l-2 3.46c-.13.22-.07.49-.12-.64l2.11 1.65c-.04.32-.07.65-.07.98s.03.66.07.98l-2.11 1.65c-.19.15-.24.42-.12.64l2 3.46c.12.22.39.3.61.22l2.49-1c.52.4 1.08.73 1.69.98l.38 2.65c.03.24.24.42.49.42h4c.25 0 .46-.18.49-.42l.38-2.65c.61-.25 1.17-.59 1.69-.98l2.49 1c.23.09.49 0 .61-.22l2-3.46c.12-.22.07-.49-.12-.64l-2.11-1.65zM12 15.5c-1.93 0-3-1.57-3-3s1.57-3 3-3 3 1.57 3 3-1.57 3-3 3z"/>
                </svg>
              </button>
              <button 
                id="btn-profile-logout-exp"
                className="profile-action-icon-btn logout-btn" 
                onClick={() => void onLogout()}
                title="Logout"
              >
                {/* Leave Door Icon */}
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M14.08 15.59L15.5 17l5-5-5-5-1.42 1.41L16.67 11H8v2h8.67l-2.59 2.59zM19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2v-4h-2v4H5V5h14v4h2V5c0-1.1-.9-2-2-2z"/>
                </svg>
              </button>
            </div>
          </div>
        ) : (
          /* Collapsed Footer Layout (Logout, Settings at the top of Profile Picture) */
          <div className="profile-container-collapsed">
            <div className="profile-actions-collapsed">
              <button 
                id="btn-profile-logout-col"
                className="profile-action-icon-btn logout-btn" 
                onClick={() => void onLogout()}
                title="Logout"
              >
                {/* Leave Door Icon */}
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M14.08 15.59L15.5 17l5-5-5-5-1.42 1.41L16.67 11H8v2h8.67l-2.59 2.59zM19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2v-4h-2v4H5V5h14v4h2V5c0-1.1-.9-2-2-2z"/>
                </svg>
              </button>
              <button 
                id="btn-profile-settings-col"
                className="profile-action-icon-btn" 
                onClick={() => setActiveTab('settings')}
                title="Settings"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19.43 12.98c.04-.32.07-.64.07-.98s-.03-.66-.07-.98l2.11-1.65c.19-.15.24-.42.12-.64l-2-3.46c-.12-.22-.39-.3-.61-.22l-2.49 1c-.52-.4-1.08-.73-1.69-.98l-.38-2.65C14.46 2.18 14.25 2 14 2h-4c-.25 0-.46.18-.49.42l-.38 2.65c-.61.25-1.17.59-1.69.98l-2.49-1c-.23-.09-.49 0-.61.22l-2 3.46c-.13.22-.07.49-.12-.64l2.11 1.65c-.04.32-.07.65-.07.98s.03.66.07.98l-2.11 1.65c-.19.15-.24.42-.12.64l2 3.46c.12.22.39.3.61.22l2.49-1c.52.4 1.08.73 1.69.98l.38 2.65c.03.24.24.42.49.42h4c.25 0 .46-.18.49-.42l.38-2.65c.61-.25 1.17-.59 1.69-.98l2.49 1c.23.09.49 0 .61-.22l2-3.46c.12-.22.07-.49-.12-.64l-2.11-1.65zM12 15.5c-1.93 0-3-1.57-3-3s1.57-3 3-3 3 1.57 3 3-1.57 3-3 3z"/>
                </svg>
              </button>
            </div>
            <div className="avatar" style={{margin: 0}}>
              {currentUser.role === 'parent' && settingsAvatarImg ? (
                <img src={settingsAvatarImg} style={{width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover'}} alt="Profile" />
              ) : currentUser.role === 'godparent' && gpSettingsAvatarImg ? (
                <img src={gpSettingsAvatarImg} style={{width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover'}} alt="Profile" />
              ) : (
                currentUser.role === 'parent' ? settingsAvatar : 'JL'
              )}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
