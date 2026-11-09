import type { FormEvent } from 'react';
import type { Transaction, PaymentMethod, CurrentUser } from '../../types';

export interface TreasuryLogsProps {
  currentUser: CurrentUser;
  transactions: Transaction[];
  paymentMethods: PaymentMethod[];
  collegeBalance: number;
  birthdayBalance: number;
  clothingBalance: number;
  showAddExpenseForm: boolean;
  setShowAddExpenseForm: (v: boolean) => void;
  newExpAmount: string;
  setNewExpAmount: (v: string) => void;
  newExpFund: 'College Fund' | '2nd Birthday Fund' | 'Clothing & Daily Care';
  setNewExpFund: (v: 'College Fund' | '2nd Birthday Fund' | 'Clothing & Daily Care') => void;
  newExpDesc: string;
  setNewExpDesc: (v: string) => void;
  handleLogExpense: (e: FormEvent) => void | Promise<void>;
  newContributionAmount: string;
  setNewContributionAmount: (v: string) => void;
  newContributionFund: 'College Fund' | '2nd Birthday Fund' | 'Clothing & Daily Care';
  setNewContributionFund: (v: 'College Fund' | '2nd Birthday Fund' | 'Clothing & Daily Care') => void;
  newContributionNotes: string;
  setNewContributionNotes: (v: string) => void;
  handleAddContribution: (e: FormEvent) => void | Promise<void>;
}

