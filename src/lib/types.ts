export type User = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  profilePictureUrl?: string;
  totalTasksCompleted: number;
  averageRating: number;
  totalRatings?: number;
  description?: string;
  dateOfBirth?: string;
  languages?: string[];
  joinedDate?: string;
};

export type HelpRequest = {
  id: string;
  title: string;
  description: string;
  category: 'Errands' | 'Tech' | 'Support' | 'Gardening' | 'Moving' | 'Other';
  location: {
    lat: number;
    lng: number;
    postalCode: string;
    address: string;
  };
  date: string; // ISO string for when help is needed
  createdAt: string; // ISO string for when request was created
  createdBy: string; // userID
  status: 'open' | 'accepted' | 'completed' | 'cancelled';
  acceptedResponderIds?: string[]; // userID
};

export type Interest = {
  userId: string;
  requestId: string;
  status: 'pending' | 'accepted' | 'rejected';
  note?: string;
};

export type Response = {
  id: string;
  requestId: string;
  responderId: string;

  status: 'pending' | 'accepted' | 'rejected';
  timestamp: string; // ISO string
};

export type Rating = {
  id: string;
  fromUserId: string;
  toUserId: string;
  requestId: string;
  rating: number; // 1-5
  comment?: string;
  timestamp: string; // ISO string
};

export type Message = {
  id: string;
  conversationId: string;
  senderId: string;
  text: string;
  timestamp: string; // ISO string
  read: boolean;
};

export type Conversation = {
  id: string;
  participantIds: string[];
  lastMessage?: Message;
  requestId: string;
};
