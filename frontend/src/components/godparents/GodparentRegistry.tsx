import type { FormEvent } from 'react';
import type { Godparent, Transaction } from '../../types';

export interface GodparentRegistryProps {
  godparents: Godparent[];
  transactions: Transaction[];
  showAddGpForm: boolean;
  setShowAddGpForm: (v: boolean) => void;
  selectedGodparentDetails: Godparent | null;
  setSelectedGodparentDetails: (gp: Godparent | null) => void;
  gpName: string;
  setGpName: (v: string) => void;
  gpEmail: string;
  setGpEmail: (v: string) => void;
  gpPassword: string;
  setGpPassword: (v: string) => void;
  gpRole: 'Godfather' | 'Godmother';
  setGpRole: (v: 'Godfather' | 'Godmother') => void;
  gpLoading: boolean;
  gpSuccessMsg: string;
  setGpSuccessMsg: (v: string) => void;
  gpAvatarImg: string | null;
  setGpAvatarImg: (v: string | null) => void;
  handleCreateGodparent: (e: FormEvent) => void;
}

export function GodparentRegistry({
  godparents, transactions,
  showAddGpForm, setShowAddGpForm,
  selectedGodparentDetails, setSelectedGodparentDetails,
  gpName, setGpName, gpEmail, setGpEmail,
  gpPassword, setGpPassword, gpRole, setGpRole,
  gpLoading, gpSuccessMsg, setGpSuccessMsg,
  gpAvatarImg, setGpAvatarImg,
  handleCreateGodparent
}: GodparentRegistryProps) {
  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: '30px'}}>

      {/* Active Godparents Registry Table */}
      <div className="glass-panel" style={{padding: '30px', overflowX: 'auto'}}>
        <div className="panel-header" style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px'}}>
          <h2 className="panel-title" style={{margin: 0}}>
            👥 Active Godparents Registry
          </h2>
          <button
            id="btn-trigger-add-gp"
            className="btn-primary"
            onClick={() => {
              setGpSuccessMsg('');
              setShowAddGpForm(true);
            }}
          >
            ➕ Link Godparent
          </button>
        </div>

        <table className="treasury-table">
          <thead>
            <tr>
              <th>Godparent</th>
              <th>Email Address</th>
              <th>Role Link</th>
              <th>Total Deposited</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {godparents.map(gp => (
              <tr key={gp.id}>
                <td>
                  <div style={{display: 'flex', alignItems: 'center', gap: '12px'}}>
                    <div className="avatar" style={{width: '36px', height: '36px', fontSize: '0.85rem', margin: 0, overflow: 'hidden'}}>
                      {gp.avatarImg ? (
                        <img src={gp.avatarImg} style={{width: '100%', height: '100%', objectFit: 'cover'}} alt="avatar" />
                      ) : (
                        gp.avatar
                      )}
                    </div>
                    <strong>{gp.name}</strong>
                  </div>
                </td>
                <td style={{fontFamily: 'var(--font-mono)', fontSize: '0.85rem', color: 'var(--text-secondary)'}}>{gp.email}</td>
                <td>
                  <span className={`dragon-status-badge ${gp.role === 'Godfather' ? 'active' : 'hunting'}`} style={{textTransform: 'uppercase', fontSize: '0.75rem'}}>
                    {gp.role}
                  </span>
                </td>
                <td>
                  <strong style={{color: 'var(--accent-emerald-light)'}}>{gp.contributions}</strong>
                </td>
                <td>
                  <button
                    className="btn-secondary"
                    style={{padding: '6px 12px', fontSize: '0.8rem'}}
                    onClick={() => setSelectedGodparentDetails(gp)}
                  >
                    View Details
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Creator Form Modal Overlay */}
      {showAddGpForm && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel" style={{maxWidth: '500px', width: '90%', padding: '30px', position: 'relative', margin: '0 auto'}}>
            <button
              id="btn-close-gp-modal"
              className="modal-close-btn"
              onClick={() => setShowAddGpForm(false)}
              style={{position: 'absolute', top: '16px', right: '16px', background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '1.2rem'}}
            >
              ✕
            </button>

            <h3 className="panel-title" style={{marginBottom: '6px', fontSize: '1.4rem'}}>🤝 Link Family Godparent</h3>
            <p style={{fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '20px'}}>Establish secure credentials for godfather/mother accounts</p>

            <form onSubmit={handleCreateGodparent}>
              <div className="form-group">
                <label htmlFor="gp-name">Full Name</label>
                <input
                  id="gp-name"
                  type="text"
                  className="form-input"
                  placeholder="e.g. James Lannister..."
                  value={gpName}
                  onChange={(e) => setGpName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group" style={{marginTop: '16px'}}>
                <label htmlFor="gp-email">Email Address</label>
                <input
                  id="gp-email"
                  type="email"
                  className="form-input"
                  placeholder="e.g. james@casterly.com..."
                  value={gpEmail}
                  onChange={(e) => setGpEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-group" style={{marginTop: '16px'}}>
                <label htmlFor="gp-password">Temporary Access Key</label>
                <input
                  id="gp-password"
                  type="password"
                  className="form-input"
                  placeholder="Minimum 8 characters..."
                  value={gpPassword}
                  onChange={(e) => setGpPassword(e.target.value)}
                  required
                />
              </div>

              <div className="form-group" style={{marginTop: '16px'}}>
                <label>Profile Picture (Optional)</label>
                <div style={{display: 'flex', alignItems: 'center', gap: '16px'}}>
                  <div className="avatar" style={{width: '48px', height: '48px', fontSize: '1.1rem', margin: 0, overflow: 'hidden', border: '1px solid var(--border-color)', background: 'var(--bg-input)'}}>
                    {gpAvatarImg ? (
                      <img src={gpAvatarImg} style={{width: '100%', height: '100%', objectFit: 'cover'}} alt="Preview" />
                    ) : (
                      '📷'
                    )}
                  </div>
                  <label className="btn-secondary" style={{padding: '8px 12px', fontSize: '0.85rem', cursor: 'pointer', margin: 0}}>
                    Choose Photo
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
                              setGpAvatarImg(event.target.result as string);
                            }
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                  </label>
                  {gpAvatarImg && (
                    <button
                      type="button"
                      className="btn-secondary"
                      style={{padding: '8px 12px', fontSize: '0.85rem', borderColor: 'rgba(201, 87, 72, 0.2)', color: 'var(--accent-crimson-light)'}}
                      onClick={() => setGpAvatarImg(null)}
                    >
                      Reset
                    </button>
                  )}
                </div>
              </div>

              <div className="form-group" style={{marginTop: '16px'}}>
                <label htmlFor="gp-role">Role</label>
                <select
                  id="gp-role"
                  className="form-select"
                  value={gpRole}
                  onChange={(e) => setGpRole(e.target.value as 'Godfather' | 'Godmother')}
                >
                  <option value="Godfather">Godfather</option>
                  <option value="Godmother">Godmother</option>
                </select>
              </div>

              <button
                id="btn-register-gp"
                type="submit"
                className="btn-primary"
                style={{width: '100%', justifyContent: 'center', height: '48px', marginTop: '24px'}}
                disabled={gpLoading}
              >
                {gpLoading ? 'Registering...' : 'Establish Godparent Account'}
              </button>
            </form>

            {gpSuccessMsg && (
              <div style={{marginTop: '20px', padding: '12px', borderRadius: '6px', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid var(--accent-emerald)', color: 'var(--accent-emerald-light)', fontWeight: 600, textAlign: 'center'}}>
                {gpSuccessMsg}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Godparent Detailed Info Modal */}
      {selectedGodparentDetails && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel" style={{maxWidth: '650px', width: '90%', padding: '30px', position: 'relative', margin: '0 auto'}}>
            <button
              id="btn-close-details-modal"
              className="modal-close-btn"
              onClick={() => setSelectedGodparentDetails(null)}
              style={{position: 'absolute', top: '16px', right: '16px', background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '1.2rem'}}
            >
              ✕
            </button>

            <div style={{display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '24px', borderBottom: '1px solid var(--border-color)', paddingBottom: '20px'}}>
              <div className="avatar" style={{width: '64px', height: '64px', fontSize: '1.4rem', margin: 0, overflow: 'hidden'}}>
                {selectedGodparentDetails.avatarImg ? (
                  <img src={selectedGodparentDetails.avatarImg} style={{width: '100%', height: '100%', objectFit: 'cover'}} alt="avatar" />
                ) : (
                  selectedGodparentDetails.avatar
                )}
              </div>
              <div>
                <h3 className="panel-title" style={{fontSize: '1.6rem', margin: 0}}>{selectedGodparentDetails.name}</h3>
                <span className={`dragon-status-badge ${selectedGodparentDetails.role === 'Godfather' ? 'active' : 'hunting'}`} style={{textTransform: 'uppercase', display: 'inline-block', marginTop: '6px', fontSize: '0.8rem'}}>
                  {selectedGodparentDetails.role}
                </span>
              </div>
            </div>

            <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '24px'}}>
              <div style={{background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', padding: '16px', borderRadius: '8px'}}>
                <span style={{fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase', display: 'block', marginBottom: '4px'}}>Email Address</span>
                <strong style={{fontFamily: 'var(--font-mono)', fontSize: '0.9rem'}}>{selectedGodparentDetails.email}</strong>
              </div>
              <div style={{background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', padding: '16px', borderRadius: '8px'}}>
                <span style={{fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase', display: 'block', marginBottom: '4px'}}>Assigned Age / Era</span>
                <strong>{selectedGodparentDetails.name.includes('James') ? '34 Years Old' : '29 Years Old'}</strong>
              </div>
            </div>

            <div style={{marginBottom: '24px'}}>
              <h4 style={{fontSize: '1rem', color: 'var(--text-primary)', marginBottom: '8px'}}>Bio &amp; Relation Notes</h4>
              <p style={{fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.6'}}>
                {selectedGodparentDetails.name.includes('James')
                  ? "James is Caleesi's Godfather. As a trusted childhood guide, he contributes actively to Caleesi's secondary schooling fund and daily clothing allocations in complete financial transparency."
                  : "Lyanna is Caleesi's Godmother. She actively coordinates holiday memory logs, milestone gifts, and sponsors Caleesi's annual birthday celebrations."
                }
              </p>
            </div>

            <div>
              <h4 style={{fontSize: '1rem', color: 'var(--text-primary)', marginBottom: '12px', display: 'flex', justifyContent: 'space-between'}}>
                <span>📜 Contribution Audit Trail</span>
                <span style={{color: 'var(--accent-emerald-light)'}}>
                  Total: ₱{transactions
                    .filter(t => t.user === selectedGodparentDetails.name && t.type === 'contribution')
                    .reduce((sum, t) => sum + t.amount, 0)
                    .toLocaleString()}
                </span>
              </h4>

              <div style={{maxHeight: '180px', overflowY: 'auto', border: '1px solid var(--border-color)', borderRadius: '8px'}}>
                <table className="treasury-table" style={{margin: 0, fontSize: '0.85rem'}}>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Fund Pool</th>
                      <th>Description</th>
                      <th>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.filter(t => t.user === selectedGodparentDetails.name && t.type === 'contribution').length === 0 ? (
                      <tr>
                        <td colSpan={4} style={{textAlign: 'center', color: 'var(--text-muted)'}}>No contribution logs found.</td>
                      </tr>
                    ) : (
                      transactions
                        .filter(t => t.user === selectedGodparentDetails.name && t.type === 'contribution')
                        .map(t => (
                          <tr key={t.id}>
                            <td style={{fontFamily: 'var(--font-mono)'}}>{t.date}</td>
                            <td><span className="tag-item" style={{fontSize: '0.75rem', background: 'rgba(255,255,255,0.02)'}}>{t.fund}</span></td>
                            <td style={{color: 'var(--text-secondary)'}}>{t.description}</td>
                            <td style={{color: 'var(--accent-emerald-light)', fontWeight: 600}}>+₱{t.amount.toLocaleString()}</td>
                          </tr>
                        ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
