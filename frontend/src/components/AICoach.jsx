import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { Send, Sparkles, Bot, User as UserIcon, Loader2, Mic, Volume2, Lightbulb, Zap } from 'lucide-react';

function MarkdownContent({ text }) {
  if (!text) return null;
  const lines = text.split('\n');
  const elements = [];

  const parseBold = (str) => {
    const parts = str.split(/\*\*(.*?)\*\*/g);
    return parts.map((part, index) => {
      if (index % 2 === 1) {
        return <strong key={index} style={{ color: '#00e5ff' }}>{part}</strong>;
      }
      return part;
    });
  };

  lines.forEach((line, lineIdx) => {
    const trimmed = line.trim();
    if (trimmed.startsWith('### ')) {
      elements.push(<h4 key={lineIdx} style={{ fontSize: '15px', fontWeight: '700', marginTop: '10px', marginBottom: '4px', color: '#00e5ff' }}>{parseBold(trimmed.substring(4))}</h4>);
    } else if (trimmed.startsWith('## ')) {
      elements.push(<h3 key={lineIdx} style={{ fontSize: '17px', fontWeight: '800', marginTop: '12px', marginBottom: '6px', color: '#8b5cf6' }}>{parseBold(trimmed.substring(3))}</h3>);
    } else if (trimmed.startsWith('* ') || trimmed.startsWith('- ')) {
      elements.push(
        <li key={lineIdx} style={{ marginLeft: '18px', marginBottom: '4px', fontSize: '13.5px', color: '#cbd5e1' }}>
          {parseBold(trimmed.substring(2))}
        </li>
      );
    } else if (trimmed !== '') {
      elements.push(
        <p key={lineIdx} style={{ marginBottom: '8px', fontSize: '14px', lineHeight: '1.6' }}>
          {parseBold(line)}
        </p>
      );
    }
  });

  return <div>{elements}</div>;
}

export default function AICoach({ messages = [], onSendMessage, loading }) {
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef(null);

  const quickPrompts = [
    'How should I adjust my calories on rest days?',
    'Give me a 15-minute shoulder mobility routine',
    'What are the best high-protein post-workout snacks?',
    'How to prevent lower back rounding on squats?'
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!inputText.trim() || loading) return;
    onSendMessage(inputText);
    setInputText('');
  };

  const handlePromptClick = (p) => {
    if (loading) return;
    onSendMessage(p);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', height: 'calc(100vh - 120px)', minHeight: '600px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h1 style={{ fontSize: '28px', fontWeight: '800', fontFamily: 'Outfit', letterSpacing: '-0.5px' }}>
              FitWave AI Coach
            </h1>
            <span className="badge-cyan" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Sparkles size={13} /> Gemini 3.7 Core
            </span>
          </div>
          <p style={{ color: '#94a3b8', fontSize: '14px', marginTop: '4px' }}>
            Ask anything about periodization splits, bioenergetics, posture refinement, and nutritional timing.
          </p>
        </div>
      </div>

      {/* Chat Messages Panel */}
      <div className="glass-panel" style={{
        flex: 1,
        background: 'rgba(10, 16, 30, 0.85)',
        border: '1px solid rgba(0, 229, 255, 0.15)',
        borderRadius: '20px',
        padding: '24px',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        overflowY: 'auto'
      }}>
        {messages.length === 0 ? (
          <div style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            padding: '30px',
            gap: '12px'
          }}>
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '20px',
              background: 'rgba(0, 229, 255, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#00e5ff',
              boxShadow: '0 0 25px rgba(0, 229, 255, 0.2)'
            }}>
              <Bot size={32} />
            </div>
            <h3 style={{ fontSize: '18px', fontWeight: '700', fontFamily: 'Outfit' }}>
              FitWave AI Biometric Intelligence
            </h3>
            <p style={{ color: '#64748b', fontSize: '13.5px', maxWidth: '400px' }}>
              I have full real-time access to your workout logs, 1RM progression, and sleep recovery scores.
            </p>
          </div>
        ) : (
          messages.map((msg, idx) => {
            const isUser = msg.sender === 'user';
            return (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  gap: '12px',
                  alignSelf: isUser ? 'flex-end' : 'flex-start',
                  maxWidth: '85%'
                }}
              >
                {!isUser && (
                  <div style={{
                    width: '34px',
                    height: '34px',
                    borderRadius: '10px',
                    background: 'linear-gradient(135deg, #00e5ff 0%, #0077ff 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#030712',
                    flexShrink: 0,
                    boxShadow: '0 0 12px rgba(0, 229, 255, 0.3)'
                  }}>
                    <Bot size={18} strokeWidth={2.5} />
                  </div>
                )}

                <div style={{
                  background: isUser
                    ? 'linear-gradient(135deg, rgba(0, 229, 255, 0.2) 0%, rgba(59, 130, 246, 0.2) 100%)'
                    : 'rgba(14, 21, 38, 0.95)',
                  border: isUser
                    ? '1px solid rgba(0, 229, 255, 0.4)'
                    : '1px solid rgba(255, 255, 255, 0.08)',
                  borderRadius: '16px',
                  padding: '14px 18px',
                  color: '#f8fafc',
                  boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)'
                }}>
                  <MarkdownContent text={msg.text} />
                </div>
              </div>
            );
          })
        )}

        {loading && (
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <div style={{
              width: '34px',
              height: '34px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #00e5ff 0%, #0077ff 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#030712',
              flexShrink: 0
            }}>
              <Bot size={18} strokeWidth={2.5} />
            </div>
            <div style={{
              background: 'rgba(14, 21, 38, 0.95)',
              border: '1px solid rgba(0, 229, 255, 0.3)',
              borderRadius: '16px',
              padding: '12px 18px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              color: '#00e5ff'
            }}>
              <Loader2 size={16} className="animate-spin-slow" />
              <span style={{ fontSize: '13px', fontWeight: '600' }}>Analyzing biometrics & synthesizing response...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompt Chips */}
      <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '2px' }}>
        {quickPrompts.map((prompt, i) => (
          <button
            key={i}
            onClick={() => handlePromptClick(prompt)}
            style={{
              padding: '6px 12px',
              borderRadius: '8px',
              background: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid rgba(0, 229, 255, 0.15)',
              color: '#94a3b8',
              fontSize: '12px',
              fontWeight: '500',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#00e5ff';
              e.currentTarget.style.color = '#00e5ff';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'rgba(0, 229, 255, 0.15)';
              e.currentTarget.style.color = '#94a3b8';
            }}
          >
            <Lightbulb size={12} color="#00e5ff" />
            <span>{prompt}</span>
          </button>
        ))}
      </div>

      {/* Input Bar */}
      <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '10px' }}>
        <input
          type="text"
          placeholder="Ask FitWave AI anything about workouts, diet, or physiology..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          className="input-control"
          style={{ padding: '14px 18px', fontSize: '14px' }}
        />
        <button
          type="submit"
          disabled={!inputText.trim() || loading}
          className="btn-cyan"
          style={{ padding: '0 24px' }}
        >
          <Send size={16} />
        </button>
      </form>
    </div>
  );
}
