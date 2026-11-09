export interface CurrentUser {
  id: number;
  name: string;
  email: string;
  role: 'parent' | 'godparent';
  token: string;
}

export type AppTab = 'landing' | 'dashboard' | 'capsule' | 'registry' | 'treasury' | 'godparents' | 'messages' | 'settings';

export interface Memory {
  id: number;
  title: string;
  type: 'photo' | 'video';
  era: string;
  date: string;
  uploader: string;
  duration?: string;
  bgGradient: string;
  fileUrl?: string;
  downloadUrl?: string;
}

export interface GrowthMeasurement {
  id: number;
  measured_at: string;
  height_cm: number | null;
  weight_kg: number | null;
  notes: string | null;
  recorder?: { id: number; name: string };
}

export interface Message {
  id: number;
  sender_id: number;
  recipient_id: number | null;
  conversation_id?: number | null;
  body: string;
  read_at: string | null;
  created_at: string;
  sender: { id: number; name: string };
  recipient: { id: number; name: string } | null;
}

export interface Conversation {
  id: number;
  type: 'group' | 'direct';
  name: string | null;
  pinned_note: string | null;
  highlighted_user_id: number | null;
  highlightedUser: { id: number; name: string; role: 'parent' | 'godparent' } | null;
  members: Array<{ id: number; name: string; role: 'parent' | 'godparent' }>;
  messages: Message[];
}

export interface Gift {
  id: number;
  name: string;
  price: number;
  link: string;
  event: string;
  status: 'Unassigned' | 'Claimed';
  claimedBy: string | null;
}

export interface Transaction {
  id: number;
  type: 'contribution' | 'expense';
  user: string;
  amount: number;
  fund: 'College Fund' | '2nd Birthday Fund' | 'Clothing & Daily Care';
  date: string;
  description: string;
}

export interface Godparent {
  id: number;
  name: string;
  email: string;
  role: 'Godfather' | 'Godmother';
  avatar: string;
  avatarImg?: string;
  contributions: string;
}

export interface PaymentMethod {
  id: number;
  type: 'GCash' | 'Bank';
  name: string;
  identifier: string;
  detail?: string;
}
