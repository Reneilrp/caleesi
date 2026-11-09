export interface GodparentSettingsProps {
  activeGpSettingsSubTab: 'profile' | 'theme' | 'preference' | 'password';
  setActiveGpSettingsSubTab: (tab: 'profile' | 'theme' | 'preference' | 'password') => void;
  gpSettingsAvatarImg: string | null;
  setGpSettingsAvatarImg: (v: string | null) => void;
  gpSettingsName: string;
  setGpSettingsName: (v: string) => void;
  gpSettingsAge: string;
  setGpSettingsAge: (v: string) => void;
  gpSettingsBirthDate: string;
  setGpSettingsBirthDate: (v: string) => void;
  gpSettingsCurrentPassword: string;
  setGpSettingsCurrentPassword: (v: string) => void;
  gpSettingsNewPassword: string;
  setGpSettingsNewPassword: (v: string) => void;
  gpSettingsConfirmPassword: string;
  setGpSettingsConfirmPassword: (v: string) => void;
  gpSettingsTheme: string;
  setGpSettingsTheme: (v: string) => void;
  gpSettingsPrefDeposit: boolean;
  setGpSettingsPrefDeposit: (v: boolean) => void;
  gpSettingsPrefRegistry: boolean;
  setGpSettingsPrefRegistry: (v: boolean) => void;
  gpSettingsSuccessMsg: string;
  setGpSettingsSuccessMsg: (v: string) => void;
}

