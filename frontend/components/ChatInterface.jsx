"use client";

import { useState, useEffect, useRef } from "react";
import { useChat } from "../hooks/useChat";
import { Send, Search, Phone, Video, MoreVertical, ArrowLeft, Smile, Paperclip } from "lucide-react";

export default function ChatInterface() {
  const { chats, activeChat, activeChatId, setActiveChatId, sendMessage, searchUsers, startConversation, isTyping, markAsRead, loading } = useChat();
  const [inputText, setInputText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [userResults, setUserResults] = useState([]);
  const [searchError, setSearchError] = useState("");
  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeChat?.messages, isTyping]);

  useEffect(() => {
    const query = searchQuery.trim();
    if (query.length < 2) {
      setUserResults([]);
      setSearchError("");
      return undefined;
    }
    const timer = setTimeout(async () => {
      try {
        setUserResults(await searchUsers(query));
        setSearchError("");
      } catch {
        setUserResults([]);
        setSearchError("Could not search users");
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery, searchUsers]);

  if (loading) {
    return (
      <div className="flex h-full min-h-[50vh] w-full items-center justify-center glass-panel lg:h-[85vh] lg:rounded-3xl">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-teal-500"></div>
      </div>
    );
  }

  const handleSend = () => {
    if (inputText.trim()) {
        sendMessage(inputText);
        setInputText("");
    }
  };

  const handleKeyDown = (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          handleSend();
      }
  };

  return (
    <div className="relative mx-auto flex h-full w-full max-w-6xl overflow-hidden border border-default bg-surface shadow-2xl lg:h-[85vh] lg:rounded-3xl glass-panel">

      {/* === LEFT SIDEBAR (CHAT LIST) === */}
      <div className={`absolute z-20 flex h-full w-full flex-col border-r border-default bg-canvas/95 backdrop-blur-xl transition-transform duration-300 lg:relative lg:w-[350px] lg:bg-canvas/40 ${activeChatId ? '-translate-x-full lg:translate-x-0' : 'translate-x-0'}`}>

        {/* Header */}
        <div className="p-6 border-b border-default">
            <h2 className="text-2xl font-bold text-primary mb-4">Messages</h2>
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={18} />
                <input
                    type="text"
                    placeholder="Find a traveler..."
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    className="w-full bg-subtle border border-default rounded-xl py-2.5 pl-10 pr-4 text-sm text-primary placeholder:text-muted focus:outline-none focus:border-teal-500/50 transition-all"
                />
            </div>
            {searchQuery.trim().length >= 2 && (
              <div className="mt-3 space-y-1">
                {searchError && <p className="px-2 text-xs text-brand">{searchError}</p>}
                {userResults.map((user) => (
                  <button key={user.id} onClick={async () => { const ok = await startConversation(user.id); if (ok) { setSearchQuery(""); setUserResults([]); } }} className="w-full flex items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-subtle">
                    <img src={user.avatar || "/avatar-default.png"} alt="" className="h-9 w-9 rounded-full object-cover" />
                    <span className="min-w-0"><span className="block text-sm text-primary truncate">{user.name || user.username}</span><span className="block text-xs text-muted">@{user.username || "traveler"}</span></span>
                  </button>
                ))}
                {!searchError && userResults.length === 0 && <p className="px-2 text-xs text-muted">No travelers found.</p>}
              </div>
            )}
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto custom-scrollbar">
            {chats.map(chat => (
                <div
                    key={chat.id}
                    onClick={() => { setActiveChatId(chat.id); markAsRead(chat.id); }}
                    className={`p-4 flex items-center gap-4 cursor-pointer transition-all hover:bg-subtle ${activeChatId === chat.id ? 'bg-subtle border-l-4 border-teal-500' : 'border-l-4 border-transparent'}`}
                >
                    <div className="relative">
                        <img src={chat.avatar} alt={chat.name} className="w-12 h-12 rounded-full object-cover" />
                        {chat.isOnline && <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-canvas"></div>}
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-center mb-1">
                            <h3 className="font-bold text-primary truncate">{chat.name}</h3>
                            <span className="text-xs text-muted">{chat.timestamp}</span>
                        </div>
                        <p className={`text-sm truncate ${chat.unread > 0 ? 'text-primary font-bold' : 'text-muted'}`}>
                            {chat.lastMessage}
                        </p>
                    </div>
                    {chat.unread > 0 && (
                        <div className="w-5 h-5 bg-brand rounded-full flex items-center justify-center text-[10px] font-bold text-brand-ink">
                            {chat.unread}
                        </div>
                    )}
                </div>
            ))}
        </div>
      </div>

      {/* === RIGHT SIDE (CHAT WINDOW) === */}
      <div className={`absolute z-10 flex h-full w-full flex-1 flex-col bg-canvas/90 backdrop-blur-md transition-transform duration-300 lg:relative lg:bg-canvas/20 ${activeChatId ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}`}>

        {activeChat ? (
            <>
                {/* Chat Header */}
                <div className="px-3 py-3 sm:p-4 border-b border-default flex justify-between items-center gap-2 bg-canvas/40 backdrop-blur-xl">
                    <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                        <button onClick={() => setActiveChatId(null)} className="lg:hidden shrink-0 p-2 -ml-1 text-muted hover:text-primary" aria-label="Back to messages">
                            <ArrowLeft size={20} />
                        </button>
                        <img src={activeChat.avatar} alt={activeChat.name} className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-full object-cover" />
                        <div className="min-w-0">
                            <h3 className="font-bold text-primary truncate">{activeChat.name}</h3>
                            <span className="text-xs text-secondary flex items-center gap-1">
                                {activeChat.isOnline ? 'Online' : 'Offline'}
                            </span>
                        </div>
                    </div>
                    <div className="flex items-center gap-3 sm:gap-4 shrink-0 text-muted">
                        <Phone className="hover:text-primary cursor-pointer transition-colors" size={18} />
                        <Video className="hover:text-primary cursor-pointer transition-colors" size={18} />
                        <MoreVertical className="hover:text-primary cursor-pointer transition-colors" size={18} />
                    </div>
                </div>

                {/* Messages Area */}
                <div className="flex-1 overflow-y-auto p-3 sm:p-4 lg:p-6 space-y-6 custom-scrollbar">
                    {activeChat.messages.map((msg) => (
                        <div key={msg.id} className={`flex ${msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[85%] lg:max-w-[60%] rounded-2xl px-4 py-3 sm:px-5 shadow-md ${
                                msg.sender === 'me'
                                ? 'bg-brand text-brand-ink rounded-tr-none'
                                : 'bg-subtle text-primary rounded-tl-none border border-default'
                            }`}>
                                <p className="text-sm lg:text-base leading-relaxed break-words">{msg.text}</p>
                                <span className={`text-[10px] block text-right mt-1 opacity-70 ${msg.sender === 'me' ? 'text-brand-ink/70' : 'text-muted'}`}>
                                    {msg.time}
                                </span>
                            </div>
                        </div>
                    ))}

                    {/* Typing Indicator */}
                    {isTyping && (
                        <div className="flex justify-start">
                            <div className="bg-subtle rounded-2xl rounded-tl-none px-4 py-3 border border-default flex items-center gap-1">
                                <span className="w-2 h-2 bg-muted rounded-full animate-bounce"></span>
                                <span className="w-2 h-2 bg-muted rounded-full animate-bounce delay-75"></span>
                                <span className="w-2 h-2 bg-muted rounded-full animate-bounce delay-150"></span>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className="p-2.5 sm:p-4 border-t border-default bg-canvas/40 backdrop-blur-xl">
                    <div className="flex items-center gap-2 sm:gap-3 bg-surface/50 border border-default rounded-full px-3 py-1.5 sm:px-4 sm:py-2">
                        <button type="button" className="shrink-0 text-muted hover:text-primary transition-colors"><Smile size={20} /></button>
                        <button type="button" className="shrink-0 text-muted hover:text-primary transition-colors"><Paperclip size={20} /></button>
                        <input
                            type="text"
                            value={inputText}
                            onChange={(e) => setInputText(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Type a message..."
                            className="min-w-0 flex-1 bg-transparent text-sm sm:text-base text-primary placeholder:text-muted focus:outline-none py-1.5 sm:py-2"
                        />
                        <button
                            type="button"
                            onClick={handleSend}
                            disabled={!inputText.trim()}
                            aria-label="Send message"
                            className={`shrink-0 p-2 rounded-full transition-all ${inputText.trim() ? 'bg-brand text-brand-ink hover:scale-110' : 'bg-subtle text-muted'}`}
                        >
                            <Send size={18} />
                        </button>
                    </div>
                </div>
            </>
        ) : (
            <div className="hidden lg:flex flex-1 flex-col items-center justify-center text-muted">
                <div className="w-20 h-20 bg-surface rounded-full flex items-center justify-center mb-4 border border-default">
                    <Send size={32} className="text-secondary ml-1" />
                </div>
                <h3 className="text-xl font-bold text-primary mb-2">Your Messages</h3>
                <p>Select a chat to start messaging</p>
            </div>
        )}

      </div>
    </div>
  );
}
