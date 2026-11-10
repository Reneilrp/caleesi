import { useState, useEffect } from 'react';
import type { FormEvent } from 'react';
import type { AppTab, CurrentUser, Memory, Gift, Transaction, Godparent, PaymentMethod, GrowthMeasurement, Message, Conversation } from '../types';
import { apiBlob, apiRequest, apiBase } from '../lib/api';

const appTabs: AppTab[] = ['landing', 'dashboard', 'capsule', 'registry', 'treasury', 'godparents', 'messages', 'settings'];

function getTabFromLocation(): AppTab {
  const hashTab = window.location.hash.replace(/^#\/?/, '');
  if (hashTab === 'home') return 'landing';
  return appTabs.includes(hashTab as AppTab) ? hashTab as AppTab : 'landing';
}

export function useAppState() {
  // Navigation tabs
  const [activeTab, setActiveTabState] = useState<AppTab>(getTabFromLocation);

  const setActiveTab = (tab: AppTab) => {
    setActiveTabState(tab);
    const nextHash = tab === 'landing' ? '#/home' : `#/${tab}`;
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', `${window.location.pathname}${window.location.search}${nextHash}`);
    }
  };

  useEffect(() => {
    const handleLocationChange = () => {
      const rawHash = window.location.hash.replace(/^#\/?/, '');
      const isKnownRoute = rawHash === 'home' || appTabs.includes(rawHash as AppTab);
      if (!isKnownRoute && rawHash !== '') {
        window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#/home`);
      }
      setActiveTabState(getTabFromLocation());
    };
    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
    };
  }, []);

  // Expanded Settings States
  const [settingsAge, setSettingsAge] = useState('28');
  const [settingsBirthDate, setSettingsBirthDate] = useState('1998-05-14');
  const [settingsAvatar, setSettingsAvatar] = useState('DT');
  const [settingsAvatarImg, setSettingsAvatarImg] = useState<string | null>(null);
  const [settingsCurrentPassword, setSettingsCurrentPassword] = useState('');
  const [settingsNewPassword, setSettingsNewPassword] = useState('');
  const [settingsConfirmPassword, setSettingsConfirmPassword] = useState('');
  const [settingsTheme, setSettingsTheme] = useState('dark');
  const [settingsPrefEmail, setSettingsPrefEmail] = useState(true);
  const [settingsPrefDigest, setSettingsPrefDigest] = useState(true);
  const [settingsPrefMilestones, setSettingsPrefMilestones] = useState(true);
  const [settingsSuccessMsg, setSettingsSuccessMsg] = useState('');

  // Godparent Settings States
  const [gpSettingsAvatarImg, setGpSettingsAvatarImg] = useState<string | null>(null);
  const [gpSettingsName, setGpSettingsName] = useState('James Lannister');
  const [gpSettingsAge, setGpSettingsAge] = useState('34');
  const [gpSettingsBirthDate, setGpSettingsBirthDate] = useState('1992-03-10');
  const [gpSettingsCurrentPassword, setGpSettingsCurrentPassword] = useState('');
  const [gpSettingsNewPassword, setGpSettingsNewPassword] = useState('');
  const [gpSettingsConfirmPassword, setGpSettingsConfirmPassword] = useState('');
  const [gpSettingsTheme, setGpSettingsTheme] = useState('dark');
  const [gpSettingsPrefDeposit, setGpSettingsPrefDeposit] = useState(true);
  const [gpSettingsPrefRegistry, setGpSettingsPrefRegistry] = useState(true);
  const [gpSettingsSuccessMsg, setGpSettingsSuccessMsg] = useState('');
  const [activeGpSettingsSubTab, setActiveGpSettingsSubTab] = useState<'profile' | 'theme' | 'preference' | 'password'>('profile');
  const [activeSettingsSubTab, setActiveSettingsSubTab] = useState<'profile' | 'theme' | 'preference' | 'password' | 'gcash'>('profile');

  // Payment methods list state
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);

  // Form states for adding payment methods
  const [newPmType, setNewPmType] = useState<'GCash' | 'Bank'>('GCash');
  const [newPmName, setNewPmName] = useState('');
  const [newPmIdentifier, setNewPmIdentifier] = useState('');
  const [newPmDetail, setNewPmDetail] = useState('Bank of the Philippine Islands (BPI)');
  const [showAddPaymentForm, setShowAddPaymentForm] = useState(false);

  // Authentication State
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(() => {
    const stored = sessionStorage.getItem('caleesi-user');
    return stored ? JSON.parse(stored) as CurrentUser : null;
  });
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const handleLogin = async (email: string, password: string) => {
    setIsLoggingIn(true);
    setLoginError('');

    try {
      const response = await fetch(`${apiBase}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to sign in.');
      }

      const user = { ...data.user, token: data.token } as CurrentUser;
      sessionStorage.setItem('caleesi-user', JSON.stringify(user));
      setCurrentUser(user);
      setActiveTab('landing');
    } catch (error) {
      setLoginError(error instanceof Error ? error.message : 'Unable to sign in.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    if (currentUser) {
      await apiRequest('/logout', currentUser, { method: 'POST' }).catch(() => undefined);
    }
    sessionStorage.removeItem('caleesi-user');
    setCurrentUser(null);
  };

  useEffect(() => {
    if (currentUser?.role === 'godparent' && (activeTab === 'dashboard' || activeTab === 'godparents')) {
      setActiveTab('treasury');
    }
  }, [activeTab, currentUser]);

  // Dynamic age calculation from birthdate: April 5, 2025
  const [ageString, setAgeString] = useState('');
  
  useEffect(() => {
    const birthDate = new Date('2025-04-05T08:00:00');
    
    const updateAge = () => {
      const now = new Date();
      const diffMs = now.getTime() - birthDate.getTime();
      if (diffMs < 0) {
        setAgeString('Awaiting birth...');
        return;
      }

      let years = now.getFullYear() - birthDate.getFullYear();
      let months = now.getMonth() - birthDate.getMonth();
      let days = now.getDate() - birthDate.getDate();

      if (days < 0) {
        months -= 1;
        const previousMonth = new Date(now.getFullYear(), now.getMonth(), 0);
        days += previousMonth.getDate();
      }
      if (months < 0) {
        years -= 1;
        months += 12;
      }

      // Calculate total remaining hours, minutes, and seconds
      const hours = now.getHours() - birthDate.getHours();
      const minutes = now.getMinutes() - birthDate.getMinutes();
      const seconds = now.getSeconds() - birthDate.getSeconds();

      let adjustSeconds = seconds;
      let adjustMinutes = minutes;
      let adjustHours = hours;

      if (adjustSeconds < 0) {
        adjustSeconds += 60;
        adjustMinutes -= 1;
      }
      if (adjustMinutes < 0) {
        adjustMinutes += 60;
        adjustHours -= 1;
      }
      if (adjustHours < 0) {
        adjustHours += 24;
      }

      const secStr = adjustSeconds.toString().padStart(2, '0');
      const minStr = adjustMinutes.toString().padStart(2, '0');
      const hrStr = adjustHours.toString().padStart(2, '0');

      setAgeString(
        `${years} Year${years !== 1 ? 's' : ''}, ${months} Month${months !== 1 ? 's' : ''}, ${days} Day${days !== 1 ? 's' : ''} Old (${hrStr}h ${minStr}m ${secStr}s)`
      );
    };

    updateAge();
    const interval = setInterval(updateAge, 1000);
    return () => clearInterval(interval);
  }, []);

  // Shared Data States
  const [memories, setMemories] = useState<Memory[]>([]);
  const [growthMeasurements, setGrowthMeasurements] = useState<GrowthMeasurement[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [growthError, setGrowthError] = useState('');

  useEffect(() => {
    if (!currentUser) return;
    const loadMeasurements = async () => {
      try {
        const measurements = await apiRequest<GrowthMeasurement[]>('/growth-measurements', currentUser);
        setGrowthMeasurements(measurements);
      } catch (error) {
        setGrowthError(error instanceof Error ? error.message : 'Growth measurements could not be loaded.');
      }
    };
    void loadMeasurements();
  }, [currentUser]);

  useEffect(() => {
    if (!currentUser) return;
    const loadPaymentMethods = async () => {
      try {
        setPaymentMethods(await apiRequest<PaymentMethod[]>('/payment-methods', currentUser));
      } catch (error) {
        setSettingsSuccessMsg(error instanceof Error ? error.message : 'Payment methods could not be loaded.');
      }
    };
    void loadPaymentMethods();
  }, [currentUser]);

  useEffect(() => {
    if (!currentUser) return;
    const loadRegistryAndFunds = async () => {
      try {
        const [loadedGifts, loadedFunds] = await Promise.all([
          apiRequest<Gift[]>('/gifts', currentUser),
          apiRequest<{ funds: Array<{ name: string; balance: number }>; transactions: Transaction[] }>('/funds', currentUser),
        ]);
        setGifts(loadedGifts);
        setTransactions(loadedFunds.transactions);
      } catch (error) {
        setActivityLogs(existing => [
          error instanceof Error ? error.message : 'Family funds and registry could not be loaded.',
          ...existing,
        ]);
      }
    };
    void loadRegistryAndFunds();
  }, [currentUser]);

  const loadMessages = async (userId: number) => {
    if (!currentUser) return;
    const loaded = await apiRequest<Message[]>(`/messages/${userId}`, currentUser);
    setMessages(loaded);
  };

  const sendMessage = async (recipientId: number, body: string) => {
    if (!currentUser || !body.trim()) return;
    const message = await apiRequest<Message>('/messages', currentUser, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ recipient_id: recipientId, body: body.trim() }),
    });
    setMessages(existing => [...existing, message]);
  };

  const loadConversations = async () => {
    if (!currentUser) return;
    const loaded = await apiRequest<Conversation[]>('/conversations', currentUser);
    setConversations(loaded);
  };

  const loadConversationMessages = async (conversationId: number) => {
    if (!currentUser) return;
    const loaded = await apiRequest<Message[]>(`/conversations/${conversationId}/messages`, currentUser);
    setMessages(loaded);
  };

  const sendConversationMessage = async (conversationId: number, body: string) => {
    if (!currentUser || !body.trim()) return;
    const message = await apiRequest<Message>(`/conversations/${conversationId}/messages`, currentUser, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ body: body.trim() }),
    });
    setMessages(existing => [...existing, message]);
    setConversations(existing => existing.map(conversation => (
      conversation.id === conversationId
        ? { ...conversation, messages: [message] }
        : conversation
    )));
  };

  const createConversation = async (
    name: string,
    memberIds: number[],
    pinnedNote: string,
    highlightedUserId: number | null,
  ) => {
    if (!currentUser) return;
    const conversation = await apiRequest<Conversation>('/conversations', currentUser, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name,
        member_ids: memberIds,
        pinned_note: pinnedNote.trim() || null,
        highlighted_user_id: highlightedUserId,
      }),
    });
    setConversations(existing => [...existing, conversation]);
    return conversation;
  };

  useEffect(() => {
    if (!currentUser) return;
    const loadMedia = async () => {
      try {
        const media = await apiRequest<Array<{
          id: number;
          caption: string | null;
          file_type: 'image' | 'video';
          taken_at: string | null;
          uploader: { name: string };
        }>>('/media', currentUser);
        if (media.length > 0) {
          const memoriesWithUrls = await Promise.all(media.map(async item => ({
            id: item.id,
            title: item.caption || 'Family memory',
            type: (item.file_type === 'video' ? 'video' : 'photo') as Memory['type'],
            era: item.taken_at ? `Year ${Math.max(1, new Date(item.taken_at).getFullYear() - 2025)}` : 'Unsorted',
            date: item.taken_at || '',
            uploader: item.uploader.name,
            bgGradient: 'linear-gradient(135deg, #365c52 0%, #17231f 100%)',
            fileUrl: await apiBlob(`/media/${item.id}/content`, currentUser),
            downloadUrl: `/api/media/${item.id}/download`,
          })));
          setMemories(memoriesWithUrls);
        }
      } catch (error) {
        setActivityLogs(existing => [
          error instanceof Error ? error.message : 'Memories could not be loaded.',
          ...existing,
        ]);
      }
    };
    void loadMedia();
  }, [currentUser]);

  const addGrowthMeasurement = async (measurement: {
    measured_at: string;
    height_cm: number | null;
    weight_kg: number | null;
    notes: string;
  }) => {
    if (!currentUser) return;
    setGrowthError('');
    try {
      const created = await apiRequest<GrowthMeasurement>('/growth-measurements', currentUser, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(measurement),
      });
      setGrowthMeasurements(existing => [created, ...existing]);
    } catch (error) {
      setGrowthError(error instanceof Error ? error.message : 'The growth entry could not be saved.');
      throw error;
    }
  };

  const [activeEraFilter, setActiveEraFilter] = useState<string>('All');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showAddGpForm, setShowAddGpForm] = useState(false);
  const [selectedGodparentDetails, setSelectedGodparentDetails] = useState<Godparent | null>(null);
  const [showAddExpenseForm, setShowAddExpenseForm] = useState(false);
  const [showAddRegistryForm, setShowAddRegistryForm] = useState(false);
  const [showAddCapsuleForm, setShowAddCapsuleForm] = useState(false);

  const [gifts, setGifts] = useState<Gift[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  const [godparents, setGodparents] = useState<Godparent[]>([]);

  // Activity Feeds state
  const [activityLogs, setActivityLogs] = useState<string[]>([
    'Your family activity will appear here as you add memories, registry items, and fund updates.'
  ]);

  useEffect(() => {
    if (!currentUser || currentUser.role !== 'parent') return;
    const loadGodparents = async () => {
      try {
        setGodparents(await apiRequest<Godparent[]>('/godparents', currentUser));
      } catch (error) {
        setActivityLogs(existing => [
          error instanceof Error ? error.message : 'Godparents could not be loaded.',
          ...existing,
        ]);
      }
    };
    void loadGodparents();
  }, [currentUser]);

  // Form states: Memory upload
  const [newMemTitle, setNewMemTitle] = useState('');
  const [newMemType, setNewMemType] = useState<'photo' | 'video'>('photo');
  const [newMemEra, setNewMemEra] = useState('Year 2');
  const [newMemDate, setNewMemDate] = useState('2026-07-19');
  const [newMemFile, setNewMemFile] = useState<File | null>(null);

  const handleUploadMemory = async (e: FormEvent) => {
    e.preventDefault();
    if (!newMemTitle.trim() || !newMemFile || !currentUser) return;

    const body = new FormData();
    body.append('file', newMemFile);
    body.append('caption', newMemTitle);
    body.append('taken_at', newMemDate);
    try {
      const uploaded = await apiRequest<{
        id: number;
        caption: string | null;
        file_type: 'image' | 'video';
        taken_at: string | null;
        uploader: { name: string };
      }>('/media', currentUser, { method: 'POST', body });
      const fileUrl = await apiBlob(`/media/${uploaded.id}/content`, currentUser);
      setMemories(existing => [{
        id: uploaded.id,
        title: uploaded.caption || newMemTitle,
        type: uploaded.file_type === 'video' ? 'video' : 'photo',
        era: uploaded.taken_at ? `Year ${Math.max(1, new Date(uploaded.taken_at).getFullYear() - 2025)}` : 'Unsorted',
        date: uploaded.taken_at || newMemDate,
        uploader: uploaded.uploader.name,
        bgGradient: 'linear-gradient(135deg, #365c52 0%, #17231f 100%)',
        fileUrl,
        downloadUrl: `/api/media/${uploaded.id}/download`,
      }, ...existing]);
      setActivityLogs([`${currentUser.name} uploaded "${newMemTitle}" memory.`, ...activityLogs]);
    } catch (error) {
      setActivityLogs([error instanceof Error ? error.message : 'The memory upload failed.', ...activityLogs]);
      return;
    }
    setNewMemTitle('');
    setNewMemFile(null);
    setShowAddCapsuleForm(false);
  };

  // Form states: Gift creation
  const [newGiftName, setNewGiftName] = useState('');
  const [newGiftPrice, setNewGiftPrice] = useState('');
  const [newGiftLink, setNewGiftLink] = useState('');
  const [newGiftEvent, setNewGiftEvent] = useState('2nd Birthday');

  const handleAddGift = async (e: FormEvent) => {
    e.preventDefault();
    if (!newGiftName.trim() || !newGiftPrice || !currentUser) return;

    try {
      const newGift = await apiRequest<Gift>('/gifts', currentUser, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newGiftName.trim(),
          price: Number(newGiftPrice),
          link: newGiftLink || null,
          event: newGiftEvent,
        }),
      });
      setGifts(existing => [newGift, ...existing]);
      setActivityLogs(existing => [`${currentUser.name} added "${newGiftName}" to the gift registry.`, ...existing]);
    } catch (error) {
      setActivityLogs(existing => [
        error instanceof Error ? error.message : 'The registry item could not be saved.',
        ...existing,
      ]);
      return;
    }
    setNewGiftName('');
    setNewGiftPrice('');
    setNewGiftLink('');
    setShowAddRegistryForm(false);
  };

  const handleClaimGift = async (giftId: number) => {
    if (!currentUser) return;
    try {
      const claimedGift = await apiRequest<Gift>(`/gifts/${giftId}/claim`, currentUser, { method: 'POST' });
      setGifts(existing => existing.map(g => g.id === giftId ? claimedGift : g));
      const targetedGift = gifts.find(g => g.id === giftId);
      if (targetedGift) {
        setActivityLogs(existing => [`${currentUser.name} pledged & claimed "${targetedGift.name}".`, ...existing]);
      }
    } catch (error) {
      setActivityLogs(existing => [
        error instanceof Error ? error.message : 'The gift could not be claimed.',
        ...existing,
      ]);
    }
  };

  // Form states: Expense creation
  const [newExpAmount, setNewExpAmount] = useState('');
  const [newExpFund, setNewExpFund] = useState<'College Fund' | '2nd Birthday Fund' | 'Clothing & Daily Care'>('Clothing & Daily Care');
  const [newExpDesc, setNewExpDesc] = useState('');
  const [newContributionAmount, setNewContributionAmount] = useState('');
  const [newContributionFund, setNewContributionFund] = useState<'College Fund' | '2nd Birthday Fund' | 'Clothing & Daily Care'>('College Fund');
  const [newContributionNotes, setNewContributionNotes] = useState('');

  const handleLogExpense = async (e: FormEvent) => {
    e.preventDefault();
    if (!newExpAmount || !newExpDesc.trim() || !currentUser) return;

    let newTx: Transaction;
    try {
      newTx = await apiRequest<Transaction>('/funds/expenses', currentUser, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fund: newExpFund,
          amount: Number(newExpAmount),
          description: newExpDesc.trim(),
          date: new Date().toISOString().split('T')[0],
        }),
      });
    } catch (error) {
      setActivityLogs(existing => [
        error instanceof Error ? error.message : 'The expense could not be saved.',
        ...existing,
      ]);
      return;
    }
    setTransactions(existing => [newTx, ...existing]);
    setActivityLogs(existing => [`Expense of ₱${Math.abs(newTx.amount)} logged under ${newExpFund} for "${newExpDesc}".`, ...existing]);
    setNewExpAmount('');
    setNewExpDesc('');
    setShowAddExpenseForm(false);
  };

  const handleAddContribution = async (e: FormEvent) => {
    e.preventDefault();
    if (!currentUser || !newContributionAmount) return;
    const contribution = await apiRequest<Transaction>('/funds/contributions', currentUser, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fund: newContributionFund,
        amount: Number(newContributionAmount),
        notes: newContributionNotes.trim() || null,
        date: new Date().toISOString().split('T')[0],
      }),
    });
    setTransactions(existing => [contribution, ...existing]);
    setActivityLogs(existing => [`${currentUser.name} added a ₱${contribution.amount.toLocaleString()} contribution.`, ...existing]);
    setNewContributionAmount('');
    setNewContributionNotes('');
  };

  // Godparent Link Creation Form States
  const [gpName, setGpName] = useState('');
  const [gpEmail, setGpEmail] = useState('');
  const [gpPassword, setGpPassword] = useState('');
  const [gpRole, setGpRole] = useState<'Godfather' | 'Godmother'>('Godfather');
  const [gpLoading, setGpLoading] = useState(false);
  const [gpSuccessMsg, setGpSuccessMsg] = useState('');
  const [gpAvatarImg, setGpAvatarImg] = useState<string | null>(null);

  const handleCreateGodparent = async (e: FormEvent) => {
    e.preventDefault();
    setGpLoading(true);
    setGpSuccessMsg('');

    try {
      const response = await fetch(`${apiBase}/godparents`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${currentUser?.token || ''}`
        },
        body: JSON.stringify({
          name: gpName,
          email: gpEmail,
          password: gpPassword,
          role: gpRole
        })
      });

      const data = await response.json();

      if (response.ok) {
        setGpSuccessMsg(`Godparent linked successfully! Secure credentials generated.`);
        const newGp: Godparent = {
          id: data.user?.id || Date.now(),
          name: gpName,
          email: gpEmail,
          role: gpRole,
          avatar: gpName.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2),
          avatarImg: gpAvatarImg || undefined,
          contributions: '₱0'
        };
        setGodparents([...godparents, newGp]);
        setActivityLogs([`Parent added a new Godparent linkage for ${gpName}.`, ...activityLogs]);
        setGpName('');
        setGpEmail('');
        setGpPassword('');
        setGpAvatarImg(null);
        setTimeout(() => {
          setShowAddGpForm(false);
          setGpSuccessMsg('');
        }, 1500);
      } else {
        setGpSuccessMsg(`Error: ${data.message || 'Validation failed. Check credentials.'}`);
      }
    } catch (error) {
      setGpSuccessMsg(error instanceof Error ? `Error: ${error.message}` : 'Error: Unable to link godparent.');
    } finally {
      setGpLoading(false);
    }
  };

  const handleAddPaymentMethod = async (e: FormEvent) => {
    e.preventDefault();
    if (!newPmName.trim() || !newPmIdentifier.trim() || !currentUser) return;
    const newPm = await apiRequest<PaymentMethod>('/payment-methods', currentUser, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: newPmType,
        name: newPmName.trim(),
        identifier: newPmIdentifier.trim(),
        detail: newPmType === 'Bank' ? newPmDetail : null,
      }),
    });
    setPaymentMethods(existing => [newPm, ...existing]);
    setSettingsSuccessMsg('Payment method added successfully!');
    setNewPmName('');
    setNewPmIdentifier('');
    setShowAddPaymentForm(false);
    setTimeout(() => setSettingsSuccessMsg(''), 2000);
  };

  const handleRemovePaymentMethod = async (id: number) => {
    if (!currentUser) return;
    await apiRequest(`/payment-methods/${id}`, currentUser, { method: 'DELETE' });
    setPaymentMethods(existing => existing.filter(method => method.id !== id));
  };

  const handleUpdateProfile = async (name: string) => {
    if (!currentUser) return;
    const updated = await apiRequest<Pick<CurrentUser, 'id' | 'name' | 'email' | 'role'>>('/account', currentUser, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: name.trim() }),
    });
    const nextUser = { ...currentUser, ...updated };
    setCurrentUser(nextUser);
    sessionStorage.setItem('caleesi-user', JSON.stringify(nextUser));
    setSettingsSuccessMsg('Profile updated successfully.');
  };

  const handleChangePassword = async (currentPassword: string, password: string) => {
    if (!currentUser) return;
    await apiRequest('/account/password', currentUser, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        current_password: currentPassword,
        password,
        password_confirmation: password,
      }),
    });
    setSettingsSuccessMsg('Password updated successfully.');
  };

  // Fund Balances calculation
  const getFundBalance = (fundName: 'College Fund' | '2nd Birthday Fund' | 'Clothing & Daily Care') => {
    return transactions
      .filter(t => t.fund === fundName)
      .reduce((sum, t) => sum + t.amount, 0);
  };

  const collegeBalance = getFundBalance('College Fund');
  const birthdayBalance = getFundBalance('2nd Birthday Fund');
  const clothingBalance = getFundBalance('Clothing & Daily Care');
  const totalVillageBalance = collegeBalance + birthdayBalance + clothingBalance;

  return {
    activeTab, setActiveTab,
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
    gpSettingsSuccessMsg, setGpSettingsSuccessMsg,
    activeGpSettingsSubTab, setActiveGpSettingsSubTab,
    activeSettingsSubTab, setActiveSettingsSubTab,
    paymentMethods, setPaymentMethods,
    newPmType, setNewPmType,
    newPmName, setNewPmName,
    newPmIdentifier, setNewPmIdentifier,
    newPmDetail, setNewPmDetail,
    showAddPaymentForm, setShowAddPaymentForm,
    currentUser, setCurrentUser,
    loginError, isLoggingIn, handleLogin, handleLogout,
    ageString, setAgeString,
    memories, setMemories,
    growthMeasurements,
    growthError, addGrowthMeasurement,
    messages, loadMessages, sendMessage,
    conversations, loadConversations, loadConversationMessages, sendConversationMessage, createConversation,
    activeEraFilter, setActiveEraFilter,
    sidebarCollapsed, setSidebarCollapsed,
    showAddGpForm, setShowAddGpForm,
    selectedGodparentDetails, setSelectedGodparentDetails,
    showAddExpenseForm, setShowAddExpenseForm,
    showAddRegistryForm, setShowAddRegistryForm,
    showAddCapsuleForm, setShowAddCapsuleForm,
    gifts, setGifts,
    transactions, setTransactions,
    godparents, setGodparents,
    activityLogs, setActivityLogs,
    newMemTitle, setNewMemTitle,
    newMemType, setNewMemType,
    newMemEra, setNewMemEra,
    newMemDate, setNewMemDate,
    newMemFile, setNewMemFile,
    handleUploadMemory,
    newGiftName, setNewGiftName,
    newGiftPrice, setNewGiftPrice,
    newGiftLink, setNewGiftLink,
    newGiftEvent, setNewGiftEvent,
    handleAddGift,
    handleClaimGift,
    newExpAmount, setNewExpAmount,
    newExpFund, setNewExpFund,
    newExpDesc, setNewExpDesc,
    handleLogExpense,
    newContributionAmount, setNewContributionAmount, newContributionFund, setNewContributionFund,
    newContributionNotes, setNewContributionNotes, handleAddContribution,
    gpName, setGpName,
    gpEmail, setGpEmail,
    gpPassword, setGpPassword,
    gpRole, setGpRole,
    gpLoading, setGpLoading,
    gpSuccessMsg, setGpSuccessMsg,
    gpAvatarImg, setGpAvatarImg,
    handleCreateGodparent,
    handleAddPaymentMethod, handleRemovePaymentMethod, handleUpdateProfile, handleChangePassword,
    getFundBalance,
    collegeBalance,
    birthdayBalance,
    clothingBalance,
    totalVillageBalance
  };
}
