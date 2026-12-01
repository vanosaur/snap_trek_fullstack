import { useState, useEffect, useCallback, useRef } from "react";
import api from "../utils/api";

let socketClientPromise;
function loadSocketClient() {
  if (typeof window === "undefined") return Promise.reject(new Error("Socket.IO requires a browser"));
  if (window.io) return Promise.resolve(window.io);
  if (!socketClientPromise) {
    const origin = String(api.defaults.baseURL || "").replace(/\/api\/?$/, "");
    socketClientPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = `${origin}/socket.io/socket.io.js`;
      script.async = true;
      script.onload = () => window.io ? resolve(window.io) : reject(new Error("Socket.IO client did not load"));
      script.onerror = () => reject(new Error("Could not load the chat client"));
      document.head.appendChild(script);
    });
  }
  return socketClientPromise;
}

const formatMessage = (message, currentUserId) => ({
  id: message.id,
  text: message.text,
  sender: message.senderId === currentUserId ? "me" : "them",
  time: new Date(message.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
});

export function useChat() {
  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);
  const [socketReady, setSocketReady] = useState(false);
  const socketRef = useRef(null);
  const activeChatRef = useRef(null);
  activeChatRef.current = activeChatId;

  const fetchConversations = useCallback(async () => {
    try {
      const { data } = await api.get("/chat/conversations");
      setChats(data.map((conversation) => {
        const other = conversation.participants.find((participant) => participant.id !== currentUser?.id);
        const last = conversation.messages[0];
        return {
          id: conversation.id,
          name: other?.name || `User ${other?.id || ""}`,
          username: `@${other?.username || "user"}`,
          avatar: other?.avatar || "/avatar-default.png",
          lastMessage: last?.text || "Start a conversation",
          timestamp: last ? new Date(last.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "",
          unread: 0,
          isOnline: false,
        };
      }));
    } catch (error) {
      console.error("Could not load conversations:", error.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  }, [currentUser]);

  const fetchMessages = useCallback(async (conversationId) => {
    if (!conversationId) return;
    try {
      const { data } = await api.get(`/chat/messages/${conversationId}`);
      setMessages(data.map((message) => formatMessage(message, currentUser?.id)));
    } catch (error) {
      console.error("Could not load messages:", error.response?.data?.message || error.message);
    }
  }, [currentUser]);

  useEffect(() => {
    let active = true;
    api.get("/auth/profile")
      .then(({ data }) => { if (active) setCurrentUser(data); })
      .catch(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!currentUser) return undefined;
    let active = true;
    fetchConversations();
    loadSocketClient().then((io) => {
      if (!active) return;
      const socket = io(String(api.defaults.baseURL).replace(/\/api\/?$/, ""), {
        withCredentials: true,
        transports: ["websocket", "polling"],
      });
      socketRef.current = socket;
      socket.on("connect", () => setSocketReady(true));
      socket.on("disconnect", () => setSocketReady(false));
      socket.on("connect_error", (error) => console.error("Chat connection failed:", error.message));
      socket.on("message:new", (message) => {
        if (message.conversationId === activeChatRef.current) {
          setMessages((previous) => previous.some((item) => item.id === message.id)
            ? previous
            : [...previous, formatMessage(message, currentUser.id)]);
        }
        fetchConversations();
      });
    }).catch((error) => console.error("Real-time chat is unavailable:", error.message));
    return () => {
      active = false;
      socketRef.current?.disconnect();
      socketRef.current = null;
      setSocketReady(false);
    };
  }, [currentUser, fetchConversations]);

  useEffect(() => {
    setMessages([]);
    if (!activeChatId) return;
    fetchMessages(activeChatId);
    const socket = socketRef.current;
    if (socket?.connected) socket.emit("conversation:join", activeChatId, (result) => {
      if (result?.error) console.error("Could not join chat:", result.error);
    });
  }, [activeChatId, fetchMessages, socketReady]);

  const sendMessage = useCallback(async (text) => {
    const cleanText = text.trim();
    if (!activeChatId || !cleanText || cleanText.length > 4000) return;
    const socket = socketRef.current;
    if (socket?.connected) {
      socket.emit("message:send", { conversationId: activeChatId, text: cleanText }, (result) => {
        if (result?.error) console.error("Message was not sent:", result.error);
        else if (result?.message) {
          setMessages((previous) => previous.some((message) => message.id === result.message.id)
            ? previous
            : [...previous, formatMessage(result.message, currentUser?.id)]);
          fetchConversations();
        }
      });
      return;
    }
    try {
      const { data } = await api.post("/chat/messages", { text: cleanText, conversationId: activeChatId });
      setMessages((previous) => previous.some((message) => message.id === data.id)
        ? previous
        : [...previous, formatMessage(data, currentUser?.id)]);
      fetchConversations();
    } catch (error) {
      console.error("Message was not sent:", error.response?.data?.message || error.message);
    }
  }, [activeChatId, currentUser, fetchConversations]);

  const searchUsers = useCallback(async (query) => {
    const { data } = await api.get("/users", { params: { search: query } });
    return data;
  }, []);

  const startConversation = useCallback(async (userId) => {
    try {
      const { data } = await api.post("/chat/conversations", { userId });
      await fetchConversations();
      setActiveChatId(data.id);
      return true;
    } catch (error) {
      console.error("Could not start conversation:", error.response?.data?.message || error.message);
      return false;
    }
  }, [fetchConversations]);

  const activeChat = chats.find((chat) => chat.id === activeChatId);
  return {
    chats,
    activeChat: activeChat ? { ...activeChat, messages } : null,
    activeChatId,
    setActiveChatId,
    sendMessage,
    searchUsers,
    startConversation,
    isTyping: false,
    loading,
    markAsRead: () => {},
  };
}
