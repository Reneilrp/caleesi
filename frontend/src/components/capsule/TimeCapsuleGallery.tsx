import type { FormEvent } from 'react';
import type { Memory, CurrentUser } from '../../types';
import { apiBlob } from '../../lib/api';

export interface TimeCapsuleGalleryProps {
  currentUser: CurrentUser;
  memories: Memory[];
  activeEraFilter: string;
  setActiveEraFilter: (era: string) => void;
  showAddCapsuleForm: boolean;
  setShowAddCapsuleForm: (v: boolean) => void;
  newMemTitle: string;
  setNewMemTitle: (v: string) => void;
  newMemType: 'photo' | 'video';
  setNewMemType: (v: 'photo' | 'video') => void;
  newMemEra: string;
  setNewMemEra: (v: string) => void;
  newMemDate: string;
  setNewMemDate: (v: string) => void;
  newMemFile: File | null;
  setNewMemFile: (file: File | null) => void;
  handleUploadMemory: (e: FormEvent) => void;
}

export function TimeCapsuleGallery({
  currentUser, memories, activeEraFilter, setActiveEraFilter,
  showAddCapsuleForm, setShowAddCapsuleForm,
  newMemTitle, setNewMemTitle, newMemType, setNewMemType,
  newMemEra, setNewMemEra, newMemDate, setNewMemDate, newMemFile, setNewMemFile,
  handleUploadMemory
}: TimeCapsuleGalleryProps) {
  const uniqueEras = Array.from(new Set(memories.map(m => m.era)));
  const yearEras = uniqueEras.filter(era => /^Year \d+$/.test(era)).sort();
  const eventEras = uniqueEras.filter(era => !/^Year \d+$/.test(era)).sort();
  const collapseYears = yearEras.length > 2;
  const downloadMemory = async (memory: Memory) => {
    if (!memory.downloadUrl) return;
    const url = await apiBlob(memory.downloadUrl.replace('/api', ''), currentUser);
    const link = document.createElement('a');
    link.href = url;
    link.download = memory.title;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: '30px'}}>
      {/* Left Column: Gallery filters and cards grid */}
      <div style={{display: 'flex', flexDirection: 'column', gap: '20px'}}>
        <div className="glass-panel" style={{padding: '24px'}}>
          <div className="panel-header" style={{margin: 0, border: 'none', padding: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
            <div style={{display: 'flex', flexDirection: 'column', gap: '4px'}}>
              <h3 className="panel-title" style={{fontSize: '1.2rem'}}>🎞️ Memory album</h3>
              <p style={{fontSize: '0.85rem', color: 'var(--text-secondary)'}}>Photos and videos from Caleesi's growing-up story.</p>
            </div>
            <div style={{display: 'flex', alignItems: 'center', gap: '16px'}}>
              <div className="timeline-pills" style={{margin: 0, display: 'flex', alignItems: 'center', gap: '8px'}}>
                <button
                  type="button"
                  className={`timeline-pill ${activeEraFilter === 'All' ? 'active' : ''}`}
                  onClick={() => setActiveEraFilter('All')}
                >
                  All
                </button>

                {collapseYears ? (
                  <select
                    className="form-select"
                    style={{
                      padding: '6px 12px',
                      background: 'var(--bg-input)',
                      border: yearEras.includes(activeEraFilter) ? '1px solid var(--border-color-active)' : '1px solid var(--border-color)',
                      color: yearEras.includes(activeEraFilter) ? 'var(--accent-gold-light)' : 'var(--text-secondary)',
                      borderRadius: '20px',
                      cursor: 'pointer',
                      outline: 'none',
                      fontSize: '0.85rem'
                    }}
                    value={yearEras.includes(activeEraFilter) ? activeEraFilter : ''}
                    onChange={(e) => {
                      if (e.target.value) setActiveEraFilter(e.target.value);
                    }}
                  >
                    <option value="">Select Year...</option>
                    {yearEras.map(yr => (
                      <option key={yr} value={yr}>{yr}</option>
                    ))}
                  </select>
                ) : (
                  yearEras.map(era => (
                    <button
                      type="button"
                      key={era}
                      className={`timeline-pill ${activeEraFilter === era ? 'active' : ''}`}
                      onClick={() => setActiveEraFilter(era)}
                    >
                      {era}
                    </button>
                  ))
                )}

                {eventEras.map(era => (
                  <button
                    type="button"
                    key={era}
                    className={`timeline-pill ${activeEraFilter === era ? 'active' : ''}`}
                    onClick={() => setActiveEraFilter(era)}
                  >
                    {era}
                  </button>
                ))}
              </div>
              {currentUser.role === 'parent' && (
                <button
                  id="btn-trigger-add-capsule"
                  className="btn-primary"
                  onClick={() => setShowAddCapsuleForm(true)}
                >
                  📷 Add a memory
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="gallery-grid">
          {memories
            .filter(m => activeEraFilter === 'All' || m.era === activeEraFilter)
            .map(mem => (
              <div key={mem.id} className="gallery-card">
                <div style={{height: '180px', background: mem.bgGradient, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative'}}>
                  {mem.fileUrl ? (
                    mem.type === 'video'
                      ? <video src={mem.fileUrl} controls preload="metadata" aria-label={mem.title} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
                      : <img src={mem.fileUrl} alt={mem.title} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
                  ) : <svg style={{width: '48px', height: '48px', fill: 'rgba(255,255,255,0.7)'}} viewBox="0 0 24 24">
                    {mem.type === 'video'
                      ? <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z"/>
                      : <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/>
                    }
                  </svg>}
                  <div style={{position: 'absolute', top: '12px', left: '12px'}} className="memory-card-tag">{mem.era}</div>
                  {mem.duration && (
                    <span style={{position: 'absolute', bottom: '8px', right: '8px', fontSize: '0.75rem', background: 'rgba(0,0,0,0.7)', padding: '2px 6px', borderRadius: '4px'}}>{mem.duration}</span>
                  )}
                </div>
                <div className="gallery-body">
                  <h4 style={{fontSize: '1rem', fontWeight: 600}}>{mem.title}</h4>
                  <div style={{display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-secondary)'}}>
                    <span>Uploaded: {mem.date}</span>
                    <span>By: {mem.uploader}</span>
                  </div>
                  {mem.downloadUrl && <button type="button" className="btn-secondary media-download" onClick={() => void downloadMemory(mem)}>Download original</button>}
                </div>
              </div>
            ))}
        </div>
      </div>

      {/* Upload Form Modal Popup Overlay */}
      {showAddCapsuleForm && currentUser.role === 'parent' && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel" style={{maxWidth: '500px', width: '90%', padding: '30px', position: 'relative', margin: '0 auto'}}>
            <button
              id="btn-close-capsule-modal"
              className="modal-close-btn"
              onClick={() => setShowAddCapsuleForm(false)}
              style={{position: 'absolute', top: '16px', right: '16px', background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '1.2rem'}}
            >
              ✕
            </button>

            <h3 className="panel-title" style={{marginBottom: '6px', fontSize: '1.4rem'}}>📷 Upload New Milestone</h3>
            <p style={{fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '20px'}}>Archive a new memory photo/video log to the Time Capsule</p>

            <form onSubmit={handleUploadMemory}>
              <div className="form-group">
                <label htmlFor="mem-title">Milestone Title</label>
                <input
                  id="mem-title"
                  type="text"
                  className="form-input"
                  placeholder="e.g. Took her first smile..."
                  value={newMemTitle}
                  onChange={(e) => setNewMemTitle(e.target.value)}
                  required
                />
              </div>

              <div className="form-group" style={{marginTop: '16px'}}>
                <label htmlFor="mem-file">Photo or video</label>
                <input
                  id="mem-file"
                  type="file"
                  className="form-input"
                  accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime,video/webm"
                  onChange={(e) => setNewMemFile(e.target.files?.[0] || null)}
                  required
                />
                {newMemFile && <span className="form-hint">{newMemFile.name}</span>}
              </div>

              <div className="form-group" style={{marginTop: '16px'}}>
                <label htmlFor="mem-type">Media Type</label>
                <select
                  id="mem-type"
                  className="form-select"
                  value={newMemType}
                  onChange={(e) => setNewMemType(e.target.value as 'photo' | 'video')}
                >
                  <option value="photo">Photo / Picture</option>
                  <option value="video">Video Recording</option>
                </select>
              </div>

              <div className="form-group" style={{marginTop: '16px'}}>
                <label htmlFor="mem-era">Era Tag</label>
                <select
                  id="mem-era"
                  className="form-select"
                  value={newMemEra}
                  onChange={(e) => setNewMemEra(e.target.value)}
                >
                  <option value="Year 1">Year 1</option>
                  <option value="Year 2">Year 2</option>
                  <option value="Year 3">Year 3</option>
                  <option value="Year 4">Year 4</option>
                  <option value="Christmas">Christmas</option>
                  <option value="Baptism">Baptism</option>
                </select>
              </div>

              <div className="form-group" style={{marginTop: '16px'}}>
                <label htmlFor="mem-date">Date Captured</label>
                <input
                  id="mem-date"
                  type="date"
                  className="form-input"
                  value={newMemDate}
                  onChange={(e) => setNewMemDate(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="btn-primary" style={{width: '100%', justifyContent: 'center', height: '48px', marginTop: '24px'}}>
                Upload to Time Capsule
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
