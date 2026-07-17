
'use client';

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  useCallback,
  useMemo,
  type Dispatch,
  type SetStateAction,
} from 'react';
import type { Interest, Conversation, Message } from '@/lib/types';
import {
  CURRENT_USER_ID,
  normalizeUserId,
} from '@/lib/current-user';

type PanelView = 'inbox' | 'chat';
const SYSTEM_NOTE_PREFIX = '[SYSTEM] ';

interface AppContextType {
  interests: Interest[];
  setInterests: Dispatch<SetStateAction<Interest[]>>;
  conversations: Conversation[];
  messages: Message[];
  sendMessage: (conversationId: string, text: string) => void;
  markConversationRead: (conversationId: string) => void;
  isPanelOpen: boolean;
  panelView: PanelView;
  activeConversationId: string | null;
  openChat: (otherUserId: string, requestId: string, note?: string, noteAuthorId?: string) => void;
  logRequestDecision: (
    otherUserId: string,
    requestId: string,
    decision: 'accepted' | 'rejected'
  ) => void;
  openInbox: () => void;
  closePanel: () => void;
  showInbox: () => void;
  activeConversation: Conversation | undefined;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [interests, setInterests] = useState<Interest[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [panelView, setPanelView] = useState<PanelView>('inbox');
  const [activeConversationId, setActiveConversationId] = useState<
    string | null
  >(null);
  const [interestsHydrated, setInterestsHydrated] = useState(false);
  const [chatHydrated, setChatHydrated] = useState(false);

  const createLocalId = useCallback((prefix: string) => {
    return `${prefix}_${Date.now()}_${Math.floor(Math.random() * 1_000_000)}`;
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadLocalState() {
      let interestsLoaded = false;
      let chatLoaded = false;

      try {
        const [interestsRes, chatRes] = await Promise.all([
          fetch('/api/interests', { cache: 'no-store' }),
          fetch('/api/chat/state', { cache: 'no-store' }),
        ]);

        if (!cancelled && interestsRes.ok) {
          const data = (await interestsRes.json()) as { interests: Interest[] };
          setInterests(data.interests);
          interestsLoaded = true;
        }

        if (!cancelled && chatRes.ok) {
          const data = (await chatRes.json()) as {
            conversations: Conversation[];
            messages: Message[];
          };
          setConversations(data.conversations);
          setMessages(data.messages);
          chatLoaded = true;
        }
      } finally {
        if (!cancelled) {
          // Allow each domain to sync independently after its own successful load.
          setInterestsHydrated(interestsLoaded);
          setChatHydrated(chatLoaded);
        }
      }
    }

    void loadLocalState();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!interestsHydrated) return;
    void fetch('/api/interests', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ interests }),
    });
  }, [interests, interestsHydrated]);

  useEffect(() => {
    if (!chatHydrated) return;
    void fetch('/api/chat/state', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ conversations, messages }),
    });
  }, [conversations, messages, chatHydrated]);

  const openChat = useCallback(
    (otherUserId: string, requestId: string, note?: string, noteAuthorId?: string) => {
      if (!chatHydrated) {
        setChatHydrated(true);
      }

      const sortedParticipants = [CURRENT_USER_ID, otherUserId].sort();
      const normalizedParticipants = sortedParticipants
        .map((id) => normalizeUserId(id))
        .sort();
      let conversation = conversations.find(
        (c) =>
          c.participantIds.length === 2 &&
          c.participantIds
            .map((id) => normalizeUserId(id))
            .sort()
            .every((id) => normalizedParticipants.includes(id)) &&
          c.requestId === requestId
      );

      if (!conversation) {
        const newConvoId = createLocalId('convo');
        conversation = {
          id: newConvoId,
          participantIds: sortedParticipants,
          requestId: requestId,
        };
        setConversations((prev) => [...prev, conversation as Conversation]);
        
        // If there was an interest note, add it as the first message
        if (note && noteAuthorId) {
            const newMsg = {
              id: createLocalId('msg'),
                conversationId: newConvoId,
                senderId: noteAuthorId,
                text: note,
                timestamp: new Date().toISOString(),
                read: false,
            };
            setMessages((prev) => [...prev, newMsg]);
            setConversations((prev) =>
              prev.map((c) =>
                c.id === newConvoId ? { ...c, lastMessage: newMsg } : c
              )
            );
        }

      }

      setActiveConversationId(conversation.id);
      setPanelView('chat');
      setIsPanelOpen(true);
    },
    [conversations, messages.length, createLocalId, chatHydrated]
  );

  const logRequestDecision = useCallback(
    (otherUserId: string, requestId: string, decision: 'accepted' | 'rejected') => {
      if (!chatHydrated) {
        setChatHydrated(true);
      }

      const sortedParticipants = [CURRENT_USER_ID, otherUserId].sort();
      const normalizedParticipants = sortedParticipants
        .map((id) => normalizeUserId(id))
        .sort();

      let conversation = conversations.find(
        (c) =>
          c.participantIds.length === 2 &&
          c.participantIds
            .map((id) => normalizeUserId(id))
            .sort()
            .every((id) => normalizedParticipants.includes(id)) &&
          c.requestId === requestId
      );

      if (!conversation && decision === 'accepted') {
        const newConvoId = createLocalId('convo');
        conversation = {
          id: newConvoId,
          participantIds: sortedParticipants,
          requestId,
        };
        setConversations((prev) => [...prev, conversation as Conversation]);
      }

      if (!conversation) {
        return;
      }

      const decisionText =
        decision === 'accepted'
          ? `${SYSTEM_NOTE_PREFIX}Request update: interest accepted.`
          : `${SYSTEM_NOTE_PREFIX}Request update: interest rejected.`;

      const systemMessage: Message = {
        id: createLocalId('msg'),
        conversationId: conversation.id,
        // Keep FK-safe sender while rendering as system note via text prefix.
        senderId: CURRENT_USER_ID,
        text: decisionText,
        timestamp: new Date().toISOString(),
        read: true,
      };

      setMessages((prev) => [...prev, systemMessage]);
      setConversations((prev) =>
        prev.map((c) =>
          c.id === conversation!.id ? { ...c, lastMessage: systemMessage } : c
        )
      );
    },
    [
      conversations,
      messages,
      createLocalId,
      chatHydrated,
    ]
  );

  const sendMessage = useCallback((conversationId: string, text: string) => {
    if (!chatHydrated) {
      setChatHydrated(true);
    }

    const newMsg: Message = {
      id: createLocalId('msg'),
      conversationId,
      senderId: CURRENT_USER_ID,
      text,
      timestamp: new Date().toISOString(),
      read: false,
    };

    setMessages((prev) => [...prev, newMsg]);
    setConversations((prev) =>
      prev.map((conversation) =>
        conversation.id === conversationId
          ? { ...conversation, lastMessage: newMsg }
          : conversation
      )
    );
  }, [createLocalId, chatHydrated]);

  const markConversationRead = useCallback((conversationId: string) => {
    setMessages((prev) =>
      prev.map((msg) =>
        msg.conversationId === conversationId && msg.senderId !== CURRENT_USER_ID
          ? { ...msg, read: true }
          : msg
      )
    );

    setConversations((prev) =>
      prev.map((conversation) => {
        if (
          conversation.id === conversationId &&
          conversation.lastMessage?.senderId !== CURRENT_USER_ID &&
          conversation.lastMessage
        ) {
          const updatedMessage: Message = {
            ...conversation.lastMessage,
            read: true,
          };
          return {
            ...conversation,
            lastMessage: updatedMessage,
          };
        }
        return conversation;
      })
    );
  }, []);

  const openInbox = useCallback(() => {
    setPanelView('inbox');
    setIsPanelOpen(true);
  }, []);

  const closePanel = useCallback(() => {
    setIsPanelOpen(false);
    // Give a moment for the panel to close before resetting conversation
    setTimeout(() => {
      setActiveConversationId(null);
    }, 300);
  }, []);

  const showInbox = useCallback(() => {
    setPanelView('inbox');
    setActiveConversationId(null);
  }, []);

  const activeConversation = useMemo(() => 
    conversations.find(c => c.id === activeConversationId), 
  [activeConversationId, conversations]);

  return (
    <AppContext.Provider
      value={{
        interests,
        setInterests,
        conversations,
        messages,
        sendMessage,
        markConversationRead,
        isPanelOpen,
        panelView,
        activeConversationId,
        openChat,
        logRequestDecision,
        openInbox,
        closePanel,
        showInbox,
        activeConversation,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
}
