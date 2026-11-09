import type { FormEvent } from 'react';
import type { Gift, CurrentUser } from '../../types';

export interface GiftRegistryProps {
  currentUser: CurrentUser;
  gifts: Gift[];
  showAddRegistryForm: boolean;
  setShowAddRegistryForm: (v: boolean) => void;
  newGiftName: string;
  setNewGiftName: (v: string) => void;
  newGiftPrice: string;
  setNewGiftPrice: (v: string) => void;
  newGiftLink: string;
  setNewGiftLink: (v: string) => void;
  newGiftEvent: string;
  setNewGiftEvent: (v: string) => void;
  handleAddGift: (e: FormEvent) => void | Promise<void>;
  handleClaimGift: (id: number) => void | Promise<void>;
}

export function GiftRegistry({
  currentUser, gifts,
  showAddRegistryForm, setShowAddRegistryForm,
  newGiftName, setNewGiftName,
  newGiftPrice, setNewGiftPrice,
  newGiftLink, setNewGiftLink,
  newGiftEvent, setNewGiftEvent,
  handleAddGift, handleClaimGift
}: GiftRegistryProps) {
  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: '30px'}}>

      {/* Registry Items Table */}
      <div className="glass-panel" style={{padding: '30px', overflowX: 'auto'}}>
        <div className="panel-header" style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px'}}>
          <div>
            <h2 className="panel-title" style={{margin: 0}}>🎁 Milestone Gift Registry</h2>
            <p style={{fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px'}}>Claim event gifts or contribute custom amounts to upcoming event funds.</p>
          </div>
          {currentUser.role === 'parent' && (
            <button
              id="btn-trigger-add-gift"
              className="btn-primary"
              onClick={() => setShowAddRegistryForm(true)}
            >
              ➕ Add Registry Item
            </button>
          )}
        </div>

        <table className="treasury-table">
          <thead>
            <tr>
              <th>Item Name</th>
              <th>Milestone Event</th>
              <th>Estimated Price</th>
              <th>Store Link</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {gifts.map(gift => (
              <tr key={gift.id}>
                <td><strong>{gift.name}</strong></td>
                <td>
                  <span className="tag-item" style={{background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)'}}>{gift.event}</span>
                </td>
                <td style={{fontWeight: 600, color: 'var(--accent-gold-light)'}}>₱{gift.price.toLocaleString()}</td>
                <td>
                  <a href={gift.link} target="_blank" rel="noopener noreferrer" style={{color: 'var(--accent-purple-light)', textDecoration: 'underline', fontSize: '0.85rem'}}>
                    View Store Page
                  </a>
                </td>
                <td>
                  <span className={`dragon-status-badge ${gift.status === 'Claimed' ? 'active' : 'hunting'}`} style={{textTransform: 'uppercase', fontSize: '0.75rem'}}>
                    {gift.status}
                  </span>
                  {gift.claimedBy && (
                    <span style={{fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginTop: '2px'}}>
                      Pledged by: {gift.claimedBy}
                    </span>
                  )}
                </td>
                <td>
                  {gift.status === 'Unassigned' && currentUser.role === 'godparent' ? (
                    <button
                      className="btn-primary"
                      style={{padding: '6px 12px', fontSize: '0.8rem'}}
                      onClick={() => handleClaimGift(gift.id)}
                    >
                      Pledge &amp; Claim
                    </button>
                  ) : (
                    <span style={{fontSize: '0.85rem', color: 'var(--text-muted)'}}>—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Registry Item Modal Popup Overlay */}
      {showAddRegistryForm && currentUser.role === 'parent' && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel" style={{maxWidth: '500px', width: '90%', padding: '30px', position: 'relative', margin: '0 auto'}}>
            <button
              id="btn-close-gift-modal"
              className="modal-close-btn"
              onClick={() => setShowAddRegistryForm(false)}
              style={{position: 'absolute', top: '16px', right: '16px', background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '1.2rem'}}
            >
              ✕
            </button>

            <h3 className="panel-title" style={{marginBottom: '6px', fontSize: '1.4rem'}}>➕ Add Registry Item</h3>
            <p style={{fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '20px'}}>Post a new milestone support request for godparent pledges</p>

            <form onSubmit={event => void handleAddGift(event)}>
              <div className="form-group">
                <label htmlFor="gift-name">Item Name</label>
                <input
                  id="gift-name"
                  type="text"
                  className="form-input"
                  placeholder="e.g. Convertible Car Seat..."
                  value={newGiftName}
                  onChange={(e) => setNewGiftName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group" style={{marginTop: '16px'}}>
                <label htmlFor="gift-price">Estimated Price (₱)</label>
                <input
                  id="gift-price"
                  type="number"
                  className="form-input"
                  placeholder="Price in PHP..."
                  value={newGiftPrice}
                  onChange={(e) => setNewGiftPrice(e.target.value)}
                  required
                />
              </div>

              <div className="form-group" style={{marginTop: '16px'}}>
                <label htmlFor="gift-link">Registry Shop Link</label>
                <input
                  id="gift-link"
                  type="url"
                  className="form-input"
                  placeholder="e.g. Lazada/Shopee store link..."
                  value={newGiftLink}
                  onChange={(e) => setNewGiftLink(e.target.value)}
                />
              </div>

              <div className="form-group" style={{marginTop: '16px'}}>
                <label htmlFor="gift-event">Associated Milestone Event</label>
                <select
                  id="gift-event"
                  className="form-select"
                  value={newGiftEvent}
                  onChange={(e) => setNewGiftEvent(e.target.value)}
                >
                  <option value="2nd Birthday">2nd Birthday</option>
                  <option value="Christmas">Christmas</option>
                  <option value="Baptism">Baptism</option>
                </select>
              </div>

              <button type="submit" className="btn-primary" style={{width: '100%', justifyContent: 'center', height: '48px', marginTop: '24px'}}>
                Post to Gift Registry
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
