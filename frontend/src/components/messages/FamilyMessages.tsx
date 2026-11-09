import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { createPortal } from 'react-dom';
import type { Conversation, CurrentUser, Message } from '../../types';

interface FamilyMessagesProps {
  currentUser: CurrentUser;
  conversations: Conversation[];
  messages: Message[];
  onLoad: () => Promise<void>;
  onLoadMessages: (conversationId: number) => Promise<void>;
  onSend: (conversationId: number, body: string) => Promise<void>;
  onCreate: (
    name: string,
    memberIds: number[],
    pinnedNote: string,
    highlightedUserId: number | null,
  ) => Promise<Conversation | undefined>;
}

function formatMessageTime(timestamp: string, now: number): string {
  const date = new Date(timestamp);
  const elapsedSeconds = Math.max(0, Math.floor((now - date.getTime()) / 1000));

  if (elapsedSeconds < 60) return 'Just now';
  if (elapsedSeconds < 3600) return `${Math.floor(elapsedSeconds / 60)} min ago`;
  if (elapsedSeconds < 86400) return `${Math.floor(elapsedSeconds / 3600)}h ago`;
  if (elapsedSeconds < 604800) return `${Math.floor(elapsedSeconds / 86400)}d ago`;

  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function FamilyMessages({
  currentUser,
  conversations,
  messages,
  onLoad,
  onLoadMessages,
  onSend,
  onCreate,
}: FamilyMessagesProps) {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [draft, setDraft] = useState('');
  const [search, setSearch] = useState('');
  const [showDetails, setShowDetails] = useState(false);
  const [conversationError, setConversationError] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [pinnedNote, setPinnedNote] = useState('');
  const [selectedGodparentIds, setSelectedGodparentIds] = useState<number[]>([]);
  const [highlightedUserId, setHighlightedUserId] = useState<number | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    void onLoad().catch(error => {
      setConversationError(error instanceof Error ? error.message : 'Unable to load conversations.');
    });
  // Conversations load once when the hub opens; refreshes happen after sending.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (selectedId || conversations.length === 0) return;
    const familyCircle = conversations.find(conversation => conversation.type === 'group' && conversation.name === 'Family Circle');
    const firstConversation = familyCircle || conversations[0];
    setSelectedId(firstConversation.id);
    void onLoadMessages(firstConversation.id).catch(error => {
      setConversationError(error instanceof Error ? error.message : 'Unable to load this conversation.');
    });
  }, [conversations, selectedId, onLoadMessages]);

  useEffect(() => {
    if (!showCreateForm) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setShowCreateForm(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showCreateForm]);

  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 60000);
    return () => window.clearInterval(interval);
  }, []);

  const selected = conversations.find(conversation => conversation.id === selectedId);
  const selectedMessages = useMemo(() => selectedId
    ? messages.filter(message => message.conversation_id === selectedId)
    : [], [messages, selectedId]);

  const conversationLabel = (conversation: Conversation) => {
    if (conversation.type === 'group') return conversation.name || 'Family Circle';
    const otherMember = conversation.members.find(member => member.id !== currentUser.id);
    return otherMember?.name || 'Private parent chat';
  };

  const selectConversation = (conversation: Conversation) => {
    setSelectedId(conversation.id);
    setConversationError('');
    void onLoadMessages(conversation.id).catch(error => {
      setConversationError(error instanceof Error ? error.message : 'Unable to load this conversation.');
    });
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!selectedId || !draft.trim()) return;
    await onSend(selectedId, draft);
    setDraft('');
  };

  const familyCircle = conversations.find(conversation => conversation.type === 'group' && conversation.name === 'Family Circle');
  const privateGroups = conversations.filter(conversation =>
    conversation.type === 'group'
    && conversation.name !== 'Family Circle'
    && conversationLabel(conversation).toLowerCase().includes(search.toLowerCase().trim())
  );
  const directConversations = conversations.filter(conversation => (
    conversation.type === 'direct'
    && (currentUser.role === 'parent' || conversation.members.some(member => member.role === 'parent'))
  ));
  const visibleDirectConversations = directConversations.filter(conversation =>
    conversationLabel(conversation).toLowerCase().includes(search.toLowerCase().trim())
  );
  const godparentContacts = familyCircle?.members.filter(member =>
    member.role === 'godparent' && member.id !== currentUser.id
  ) || [];
  const renderPreview = (conversation: Conversation) => {
    const latest = conversation.messages[0];
    if (!latest) return conversation.type === 'group' ? 'Start a family update' : 'No messages yet';
    return `${latest.sender_id === currentUser.id ? 'You: ' : ''}${latest.body}`;
  };

  const createGroup = async (event: FormEvent) => {
    event.preventDefault();
    if (!newGroupName.trim() || selectedGodparentIds.length === 0) return;
    setIsCreating(true);
    setConversationError('');
    try {
      const conversation = await onCreate(newGroupName, selectedGodparentIds, pinnedNote, highlightedUserId);
      if (conversation) {
        setShowCreateForm(false);
        setNewGroupName('');
        setPinnedNote('');
        setSelectedGodparentIds([]);
        setHighlightedUserId(null);
        selectConversation(conversation);
      }
    } catch (error) {
      setConversationError(error instanceof Error ? error.message : 'Unable to create group chat.');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <section className={`conversation-hub ${showDetails ? 'conversation-hub-details-open' : ''}`}>
      <div className="messages-layout conversation-hub-layout">
        <aside className="glass-panel messages-contacts" aria-label="Family conversations">
          <div className="conversation-list-header">
            <div>
              <span className="eyebrow">Messages</span>
              <h1 className="panel-title">Conversations</h1>
            </div>
            {currentUser.role === 'godparent' && (
              <button type="button" className="conversation-compose-button" aria-label="Create a godparent group" title="Create a godparent group" onClick={() => setShowCreateForm(value => !value)}>＋</button>
            )}
          </div>
          {showCreateForm && currentUser.role === 'godparent' && createPortal((
            <div className="conversation-modal-backdrop" onMouseDown={event => event.target === event.currentTarget && setShowCreateForm(false)}>
              <form className="conversation-create-modal" onSubmit={createGroup} role="dialog" aria-modal="true" aria-labelledby="create-group-title">
                <div className="conversation-modal-header">
                  <div>
                    <span className="eyebrow">Godparent circle</span>
                    <h2 id="create-group-title">Create a group</h2>
                  </div>
                  <button type="button" className="conversation-close-button" onClick={() => setShowCreateForm(false)} aria-label="Close create group dialog">×</button>
                </div>
                <label className="conversation-field">
                  <span>Group name</span>
                  <input className="form-input" value={newGroupName} onChange={event => setNewGroupName(event.target.value)} placeholder="e.g. Birthday surprise" maxLength={120} required autoFocus />
                </label>
                <fieldset className="conversation-fieldset">
                  <legend>Who should be added?</legend>
                  <div className="conversation-member-picker">
                    {godparentContacts.map(member => (
                      <label key={member.id}>
                        <input
                          type="checkbox"
                          checked={selectedGodparentIds.includes(member.id)}
                          onChange={event => {
                            setSelectedGodparentIds(ids => event.target.checked ? [...ids, member.id] : ids.filter(id => id !== member.id));
                            if (!event.target.checked && highlightedUserId === member.id) setHighlightedUserId(null);
                          }}
                        />
                        <span>{member.name}</span>
                      </label>
                    ))}
                  </div>
                  {godparentContacts.length === 0 && <small className="conversation-form-hint">No other godparents are available to add yet.</small>}
                </fieldset>
                <label className="conversation-field">
                  <span>Pin a note <small>Optional</small></span>
                  <textarea value={pinnedNote} onChange={event => setPinnedNote(event.target.value)} placeholder="What should everyone remember or plan?" maxLength={1000} rows={3} />
                </label>
                <label className="conversation-field">
                  <span>Highlight a godparent <small>Optional</small></span>
                  <select value={highlightedUserId ?? ''} onChange={event => setHighlightedUserId(event.target.value ? Number(event.target.value) : null)}>
                    <option value="">No highlight</option>
                    {godparentContacts.filter(member => selectedGodparentIds.includes(member.id)).map(member => (
                      <option key={member.id} value={member.id}>{member.name}</option>
                    ))}
                  </select>
                </label>
                <div className="conversation-create-actions">
                  <button type="button" className="btn-secondary" onClick={() => setShowCreateForm(false)}>Cancel</button>
                  <button type="submit" className="btn-primary" disabled={isCreating || selectedGodparentIds.length === 0}>{isCreating ? 'Creating...' : 'Create group'}</button>
                </div>
              </form>
            </div>
          ), document.body)}
          <label className="conversation-search">
            <span aria-hidden="true">⌕</span>
            <span className="sr-only">Search conversations</span>
            <input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search conversations" />
          </label>
          {familyCircle && (
            <button type="button" className={`message-contact ${selectedId === familyCircle.id ? 'active' : ''}`} onClick={() => selectConversation(familyCircle)}>
              <span className="conversation-avatar sage">FC</span>
              <span>
                <strong className="conversation-name-row">
                  Family Circle
                  <small className="conversation-pin-badge">Pinned</small>
                </strong>
                <small>{renderPreview(familyCircle)}</small>
              </span>
            </button>
          )}

          {privateGroups.map(conversation => (
            <button type="button" className={`message-contact ${selectedId === conversation.id ? 'active' : ''}`} key={conversation.id} onClick={() => selectConversation(conversation)}>
              <span className="conversation-avatar sage">GP</span>
              <span>
                <strong>{conversationLabel(conversation)}</strong>
                <small>{renderPreview(conversation)}</small>
              </span>
            </button>
          ))}

          {visibleDirectConversations.map(conversation => {
            const otherMember = conversation.members.find(member => member.id !== currentUser.id);
            return (
              <button type="button" className={`message-contact ${selectedId === conversation.id ? 'active' : ''}`} key={conversation.id} onClick={() => selectConversation(conversation)}>
                <span className="conversation-avatar">{otherMember?.name.slice(0, 2).toUpperCase() || 'PM'}</span>
                <span>
                  <strong>{conversationLabel(conversation)}</strong>
                  <small>{renderPreview(conversation)}</small>
                </span>
              </button>
            );
          })}
        </aside>

        <div className="glass-panel message-thread">
          <header className="panel-header conversation-thread-header">
            <div>
              <div className="conversation-thread-identity">
                <span className={`conversation-avatar ${selected?.type === 'group' ? 'sage' : ''}`}>
                  {selected?.type === 'group' ? (selected.name === 'Family Circle' ? 'FC' : 'GP') : selected ? conversationLabel(selected).slice(0, 2).toUpperCase() : '—'}
                </span>
                <div>
                  <h2 className="panel-title">{selected ? conversationLabel(selected) : 'Choose a conversation'}</h2>
                  <small>{selected?.type === 'group' ? `${selected.members.length} family members` : 'Private parent chat'}</small>
                </div>
              </div>
            </div>
            <button type="button" className={`conversation-info-button ${showDetails ? 'active' : ''}`} onClick={() => setShowDetails(value => !value)} aria-label="Toggle conversation details" aria-expanded={showDetails}>ⓘ</button>
          </header>
          {conversationError && <p className="conversation-error" role="alert">{conversationError}</p>}
          <div className="message-list" aria-live="polite">
            {selectedMessages.length === 0 && selected && (
              <div className="conversation-empty-state">
                <span className="conversation-empty-icon">💌</span>
                <strong>Start a warm note</strong>
                <span>This is a quiet place for family updates and little celebrations.</span>
              </div>
            )}
            {selectedMessages.map(message => (
              <div className={`message-entry ${message.sender_id === currentUser.id ? 'outgoing' : ''}`} key={message.id}>
                <div className="message-meta">
                  <strong className="message-sender">{message.sender_id === currentUser.id ? 'You' : message.sender.name}</strong>
                </div>
                <p className="message-bubble">{message.body}</p>
                <small className="message-time">{formatMessageTime(message.created_at, now)}</small>
              </div>
            ))}
          </div>
          {selected && (
            <form className="message-compose" onSubmit={submit}>
              <button type="button" className="composer-tool" aria-label="Add attachment" title="Attachments are coming soon">＋</button>
              <label className="sr-only" htmlFor="message-body">Message</label>
              <textarea
                id="message-body"
                value={draft}
                onChange={event => setDraft(event.target.value)}
                onKeyDown={event => {
                  if (event.key === 'Enter' && !event.shiftKey) {
                    event.preventDefault();
                    event.currentTarget.form?.requestSubmit();
                  }
                }}
                placeholder={selected.type === 'group' ? 'Write a message to the family...' : 'Write a private note to the parent...'}
                rows={1}
                maxLength={5000}
              />
              <button type="button" className="composer-tool" aria-label="Add emoji" title="Emoji picker is coming soon">☺</button>
              <button type="submit" className="btn-primary" disabled={!draft.trim()}>Send</button>
            </form>
          )}
        </div>

        {showDetails && selected && (
          <aside className="glass-panel conversation-details conversation-details-visible" aria-label="Conversation details">
            <div className="conversation-details-header">
              <div>
                <span className="eyebrow">Details</span>
                <h2 className="panel-title">{conversationLabel(selected)}</h2>
              </div>
              <button type="button" className="conversation-close-button" onClick={() => setShowDetails(false)} aria-label="Close conversation details">×</button>
            </div>
            <div className="conversation-detail-rule" />
            {selected.pinned_note && (
              <>
                <span className="eyebrow">Pinned note</span>
                <p className="conversation-pinned-note">{selected.pinned_note}</p>
              </>
            )}
            {selected.highlightedUser && (
              <p className="conversation-highlight">
                <span aria-hidden="true">✦</span>
                Highlighted: <strong>{selected.highlightedUser.name}</strong>
              </p>
            )}
            {(selected.pinned_note || selected.highlightedUser) && <div className="conversation-detail-rule" />}
            <span className="eyebrow">Members</span>
            <div className="conversation-member-list">
              {selected.members.map(member => (
                <div className="conversation-member" key={member.id}>
                  <span className="conversation-avatar">{member.name.slice(0, 2).toUpperCase()}</span>
                  <span>
                    <strong>{member.id === currentUser.id ? 'You' : member.name}</strong>
                    <small>{member.role === 'parent' ? 'Parent' : 'Godparent'}</small>
                  </span>
                </div>
              ))}
            </div>
            <div className="conversation-detail-rule" />
            <button type="button" className="conversation-setting-row">
              <span>🔔</span>
              <span>Notifications</span>
              <small>On</small>
            </button>
            <button type="button" className="conversation-setting-row">
              <span>🖼️</span>
              <span>Shared media</span>
              <small>Coming soon</small>
            </button>
          </aside>
        )}
      </div>
    </section>
  );
}