export function GodparentSettings({
  activeGpSettingsSubTab, setActiveGpSettingsSubTab,
  gpSettingsAvatarImg, setGpSettingsAvatarImg,
  gpSettingsName, setGpSettingsName,
  gpSettingsAge, setGpSettingsAge,
  gpSettingsBirthDate, setGpSettingsBirthDate,
  gpSettingsCurrentPassword, setGpSettingsCurrentPassword,
  gpSettingsNewPassword, setGpSettingsNewPassword,
  gpSettingsConfirmPassword, setGpSettingsConfirmPassword,
  gpSettingsTheme, setGpSettingsTheme,
  gpSettingsPrefDeposit, setGpSettingsPrefDeposit,
  gpSettingsPrefRegistry, setGpSettingsPrefRegistry,
  gpSettingsSuccessMsg, setGpSettingsSuccessMsg
}: GodparentSettingsProps) {
  const tabs = (['profile', 'theme', 'preference', 'password'] as const);
  const labels: Record<string, string> = {
    profile: '👤 Profile Details',
    theme: '🎨 Theme Style',
    preference: '⚙️ Preferences',
    password: '🔑 Security Password',
  };

  return (
    <div style={{display: 'flex', gap: '30px', width: '100%', alignItems: 'flex-start'}}>

      {/* Secondary Settings Sidebar */}
      <aside className="glass-panel" style={{width: '240px', flexShrink: 0, padding: '20px', display: 'flex', flexDirection: 'column', gap: '8px'}}>
        <div style={{fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px', paddingLeft: '8px'}}>Settings Panel</div>

        {tabs.map((tab) => (
          <button
            key={tab}
            className="btn-secondary"
            style={{width: '100%', justifyContent: 'flex-start', border: activeGpSettingsSubTab === tab ? '1px solid var(--border-color-active)' : '1px solid transparent', padding: '12px 16px', background: activeGpSettingsSubTab === tab ? 'rgba(255,255,255,0.03)' : 'transparent', color: activeGpSettingsSubTab === tab ? 'var(--accent-gold-light)' : 'var(--text-primary)'}}
            onClick={() => setActiveGpSettingsSubTab(tab)}
          >
            {labels[tab]}
          </button>
        ))}
      </aside>

      {/* Right Panel */}
      <div className="glass-panel" style={{flexGrow: 1, padding: '30px', minHeight: '420px'}}>
        {gpSettingsSuccessMsg && (
          <div style={{marginBottom: '20px', padding: '12px', borderRadius: '6px', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid var(--accent-emerald)', color: 'var(--accent-emerald-light)', fontWeight: 600, textAlign: 'center'}}>
            {gpSettingsSuccessMsg}
          </div>
        )}

        {/* 1st: Profile */}
        {activeGpSettingsSubTab === 'profile' && (
          <div>
            <h3 style={{fontSize: '1.4rem', fontFamily: 'var(--font-title)', color: 'var(--text-primary)', marginBottom: '8px'}}>👤 Profile &amp; Personal Details</h3>
            <p style={{fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '24px'}}>Manage your display name, birth date, and profile picture</p>

            {/* Avatar upload */}
            <div style={{display: 'flex', gap: '24px', alignItems: 'center', marginBottom: '24px'}}>
              <div className="avatar" style={{width: '80px', height: '80px', fontSize: '1.8rem', margin: 0, overflow: 'hidden', border: '2px solid var(--border-color-active)', background: 'var(--bg-input)'}}>
                {gpSettingsAvatarImg ? (
                  <img src={gpSettingsAvatarImg} style={{width: '100%', height: '100%', objectFit: 'cover'}} alt="Profile" />
                ) : (
                  'JL'
                )}
              </div>
              <div style={{display: 'flex', flexDirection: 'column', gap: '8px'}}>
                <span style={{fontSize: '0.85rem', color: 'var(--text-secondary)'}}>Your Profile Photo</span>
                <div style={{display: 'flex', alignItems: 'center', gap: '12px'}}>
                  <label className="btn-primary" style={{padding: '8px 16px', fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', height: '38px', whiteSpace: 'nowrap', margin: 0}}>
                    📷 Upload Picture
                    <input
                      type="file"
                      accept="image/*"
                      style={{display: 'none'}}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = (ev) => {
                            if (ev.target?.result) {
                              setGpSettingsAvatarImg(ev.target.result as string);
                              setGpSettingsSuccessMsg('Profile picture uploaded!');
                              setTimeout(() => setGpSettingsSuccessMsg(''), 2000);
                            }
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                  </label>
                  {gpSettingsAvatarImg && (
                    <button className="btn-secondary" style={{padding: '8px 12px', fontSize: '0.85rem', height: '38px'}}
                      onClick={() => {
                        setGpSettingsAvatarImg(null);
                        setGpSettingsSuccessMsg('Profile picture reset.');
                        setTimeout(() => setGpSettingsSuccessMsg(''), 1500);
                      }}
                    >Reset</button>
                  )}
                </div>
              </div>
            </div>

            <div style={{display: 'flex', flexDirection: 'column', gap: '20px'}}>
              <div className="form-group">
                <label>Full Display Name</label>
                <input type="text" className="form-input" value={gpSettingsName} onChange={(e) => setGpSettingsName(e.target.value)} />
              </div>
              <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px'}}>
                <div className="form-group">
                  <label>Age</label>
                  <input type="number" className="form-input" value={gpSettingsAge} onChange={(e) => setGpSettingsAge(e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Birth Date</label>
                  <input type="date" className="form-input" value={gpSettingsBirthDate} onChange={(e) => setGpSettingsBirthDate(e.target.value)} />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2nd: Theme */}
        {activeGpSettingsSubTab === 'theme' && (
          <div>
            <h3 style={{fontSize: '1.4rem', fontFamily: 'var(--font-title)', color: 'var(--text-primary)', marginBottom: '8px'}}>🎨 Theme Style Settings</h3>
            <p style={{fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '24px'}}>Personalize your vault interface color scheme</p>
            <div className="form-group" style={{maxWidth: '400px'}}>
              <label>Active Theme</label>
              <select className="form-select" value={gpSettingsTheme}
                onChange={(e) => {
                  setGpSettingsTheme(e.target.value);
                  const name = e.target.value === 'dark' ? 'Obsidian Abyss' : e.target.value === 'emerald' ? 'Emerald Jungle' : 'Royal Amber';
                  setGpSettingsSuccessMsg(`Theme changed to "${name}"`);
                  setTimeout(() => setGpSettingsSuccessMsg(''), 1500);
                }}
              >
                <option value="dark">Obsidian Abyss (Default)</option>
                <option value="emerald">Emerald Jungle</option>
                <option value="amber">Royal Amber</option>
              </select>
            </div>
          </div>
        )}

        {/* 3rd: Preferences */}
        {activeGpSettingsSubTab === 'preference' && (
          <div>
            <h3 style={{fontSize: '1.4rem', fontFamily: 'var(--font-title)', color: 'var(--text-primary)', marginBottom: '8px'}}>⚙️ Preferences &amp; Notifications</h3>
            <p style={{fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '24px'}}>Control how you receive updates from the vault</p>
            <div style={{display: 'flex', flexDirection: 'column', gap: '16px'}}>
              <label style={{display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem', cursor: 'pointer', color: 'var(--text-secondary)', fontFamily: 'var(--font-sans)', fontWeight: 'normal'}}>
                <input type="checkbox" checked={gpSettingsPrefDeposit} onChange={(e) => setGpSettingsPrefDeposit(e.target.checked)} style={{width: '16px', height: '16px', accentColor: 'var(--accent-gold)'}} />
                <span>Enable deposit confirmation notifications</span>
              </label>
              <label style={{display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem', cursor: 'pointer', color: 'var(--text-secondary)', fontFamily: 'var(--font-sans)', fontWeight: 'normal'}}>
                <input type="checkbox" checked={gpSettingsPrefRegistry} onChange={(e) => setGpSettingsPrefRegistry(e.target.checked)} style={{width: '16px', height: '16px', accentColor: 'var(--accent-gold)'}} />
                <span>Enable new Gift Registry item alerts</span>
              </label>
            </div>
          </div>
        )}

        {/* 4th: Password */}
        {activeGpSettingsSubTab === 'password' && (
          <div>
            <h3 style={{fontSize: '1.4rem', fontFamily: 'var(--font-title)', color: 'var(--text-primary)', marginBottom: '8px'}}>🔑 Change Security Password</h3>
            <p style={{fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '24px'}}>Update your godparent access credentials</p>
            <div style={{display: 'flex', flexDirection: 'column', gap: '20px'}}>
              <div className="form-group">
                <label>Current Password</label>
                <input type="password" className="form-input" placeholder="••••••••" value={gpSettingsCurrentPassword} onChange={(e) => setGpSettingsCurrentPassword(e.target.value)} />
              </div>
              <div className="form-group">
                <label>New Password</label>
                <input type="password" className="form-input" placeholder="Minimum 8 characters" value={gpSettingsNewPassword} onChange={(e) => setGpSettingsNewPassword(e.target.value)} />
              </div>
              <div className="form-group">
                <label>Confirm Password</label>
                <input type="password" className="form-input" placeholder="Confirm new password" value={gpSettingsConfirmPassword} onChange={(e) => setGpSettingsConfirmPassword(e.target.value)} />
              </div>
            </div>
            <button className="btn-primary" style={{marginTop: '24px', width: '100%', justifyContent: 'center', height: '44px'}}
              onClick={(e) => {
                e.preventDefault();
                if (gpSettingsNewPassword !== gpSettingsConfirmPassword) { alert('Passwords do not match.'); return; }
                if (gpSettingsNewPassword.length < 8) { alert('Password must be at least 8 characters.'); return; }
                setGpSettingsSuccessMsg('Password updated successfully!');
                setGpSettingsCurrentPassword('');
                setGpSettingsNewPassword('');
                setGpSettingsConfirmPassword('');
                setTimeout(() => setGpSettingsSuccessMsg(''), 2000);
              }}
            >
              Update Password
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
