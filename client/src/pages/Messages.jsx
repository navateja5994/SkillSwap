import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { 
  MessageSquare, 
  Send, 
  User, 
  Circle, 
  CheckCheck, 
  Search, 
  Calendar,
  Sparkles
} from 'lucide-react';
import API from '../services/api';

const Messages = () => {
  const { user } = useAuth();
  const { socket, onlineUsers } = useSocket();
  const [searchParams] = useSearchParams();
  const preselectedUserId = searchParams.get('user');

  const [connections, setConnections] = useState([]);
  const [activePartner, setActivePartner] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [typingUser, setTypingUser] = useState('');
  const [loading, setLoading] = useState(true);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchConnections();
  }, []);

  useEffect(() => {
    if (activePartner?._id) {
      fetchMessages(activePartner._id);
      
      if (socket) {
        const room = getRoomId(user._id, activePartner._id);
        socket.emit('join_chat', room);
      }
    }
  }, [activePartner?._id, socket]);

  // Listen for socket events
  useEffect(() => {
    if (!socket) return;

    const handleReceiveMessage = (msg) => {
      if (activePartner && (msg.sender?._id === activePartner._id || msg.sender === activePartner._id)) {
        setMessages((prev) => [...prev, msg]);
      }
    };

    const handleTyping = ({ senderName }) => {
      setIsTyping(true);
      setTypingUser(senderName);
    };

    const handleStopTyping = () => {
      setIsTyping(false);
    };

    socket.on('receive_message', handleReceiveMessage);
    socket.on('typing', handleTyping);
    socket.on('stop_typing', handleStopTyping);

    return () => {
      socket.off('receive_message', handleReceiveMessage);
      socket.off('typing', handleTyping);
      socket.off('stop_typing', handleStopTyping);
    };
  }, [socket, activePartner]);

  // Auto scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchConnections = async () => {
    try {
      setLoading(true);
      const { data } = await API.get('/connections/my-connections');
      setConnections(data || []);

      if (data.length > 0) {
        if (preselectedUserId) {
          const match = data.find(c => c.partner?._id === preselectedUserId);
          if (match) setActivePartner(match.partner);
          else setActivePartner(data[0].partner);
        } else {
          setActivePartner(data[0].partner);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (partnerId) => {
    try {
      const { data } = await API.get(`/messages/${partnerId}`);
      setMessages(data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const getRoomId = (userId1, userId2) => {
    return [userId1, userId2].sort().join('_');
  };

  const handleInputChange = (e) => {
    setInputText(e.target.value);
    if (!socket || !activePartner) return;

    const room = getRoomId(user._id, activePartner._id);
    if (e.target.value.trim().length > 0) {
      socket.emit('typing', { room, senderName: user.name });
    } else {
      socket.emit('stop_typing', { room });
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputText.trim() || !activePartner) return;

    const content = inputText;
    setInputText('');

    if (socket) {
      const room = getRoomId(user._id, activePartner._id);
      socket.emit('stop_typing', { room });
    }

    try {
      const { data } = await API.post('/messages', {
        receiverId: activePartner._id,
        message: content
      });

      setMessages((prev) => [...prev, data]);

      // Emit socket message to partner
      if (socket) {
        const room = getRoomId(user._id, activePartner._id);
        socket.emit('send_message', {
          ...data,
          room
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 flex gap-8">
      <Sidebar />

      <main className="flex-1 min-w-0 glass-panel rounded-3xl border border-slate-800 h-[calc(100vh-6rem)] flex overflow-hidden">
        
        {/* Left Connections List Sidebar */}
        <div className="w-80 border-r border-slate-800 flex flex-col bg-slate-950/40">
          <div className="p-4 border-b border-slate-800">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-indigo-400" />
              SkillSwap Messages
            </h2>
            <p className="text-[11px] text-slate-400 mt-0.5">Real-time chat with active connections</p>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {connections.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">
                No active connections. Accept requests to start chatting!
              </div>
            ) : (
              connections.map((c) => {
                const partner = c.partner;
                const isSelected = activePartner?._id === partner?._id;
                const isOnline = onlineUsers.has(partner?._id) || partner?.isOnline;

                return (
                  <button
                    key={c.connectionId}
                    onClick={() => setActivePartner(partner)}
                    className={`w-full p-3 rounded-2xl flex items-center gap-3 transition-all text-left ${
                      isSelected
                        ? 'bg-indigo-600/20 border border-indigo-500/40 text-white'
                        : 'hover:bg-slate-900/60 text-slate-300'
                    }`}
                  >
                    <div className="relative">
                      <img
                        src={partner?.profileImage || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400'}
                        alt={partner?.name}
                        className="w-10 h-10 rounded-xl object-cover"
                      />
                      {isOnline && (
                        <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-slate-950" title="Online" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="text-xs font-bold truncate text-white">{partner?.name}</h4>
                      <p className="text-[10px] text-slate-400 truncate">{partner?.profession || 'Skill Swapper'}</p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Active Chat Window */}
        <div className="flex-1 flex flex-col bg-slate-900/20 min-w-0">
          {activePartner ? (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b border-slate-800 flex items-center justify-between glass-panel">
                <div className="flex items-center gap-3">
                  <img
                    src={activePartner.profileImage || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400'}
                    alt={activePartner.name}
                    className="w-10 h-10 rounded-xl object-cover"
                  />
                  <div>
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      {activePartner.name}
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                        onlineUsers.has(activePartner._id) || activePartner.isOnline
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : 'bg-slate-800 text-slate-400'
                      }`}>
                        {onlineUsers.has(activePartner._id) || activePartner.isOnline ? '🟢 Online' : '⚪ Offline'}
                      </span>
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      Teaches: {activePartner.skillsToTeach?.map(s => s.name).join(', ') || 'Web Skills'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Message Log */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.map((m) => {
                  const isMe = (m.sender?._id || m.sender) === user._id;
                  return (
                    <div
                      key={m._id}
                      className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-md p-3.5 rounded-2xl text-xs leading-relaxed shadow-lg ${
                          isMe
                            ? 'gradient-bg text-white rounded-br-none'
                            : 'bg-slate-800 text-slate-200 rounded-bl-none border border-slate-700/80'
                        }`}
                      >
                        {m.message}
                      </div>
                      <span className="text-[10px] text-slate-500 mt-1 font-mono px-1">
                        {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  );
                })}

                {/* Typing Indicator */}
                {isTyping && (
                  <div className="flex items-center gap-2 text-xs text-indigo-400 italic font-mono bg-slate-900/60 p-2 rounded-xl w-max">
                    <span className="w-2 h-2 rounded-full bg-indigo-400 animate-ping" />
                    {typingUser || activePartner.name} is typing...
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Message Input Footer */}
              <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-800 glass-panel flex items-center gap-2">
                <input
                  type="text"
                  placeholder={`Type a message to ${activePartner.name}...`}
                  value={inputText}
                  onChange={handleInputChange}
                  className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="submit"
                  disabled={!inputText.trim()}
                  className="p-2.5 rounded-xl gradient-bg text-white shadow-lg shadow-indigo-500/20 disabled:opacity-40 hover:scale-105 transition-all"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center p-12 text-center text-slate-400 text-xs">
              Select a connection to start real-time messaging.
            </div>
          )}
        </div>

      </main>
    </div>
  );
};

export default Messages;