export function TreasuryLogs({
  currentUser, transactions, paymentMethods,
  collegeBalance, birthdayBalance, clothingBalance,
  showAddExpenseForm, setShowAddExpenseForm,
  newExpAmount, setNewExpAmount,
  newExpFund, setNewExpFund,
  newExpDesc, setNewExpDesc,
  handleLogExpense, newContributionAmount, setNewContributionAmount, newContributionFund,
  setNewContributionFund, newContributionNotes, setNewContributionNotes, handleAddContribution
}: TreasuryLogsProps) {
  return (
    <div className="treasury-layout">
      {currentUser.role === 'godparent' && (
        <div style={{display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '20px', width: '100%'}}>
          <div className="glass-panel" style={{padding: '24px', width: '100%'}}>
            <h4 style={{fontFamily: 'var(--font-sans)', fontWeight: 600, fontSize: '1.1rem', color: 'var(--text-primary)', marginBottom: '8px'}}>🎁 Secure Support Contribution Destination</h4>
            <p style={{fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '20px'}}>Send milestone gifts or support pool deposits to any of the parent payment channels below:</p>

            <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px'}}>
              {paymentMethods.map(pm => (
                <div key={pm.id} style={{padding: '16px', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', borderRadius: '8px', display: 'flex', gap: '12px', alignItems: 'center'}}>
                  <div className="avatar" style={{background: 'var(--accent-gold-gradient)', color: 'var(--text-primary)', width: '36px', height: '36px', fontSize: '0.9rem', margin: 0}}>
                    {pm.type === 'GCash' ? '₱' : '🏦'}
                  </div>
                  <div>
                    <div style={{fontWeight: 600, fontSize: '0.95rem', color: 'var(--text-primary)'}}>{pm.type === 'GCash' ? 'GCash Mobile' : pm.detail}</div>
                    <div style={{fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px'}}>Holder: {pm.name}</div>
                    <div style={{fontSize: '0.85rem', color: 'var(--accent-gold-light)', fontWeight: 600, marginTop: '4px'}}>{pm.identifier}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Asset pool distribution breakdown */}
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px'}}>
        <div className="glass-panel" style={{padding: '20px', textAlign: 'center'}}>
          <div style={{color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '6px', textTransform: 'uppercase'}}>🎓 College Fund</div>
          <div className="stat-value text-gradient-gold">₱{collegeBalance.toLocaleString()}</div>
          <div style={{fontSize: '0.8rem', color: 'var(--accent-emerald)'}}>Saved for tertiary schooling</div>
        </div>

        <div className="glass-panel" style={{padding: '20px', textAlign: 'center'}}>
          <div style={{color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '6px', textTransform: 'uppercase'}}>🎂 2nd Birthday Fund</div>
          <div className="stat-value text-gradient-cosmic">₱{birthdayBalance.toLocaleString()}</div>
          <div style={{fontSize: '0.8rem', color: 'var(--accent-emerald)'}}>Party and celebrations budget</div>
        </div>

        <div className="glass-panel" style={{padding: '20px', textAlign: 'center'}}>
          <div style={{color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '6px', textTransform: 'uppercase'}}>👕 Clothing &amp; Daily Care</div>
          <div className="stat-value text-gradient-fire">₱{clothingBalance.toLocaleString()}</div>
          <div style={{fontSize: '0.8rem', color: 'var(--text-secondary)'}}>Daily support expenses</div>
        </div>
      </div>

      {/* Transactions Ledger Table */}
      <div className="dashboard-split" style={{gridTemplateColumns: '1fr'}}>
        <div className="glass-panel" style={{padding: '30px', overflowX: 'auto'}}>
          <div className="panel-header" style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px'}}>
            <h2 className="panel-title" style={{margin: 0}}>📜 Family fund activity</h2>
            {currentUser.role === 'parent' && (
              <button
                id="btn-trigger-add-expense"
                className="btn-primary"
                onClick={() => setShowAddExpenseForm(true)}
              >
                ➕ Record Expense
              </button>
            )}
            <button type="button" className="btn-secondary" onClick={() => document.getElementById('contribution-form')?.scrollIntoView({ behavior: 'smooth' })}>
              Add contribution
            </button>
          </div>

          <form id="contribution-form" className="glass-panel contribution-form" onSubmit={event => void handleAddContribution(event)}>
            <div>
              <h2 className="panel-title">Add a family contribution</h2>
              <p className="form-help">Record a deposit so the balance and activity feed stay current.</p>
            </div>
            <div className="form-row">
              <label>Amount<input className="form-input" type="number" min="0.01" step="0.01" required value={newContributionAmount} onChange={event => setNewContributionAmount(event.target.value)} /></label>
              <label>Fund<select className="form-select" value={newContributionFund} onChange={event => setNewContributionFund(event.target.value as TreasuryLogsProps['newContributionFund'])}>
                <option>College Fund</option><option>2nd Birthday Fund</option><option>Clothing &amp; Daily Care</option>
              </select></label>
              <label>Note<input className="form-input" value={newContributionNotes} onChange={event => setNewContributionNotes(event.target.value)} placeholder="Optional note" /></label>
            </div>
            <button type="submit" className="btn-primary">Save contribution</button>
          </form>

          <table className="treasury-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>User</th>
                <th>Fund Pool</th>
                <th>Description</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map(tx => (
                <tr key={tx.id}>
                  <td style={{fontFamily: 'var(--font-mono)', fontSize: '0.85rem'}}>{tx.date}</td>
                  <td><strong>{tx.user}</strong></td>
                  <td>
                    <span className="tag-item" style={{background: 'rgba(51,46,42,0.03)', color: 'var(--text-primary)', border: '1px solid var(--border-color)'}}>{tx.fund}</span>
                  </td>
                  <td style={{fontSize: '0.9rem', color: 'var(--text-secondary)'}}>{tx.description}</td>
                  <td>
                    <span className={tx.type === 'contribution' ? 'crypto-amount' : 'trend-down'} style={{fontWeight: 600}}>
                      {tx.amount > 0 ? `+₱${tx.amount.toLocaleString()}` : `-₱${Math.abs(tx.amount).toLocaleString()}`}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Expense Modal Popup Overlay */}
      {showAddExpenseForm && currentUser.role === 'parent' && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel" style={{maxWidth: '500px', width: '90%', padding: '30px', position: 'relative', margin: '0 auto'}}>
            <button
              id="btn-close-expense-modal"
              className="modal-close-btn"
              onClick={() => setShowAddExpenseForm(false)}
              style={{position: 'absolute', top: '16px', right: '16px', background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '1.2rem'}}
            >
              ✕
            </button>

            <h3 className="panel-title" style={{marginBottom: '6px', fontSize: '1.4rem'}}>🧾 Record Expense Withdrawal</h3>
            <p style={{fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '20px'}}>Log emergency funds used for Caleesi's support</p>

            <form onSubmit={event => void handleLogExpense(event)}>
              <div className="form-group">
                <label htmlFor="exp-amount">Withdrawal Amount (₱)</label>
                <input
                  id="exp-amount"
                  type="number"
                  className="form-input"
                  placeholder="Amount in PHP..."
                  value={newExpAmount}
                  onChange={(e) => setNewExpAmount(e.target.value)}
                  required
                />
              </div>

              <div className="form-group" style={{marginTop: '16px'}}>
                <label htmlFor="exp-fund">Source Fund Pool</label>
                <select
                  id="exp-fund"
                  className="form-select"
                  value={newExpFund}
                  onChange={(e) => setNewExpFund(e.target.value as 'College Fund' | '2nd Birthday Fund' | 'Clothing & Daily Care')}
                >
                  <option value="College Fund">College Fund</option>
                  <option value="2nd Birthday Fund">2nd Birthday Fund</option>
                  <option value="Clothing & Daily Care">Clothing &amp; Daily Care</option>
                </select>
              </div>

              <div className="form-group" style={{marginTop: '16px'}}>
                <label htmlFor="exp-desc">Description / Purpose</label>
                <textarea
                  id="exp-desc"
                  className="form-textarea"
                  placeholder="e.g. Bought formula and diapers..."
                  value={newExpDesc}
                  onChange={(e) => setNewExpDesc(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="btn-primary" style={{width: '100%', justifyContent: 'center', height: '48px', marginTop: '24px'}}>
                Record &amp; Log Receipt
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
