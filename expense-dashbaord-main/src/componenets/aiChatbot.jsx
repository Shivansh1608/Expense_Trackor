import React, { useState, useEffect, useRef } from "react";
import { FiMessageSquare, FiSend, FiX, FiCpu } from "react-icons/fi";
import useStore from "../store";

const AiChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [inputMessage, setInputMessage] = useState("");
  const [messages, setMessages] = useState([
    {
      sender: "ai",
      text: "Hello! I am your My-Finance AI Advisor. How can I help you manage your money today?",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [isTyping, setIsTyping] = useState(false);
  
  const sendAiMessage = useStore((state) => state.sendAiMessage);
  const chatEndRef = useRef(null);

  const quickPrompts = [
    { label: "📊 Analyze Spending", text: "What are my category expenses?" },
    { label: "🏦 Account Balances", text: "How much money do I have?" },
    { label: "🎯 Savings Goals", text: "Show me my savings goals." },
    { label: "⏱️ Budget Limits", text: "How is my budget looking?" },
  ];

  // Auto-scroll to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleSendMessage = async (textToSend) => {
    const text = textToSend || inputMessage;
    if (!text.trim()) return;

    // Add user message
    const userMsg = {
      sender: "user",
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputMessage("");
    setIsTyping(true);

    try {
      const responseText = await sendAiMessage(text);
      
      const aiMsg = {
        sender: "ai",
        text: responseText,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      
      setMessages((prev) => [...prev, aiMsg]);
    } catch (error) {
      const errMsg = {
        sender: "ai",
        text: "Sorry, I had trouble communicating with the server. Please try again later.",
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSendMessage();
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Floating Action Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="w-14 h-14 bg-violet-750 hover:bg-violet-650 text-white rounded-full flex items-center justify-center shadow-2xl hover:scale-105 transition-all cursor-pointer border border-violet-600/30"
          style={{ backgroundColor: "#7c3aed" }} // Ensure fallback bg
        >
          <FiMessageSquare size={24} className="animate-pulse" />
        </button>
      )}

      {/* Expanded Chat Box */}
      {isOpen && (
        <div className="w-80 md:w-96 h-[500px] bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden transition-all duration-300 transform scale-100 origin-bottom-right">
          {/* Header */}
          <div className="px-5 py-4 bg-violet-700 text-white flex items-center justify-between shadow-md">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-white/10 rounded-full flex items-center justify-center">
                <FiCpu size={18} />
              </div>
              <div>
                <h4 className="font-semibold text-sm leading-tight">My-Finance AI</h4>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="w-2 h-2 bg-emerald-400 rounded-full animate-ping"></span>
                  <span className="text-xs text-violet-100">Online Advisor</span>
                </div>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-violet-100 hover:text-white p-1 hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
            >
              <FiX size={20} />
            </button>
          </div>

          {/* Messages Log */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50 dark:bg-slate-900/30">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex flex-col ${
                  msg.sender === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[85%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                    msg.sender === "user"
                      ? "bg-violet-650 text-white rounded-br-none"
                      : "bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-100 dark:border-slate-800 rounded-bl-none shadow-sm"
                  }`}
                  style={msg.sender === "user" ? { backgroundColor: "#8b5cf6" } : {}}
                >
                  <p className="whitespace-pre-line text-[13px]">{msg.text}</p>
                </div>
                <span className="text-[10px] text-gray-400 mt-1 px-1">
                  {msg.time}
                </span>
              </div>
            ))}

            {isTyping && (
              <div className="flex flex-col items-start">
                <div className="bg-white dark:bg-slate-800 px-4 py-3 rounded-2xl rounded-bl-none border border-slate-100 dark:border-slate-800 shadow-sm flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></span>
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Quick Actions Prompts */}
          {messages.length === 1 && (
            <div className="px-4 py-2 border-t border-slate-100 dark:border-slate-800/80 bg-white dark:bg-slate-850 flex flex-wrap gap-2">
              {quickPrompts.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(p.text)}
                  className="text-[11px] font-medium text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-950/40 border border-violet-100 dark:border-violet-900/60 hover:bg-violet-100 dark:hover:bg-violet-900/40 px-2 py-1 rounded-full cursor-pointer transition-colors"
                >
                  {p.label}
                </button>
              ))}
            </div>
          )}

          {/* Footer Input */}
          <div className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-850 flex items-center gap-2">
            <input
              type="text"
              placeholder="Ask anything about your money..."
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyDown={handleKeyPress}
              className="flex-1 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-800 px-4 py-2 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-violet-500"
            />
            <button
              onClick={() => handleSendMessage()}
              disabled={isTyping}
              className="w-10 h-10 bg-violet-600 hover:bg-violet-500 disabled:bg-violet-400 text-white rounded-xl flex items-center justify-center shadow-md hover:scale-105 transition-all cursor-pointer"
            >
              <FiSend size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AiChatbot;
