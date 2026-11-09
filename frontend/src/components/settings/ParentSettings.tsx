import type { FormEvent } from 'react';
import type { CurrentUser, PaymentMethod } from '../../types';

export interface ParentSettingsProps {
  currentUser: CurrentUser;
  setCurrentUser: (user: CurrentUser | null) => void;
  activeSettingsSubTab: 'profile' | 'theme' | 'preference' | 'password' | 'gcash';
  setActiveSettingsSubTab: (tab: 'profile' | 'theme' | 'preference' | 'password' | 'gcash') => void;
  settingsAge: string;
  setSettingsAge: (v: string) => void;
  settingsBirthDate: string;
  setSettingsBirthDate: (v: string) => void;
  settingsAvatar: string;
  setSettingsAvatar: (v: string) => void;
  settingsAvatarImg: string | null;
  setSettingsAvatarImg: (v: string | null) => void;
  settingsCurrentPassword: string;
  setSettingsCurrentPassword: (v: string) => void;
  settingsNewPassword: string;
  setSettingsNewPassword: (v: string) => void;
  settingsConfirmPassword: string;
  setSettingsConfirmPassword: (v: string) => void;
  settingsTheme: string;
  setSettingsTheme: (v: string) => void;
  settingsPrefEmail: boolean;
  setSettingsPrefEmail: (v: boolean) => void;
  settingsPrefDigest: boolean;
  setSettingsPrefDigest: (v: boolean) => void;
  settingsPrefMilestones: boolean;
  setSettingsPrefMilestones: (v: boolean) => void;
  settingsSuccessMsg: string;
  setSettingsSuccessMsg: (v: string) => void;
  paymentMethods: PaymentMethod[];
  setPaymentMethods: (v: PaymentMethod[]) => void;
  newPmType: 'GCash' | 'Bank';
  setNewPmType: (v: 'GCash' | 'Bank') => void;
  newPmName: string;
  setNewPmName: (v: string) => void;
  newPmIdentifier: string;
  setNewPmIdentifier: (v: string) => void;
  newPmDetail: string;
  setNewPmDetail: (v: string) => void;
  showAddPaymentForm: boolean;
  setShowAddPaymentForm: (v: boolean) => void;
  handleAddPaymentMethod: (e: FormEvent) => void | Promise<void>;
  onRemovePaymentMethod: (id: number) => Promise<void>;
  onUpdateProfile: (name: string) => Promise<void>;
  onChangePassword: (currentPassword: string, password: string) => Promise<void>;
}

