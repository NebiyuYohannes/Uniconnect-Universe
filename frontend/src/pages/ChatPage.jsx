import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/client';

const ChatPage = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const { contactId } = useParams();
    
    const [contacts, setContacts] = useState([]);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const messagesEndRef = useRef(null);

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }
        fetchContacts();
    }, [user, navigate]);

    useEffect(() => {
        if (contactId) {
            fetchMessages(contactId);
            
            
            const interval = setInterval(() => {
                fetchMessages(contactId, true);
            }, 5000);
            return () => clearInterval(interval);
        } else {
            setMessages([]);
        }
    }, [contactId]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const fetchContacts = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${import.meta.env.VITE_API_URL || '/api'}/chat/contacts', {
                headers: { 
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            if (res.ok) {
                const data = await res.json();
                setContacts(data);
            }
            setLoading(false);
        } catch (err) {
            console.error('Failed to fetch contacts', err);
            setLoading(false);
        }
    };

    const fetchMessages = async (targetId, silent = false) => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${import.meta.env.VITE_API_URL || '/api'}/chat/history/${targetId}`, {
                headers: { 
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            if (res.ok) {
                const data = await res.json();
                setMessages(data);
                if (!silent) fetchContacts();
            }
        } catch (err) {
            console.error('Failed to fetch messages', err);
        }
    };

    const sendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !contactId) return;

        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${import.meta.env.VITE_API_URL || '/api'}/chat/send', {
                method: 'POST',
                headers: { 
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    receiverId: contactId,
                    content: newMessage
                })
            });
            
            if (res.ok) {
                const data = await res.json();
                setMessages([...messages, data]);
                setNewMessage('');
                fetchContacts();
            }
        } catch (err) {
            console.error('Failed to send message', err);
            alert('Failed to send message.');
        }
    };

    if (loading) return <div className="text-white text-center mt-20">Loading chats...</div>;

    return (
        <div className="max-w-6xl mx-auto mt-10 h-[calc(100vh-120px)] bg-gray-900 border border-gray-800 rounded-xl flex overflow-hidden shadow-2xl">
            {}
            <div className="w-1/3 border-r border-gray-800 flex flex-col bg-gray-950">
                <div className="p-4 border-b border-gray-800">
                    <h2 className="text-xl font-bold text-white">Messages</h2>
                </div>
                <div className="flex-1 overflow-y-auto custom-scrollbar">
                    {contacts.length === 0 ? (
                        <div className="p-6 text-center text-gray-500">No active conversations.</div>
                    ) : (
                        contacts.map((c) => (
                            <div 
                                key={c.contactId}
                                onClick={() => navigate(`/chat/${c.contactId}`)}
                                className={`p-4 border-b border-gray-800/50 cursor-pointer transition-colors ${contactId === c.contactId ? 'bg-indigo-900/30 border-l-4 border-l-indigo-500' : 'hover:bg-gray-900 border-l-4 border-l-transparent'}`}
                            >
                                <div className="flex justify-between items-start mb-1">
                                    <h3 className="font-semibold text-gray-200">{c.contactName}</h3>
                                    {c.lastMessageAt && (
                                        <span className="text-xs text-gray-500">
                                            {new Date(c.lastMessageAt).toLocaleDateString()}
                                        </span>
                                    )}
                                </div>
                                <div className="flex justify-between items-center">
                                    <p className="text-sm text-gray-400 truncate pr-2">
                                        {c.lastMessage || 'No messages yet'}
                                    </p>
                                    {c.unreadCount > 0 && (
                                        <span className="bg-indigo-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                                            {c.unreadCount}
                                        </span>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {}
            <div className="flex-1 flex flex-col bg-gray-900 relative">
                {!contactId ? (
                    <div className="flex-1 flex items-center justify-center text-gray-500">
                        <div className="text-center">
                            <svg className="w-16 h-16 mx-auto mb-4 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                            </svg>
                            <p>Select a conversation to start messaging</p>
                        </div>
                    </div>
                ) : (
                    <>
                        <div className="p-4 border-b border-gray-800 bg-gray-950 flex items-center shadow-md z-10">
                            <h3 className="text-lg font-bold text-white">
                                {contacts.find(c => c.contactId === contactId)?.contactName || 'Chat'}
                            </h3>
                        </div>
                        
                        <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
                            {messages.map((msg) => {
                                const isMine = msg.senderId === user.id;
                                return (
                                    <div key={msg.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                                        <div className={`max-w-[70%] rounded-2xl px-5 py-3 ${isMine ? 'bg-indigo-600 text-white rounded-br-sm' : 'bg-gray-800 text-gray-200 rounded-bl-sm border border-gray-700'}`}>
                                            <p className="text-sm">{msg.content}</p>
                                            <div className={`text-[10px] mt-1 ${isMine ? 'text-indigo-200 text-right' : 'text-gray-500'}`}>
                                                {new Date(msg.sentAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                            <div ref={messagesEndRef} />
                        </div>

                        <div className="p-4 bg-gray-950 border-t border-gray-800">
                            <form onSubmit={sendMessage} className="flex gap-3">
                                <input
                                    type="text"
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                    placeholder="Type your message..."
                                    className="flex-1 bg-gray-900 border border-gray-700 rounded-full px-5 py-3 text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                                />
                                <button 
                                    type="submit"
                                    disabled={!newMessage.trim()}
                                    className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-full p-3 transition-colors flex items-center justify-center w-12 h-12"
                                >
                                    <svg className="w-5 h-5 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                                    </svg>
                                </button>
                            </form>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default ChatPage;