export function ParentSettings({
  currentUser, setCurrentUser,
  activeSettingsSubTab, setActiveSettingsSubTab,
  settingsAge, setSettingsAge,
  settingsBirthDate, setSettingsBirthDate,
  settingsAvatar, setSettingsAvatar,
  settingsAvatarImg, setSettingsAvatarImg,
  settingsCurrentPassword, setSettingsCurrentPassword,
  settingsNewPassword, setSettingsNewPassword,
  settingsConfirmPassword, setSettingsConfirmPassword,
  settingsTheme, setSettingsTheme,
  settingsPrefEmail, setSettingsPrefEmail,
  settingsPrefDigest, setSettingsPrefDigest,
  settingsPrefMilestones, setSettingsPrefMilestones,
  settingsSuccessMsg, setSettingsSuccessMsg,
  paymentMethods,
  newPmType, setNewPmType,
  newPmName, setNewPmName,
  newPmIdentifier, setNewPmIdentifier,
  newPmDetail, setNewPmDetail,
  showAddPaymentForm, setShowAddPaymentForm,
  handleAddPaymentMethod, onRemovePaymentMethod, onUpdateProfile, onChangePassword
}: ParentSettingsProps) {
  const subTabStyle = (tab: string) => ({
    width: '100%',
    justifyContent: 'flex-start' as const,
    border: activeSettingsSubTab === tab ? '1px solid var(--border-color-active)' : '1px solid transparent',
    padding: '12px 16px',
    background: activeSettingsSubTab === tab ? 'rgba(255,255,255,0.03)' : 'transparent',
    color: activeSettingsSubTab === tab ? 'var(--accent-gold-light)' : 'var(--text-primary)'
  });

  return (
    <div style={{display: 'flex', gap: '30px', width: '100%', alignItems: 'flex-start'}}>

      {/* Secondary Settings Sidebar MenuDrawer */}
      <aside className="glass-panel" style={{width: '240px', flexShrink: 0, padding: '20px', display: 'flex', flexDirection: 'column', gap: '8px'}}>
        <div style={{fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px', paddingLeft: '8px'}}>Settings Panel</div>

        <button className={`btn-secondary ${activeSettingsSubTab === 'profile' ? 'glass-panel-active' : ''}`} style={subTabStyle('profile')} onClick={() => setActiveSettingsSubTab('profile')}>
          👤 Profile Details
        </button>
        <button className={`btn-secondary ${activeSettingsSubTab === 'theme' ? 'glass-panel-active' : ''}`} style={subTabStyle('theme')} onClick={() => setActiveSettingsSubTab('theme')}>
          🎨 Theme Style
        </button>
        <button className={`btn-secondary ${activeSettingsSubTab === 'preference' ? 'glass-panel-active' : ''}`} style={subTabStyle('preference')} onClick={() => setActiveSettingsSubTab('preference')}>
          ⚙️ Preferences
        </button>
        <button className={`btn-secondary ${activeSettingsSubTab === 'password' ? 'glass-panel-active' : ''}`} style={subTabStyle('password')} onClick={() => setActiveSettingsSubTab('password')}>
          🔑 Security Password
        </button>
        <button className={`btn-secondary ${activeSettingsSubTab === 'gcash' ? 'glass-panel-active' : ''}`} style={subTabStyle('gcash')} onClick={() => setActiveSettingsSubTab('gcash')}>
          💳 GCash / Payment
        </button>
      </aside>

      {/* Right Details Panel Content */}
      <div className="glass-panel" style={{flexGrow: 1, padding: '30px', minHeight: '420px'}}>
        {settingsSuccessMsg && (
          <div style={{marginBottom: '20px', padding: '12px', borderRadius: '6px', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid var(--accent-emerald)', color: 'var(--accent-emerald-light)', fontWeight: 600, textAlign: 'center'}}>
            {settingsSuccessMsg}
          </div>
        )}

        {/* 1st Tab: Profile */}
        {activeSettingsSubTab === 'profile' && (
          <div>
            <h3 style={{fontSize: '1.4rem', fontFamily: 'var(--font-title)', color: 'var(--text-primary)', marginBottom: '8px'}}>👤 Profile &amp; Personal Details</h3>
            <p style={{fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '24px'}}>Manage display credentials and metadata variables</p>

            <div style={{display: 'flex', gap: '24px', alignItems: 'center', marginBottom: '24px'}}>
              <div className="avatar" style={{width: '80px', height: '80px', fontSize: '1.8rem', margin: 0, background: 'var(--accent-gold-gradient)', color: 'var(--text-primary)', position: 'relative', overflow: 'hidden', border: '2px solid var(--border-color-active)'}}>
                {settingsAvatarImg ? (
                  <img src={settingsAvatarImg} style={{width: '100%', height: '100%', objectFit: 'cover'}} alt="Profile" />
                ) : (
                  settingsAvatar
                )}
              </div>
              <div style={{display: 'flex', flexDirection: 'column', gap: '8px'}}>
                <span style={{fontSize: '0.85rem', color: 'var(--text-secondary)'}}>Profile photo / initials</span>
                <div style={{display: 'flex', alignItems: 'center', gap: '12px'}}>
                  <label className="btn-primary" style={{padding: '8px 16px', fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', height: '38px', whiteSpace: 'nowrap'}}>
                    📷 Upload Picture
                    <input
                      type="file"
                      accept="image/*"
                      style={{display: 'none'}}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = (event) => {
                            if (event.target?.result) {
                              setSettingsAvatarImg(event.target.result as string);
                              setSettingsSuccessMsg('Profile picture uploaded successfully!');
                              setTimeout(() => setSettingsSuccessMsg(''), 2000);
                            }
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                  </label>

                  {settingsAvatarImg && (
                    <button
                      className="btn-secondary"
                      style={{padding: '8px 12px', fontSize: '0.85rem', height: '38px'}}
                      onClick={() => {
                        setSettingsAvatarImg(null);
                        setSettingsSuccessMsg('Profile picture reset to initials.');
                        setTimeout(() => setSettingsSuccessMsg(''), 1500);
                      }}
                    >
                      Reset
                    </button>
                  )}

                  <input
                    type="text"
                    className="form-input"
                    style={{maxWidth: '70px', textAlign: 'center', height: '38px'}}
                    maxLength={2}
                    placeholder="Initials"
                    value={settingsAvatar}
                    onChange={(e) => setSettingsAvatar(e.target.value.toUpperCase())}
                  />
                </div>
              </div>
            </div>

            <div style={{display: 'flex', flexDirection: 'column', gap: '20px'}}>
              <div className="form-group">
                <label>Full Display Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={currentUser.name}
                  onChange={(e) => setCurrentUser({...currentUser, name: e.target.value})}
                />
              </div>
              <button type="button" className="btn-primary" style={{marginTop: '24px'}} onClick={() => void onUpdateProfile(currentUser.name)}>
                Save profile
              </button>
              <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px'}}>
                <div className="form-group">
                  <label>Age</label>
                  <input type="number" className="form-input" value={settingsAge} onChange={(e) => setSettingsAge(e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Birth Date</label>
                  <input type="date" className="form-input" value={settingsBirthDate} onChange={(e) => setSettingsBirthDate(e.target.value)} />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2nd Tab: Theme */}
        {activeSettingsSubTab === 'theme' && (
          <div>
            <h3 style={{fontSize: '1.4rem', fontFamily: 'var(--font-title)', color: 'var(--text-primary)', marginBottom: '8px'}}>🎨 Theme Style Settings</h3>
            <p style={{fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '24px'}}>Select a color scheme for the private vault interface</p>

            <div className="form-group" style={{maxWidth: '400px'}}>
              <label>Active Theme</label>
              <select
                className="form-select"
                value={settingsTheme}
                onChange={(e) => {
                  setSettingsTheme(e.target.value);
                  setSettingsSuccessMsg(`Theme changed to "${e.target.value === 'dark' ? 'Obsidian Abyss' : e.target.value === 'emerald' ? 'Emerald Jungle' : 'Royal Amber'}"`);
                  setTimeout(() => setSettingsSuccessMsg(''), 1500);
                }}
              >
                <option value="dark">Obsidian Abyss (Default)</option>
                <option value="emerald">Emerald Jungle</option>
                <option value="amber">Royal Amber</option>
              </select>
            </div>
          </div>
        )}

        {/* 3rd Tab: Preference */}
        {activeSettingsSubTab === 'preference' && (
          <div>
            <h3 style={{fontSize: '1.4rem', fontFamily: 'var(--font-title)', color: 'var(--text-primary)', marginBottom: '8px'}}>⚙️ Preferences &amp; Notifications</h3>
            <p style={{fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '24px'}}>Configure email alerts and weekly audit logs digests</p>

            <div style={{display: 'flex', flexDirection: 'column', gap: '16px'}}>
              <label style={{display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem', cursor: 'pointer', fontFamily: 'var(--font-sans)', fontWeight: 'normal', color: 'var(--text-secondary)'}}>
                <input type="checkbox" checked={settingsPrefEmail} onChange={(e) => setSettingsPrefEmail(e.target.checked)} style={{width: '16px', height: '16px', accentColor: 'var(--accent-gold)'}} />
                <span>Enable GCash contribution deposit push notifications</span>
              </label>
              <label style={{display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem', cursor: 'pointer', fontFamily: 'var(--font-sans)', fontWeight: 'normal', color: 'var(--text-secondary)'}}>
                <input type="checkbox" checked={settingsPrefDigest} onChange={(e) => setSettingsPrefDigest(e.target.checked)} style={{width: '16px', height: '16px', accentColor: 'var(--accent-gold)'}} />
                <span>Enable Weekly audit digest summaries</span>
              </label>
              <label style={{display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem', cursor: 'pointer', fontFamily: 'var(--font-sans)', fontWeight: 'normal', color: 'var(--text-secondary)'}}>
                <input type="checkbox" checked={settingsPrefMilestones} onChange={(e) => setSettingsPrefMilestones(e.target.checked)} style={{width: '16px', height: '16px', accentColor: 'var(--accent-gold)'}} />
                <span>Enable Anniversary reminders for milestones</span>
              </label>
            </div>
          </div>
        )}

        {/* 4th Tab: Password */}
        {activeSettingsSubTab === 'password' && (
          <div>
            <h3 style={{fontSize: '1.4rem', fontFamily: 'var(--font-title)', color: 'var(--text-primary)', marginBottom: '8px'}}>🔑 Change Security Password</h3>
            <p style={{fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '24px'}}>Establish a new access key for parent administration permissions</p>

            <div style={{display: 'flex', flexDirection: 'column', gap: '20px'}}>
              <div className="form-group">
                <label>Current Password</label>
                <input type="password" className="form-input" placeholder="••••••••" value={settingsCurrentPassword} onChange={(e) => setSettingsCurrentPassword(e.target.value)} />
              </div>
              <div className="form-group">
                <label>New Password</label>
                <input type="password" className="form-input" placeholder="Minimum 8 characters" value={settingsNewPassword} onChange={(e) => setSettingsNewPassword(e.target.value)} />
              </div>
              <div className="form-group">
                <label>Confirm Password</label>
                <input type="password" className="form-input" placeholder="Confirm new password" value={settingsConfirmPassword} onChange={(e) => setSettingsConfirmPassword(e.target.value)} />
              </div>
            </div>
            <button
              className="btn-primary"
              style={{marginTop: '24px', width: '100%', justifyContent: 'center', height: '44px'}}
              onClick={(e) => {
                e.preventDefault();
                if (settingsNewPassword !== settingsConfirmPassword || settingsNewPassword.length < 8) return;
                void onChangePassword(settingsCurrentPassword, settingsNewPassword).then(() => {
                  setSettingsCurrentPassword('');
                  setSettingsNewPassword('');
                  setSettingsConfirmPassword('');
                });
              }}
            >
              Update Password
            </button>
          </div>
        )}

        {/* 5th Tab: GCash */}
        {activeSettingsSubTab === 'gcash' && (
          <div>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px'}}>
              <div>
                <h3 style={{fontSize: '1.4rem', fontFamily: 'var(--font-title)', color: 'var(--text-primary)', margin: 0}}>💳 Payment Channels &amp; Deposit Setup</h3>
                <p style={{fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px'}}>Manage GCash and Bank Account transfer destinations for Godparent support gifts.</p>
              </div>
              <button
                id="btn-trigger-add-payment"
                className="btn-primary"
                onClick={() => setShowAddPaymentForm(true)}
                style={{whiteSpace: 'nowrap'}}
              >
                ➕ Add Payment Channel
              </button>
            </div>

            {/* Active payment methods list */}
            <div style={{marginBottom: '32px'}}>
              <h4 style={{fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '12px'}}>Active Support Channels</h4>
              <div className="table-responsive" style={{overflowX: 'auto'}}>
                <table style={{width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem'}}>
                  <thead>
                    <tr style={{borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)'}}>
                      <th style={{padding: '10px 12px'}}>Type / Provider</th>
                      <th style={{padding: '10px 12px'}}>Account Holder</th>
                      <th style={{padding: '10px 12px'}}>Account / Mobile No.</th>
                      <th style={{padding: '10px 12px', textAlign: 'right'}}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paymentMethods.map(pm => (
                      <tr key={pm.id} style={{borderBottom: '1px solid rgba(255,255,255,0.02)'}}>
                        <td style={{padding: '12px', fontWeight: 600}}>
                          {pm.type === 'GCash' ? '₱ GCash' : `🏦 ${pm.detail}`}
                        </td>
                        <td style={{padding: '12px', color: 'var(--text-secondary)'}}>{pm.name}</td>
                        <td style={{padding: '12px', color: 'var(--accent-gold-light)', fontWeight: 600}}>{pm.identifier}</td>
                        <td style={{padding: '12px', textAlign: 'right'}}>
                          <button
                            className="btn-secondary"
                            style={{padding: '4px 8px', fontSize: '0.75rem', borderColor: 'rgba(201, 87, 72, 0.2)', color: 'var(--accent-crimson-light)'}}
                            disabled={paymentMethods.length <= 1}
                            onClick={() => {
                              void onRemovePaymentMethod(pm.id).then(() => {
                                setSettingsSuccessMsg('Payment method removed.');
                                setTimeout(() => setSettingsSuccessMsg(''), 1500);
                              });
                            }}
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Add new payment channel form Modal Popup */}
            {showAddPaymentForm && (
              <div className="modal-overlay">
                <div className="modal-content glass-panel" style={{maxWidth: '500px', width: '90%', padding: '30px', position: 'relative', margin: '0 auto'}}>
                  <button
                    id="btn-close-payment-modal"
                    className="modal-close-btn"
                    onClick={() => setShowAddPaymentForm(false)}
                    style={{position: 'absolute', top: '16px', right: '16px', background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '1.2rem'}}
                  >
                    ✕
                  </button>

                  <h3 className="panel-title" style={{marginBottom: '6px', fontSize: '1.4rem'}}>➕ Add Support Payment Channel</h3>
                  <p style={{fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '20px'}}>Register a new GCash wallet or Bank Account recipient details</p>

                  <form onSubmit={event => void handleAddPaymentMethod(event)}>
                    <div className="form-group">
                      <label>Payment Channel Type</label>
                      <select
                        className="form-select"
                        value={newPmType}
                        onChange={(e) => {
                          setNewPmType(e.target.value as 'GCash' | 'Bank');
                          if (e.target.value === 'GCash') setNewPmIdentifier('');
                        }}
                      >
                        <option value="GCash">GCash E-Wallet</option>
                        <option value="Bank">Bank Transfer</option>
                      </select>
                    </div>

                    <div className="form-group" style={{marginTop: '16px'}}>
                      <label>Account Holder Name</label>
                      <input type="text" className="form-input" placeholder="e.g. Daenerys Targaryen" value={newPmName} onChange={(e) => setNewPmName(e.target.value)} required />
                    </div>

                    {newPmType === 'Bank' && (
                      <div className="form-group" style={{marginTop: '16px'}}>
                        <label>Bank Name / Provider</label>
                        <select className="form-select" value={newPmDetail} onChange={(e) => setNewPmDetail(e.target.value)}>
                          <option value="Bank of the Philippine Islands (BPI)">Bank of the Philippine Islands (BPI)</option>
                          <option value="Banco de Oro (BDO)">Banco de Oro (BDO)</option>
                          <option value="Metrobank">Metrobank</option>
                          <option value="UnionBank of the Philippines">UnionBank of the Philippines</option>
                          <option value="GCash Bank Link">GCash Bank Link</option>
                        </select>
                      </div>
                    )}

                    <div className="form-group" style={{marginTop: '16px'}}>
                      <label>{newPmType === 'GCash' ? 'GCash Mobile Number' : 'Bank Account Number'}</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder={newPmType === 'GCash' ? 'e.g. 0917-123-4567' : 'e.g. 1234-5678-9012'}
                        value={newPmIdentifier}
                        onChange={(e) => setNewPmIdentifier(e.target.value)}
                        required
                      />
                    </div>

                    <button type="submit" className="btn-primary" style={{marginTop: '24px', width: '100%', justifyContent: 'center', height: '48px'}}>
                      Save Payment Channel
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

    </div>
  );
}
