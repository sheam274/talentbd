/**
 * Chatbot.jsx — Gemini-powered floating assistant for TalentBD
 *
 * Uses Google Gemini API (gemini-1.5-flash — fast & free tier available)
 * Set VITE_GEMINI_API_KEY in your .env file
 */

import React, { useState, useRef, useEffect } from 'react'
import { MessageCircle, X, Send, Bot, User, Loader, Minimize2, Sparkles } from 'lucide-react'
import './Chatbot.css'

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY

const SYSTEM_INSTRUCTION = `You are TalentBot, the friendly AI career assistant for TalentBD — Bangladesh's #1 job and career platform.

You help users with:
- Finding jobs in Bangladesh (tech, finance, design, marketing, etc.)
- CV writing tips and best practices for the Bangladeshi job market
- Interview preparation advice
- Career guidance for fresh graduates and experienced professionals
- Learning resources and skill development
- Understanding salary ranges in Bangladesh (in BDT ৳)
- Tips for using TalentBD features: CV Builder, CV Analyzer, Learning Hub, Live Jobs

Tone: Friendly, concise, practical. Use Bengali greetings occasionally like "Assalamu Alaikum" or "Shuvo Din". Keep responses under 150 words unless explaining something complex. Use bullet points for lists. Always encourage using TalentBD tools when relevant.`

const SUGGESTED_QUESTIONS = [
  'How do I make my CV ATS-friendly?',
  'What tech jobs are in demand in BD?',
  'Tips for fresh CSE graduates?',
  'What salary should I expect as a React dev?',
]

// Convert our message format to Gemini's format
function toGeminiHistory(messages) {
  return messages.map(msg => ({
    role: msg.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: msg.content }],
  }))
}

async function callGemini(history, newMessage) {
  if (!GEMINI_API_KEY) throw new Error('VITE_GEMINI_API_KEY not set in .env')

  // Gemini uses "contents" with full history for multi-turn chat
  const contents = [
    ...toGeminiHistory(history),
    { role: 'user', parts: [{ text: newMessage }] },
  ]

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${GEMINI_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
        contents,
        generationConfig: {
          temperature:     0.7,
          maxOutputTokens: 400,
        },
      }),
    }
  )

  if (!res.ok) {
    const err = await res.json()
    throw new Error(err.error?.message || `Gemini error ${res.status}`)
  }

  const data = await res.json()
  return data.candidates?.[0]?.content?.parts?.[0]?.text || 'Sorry, I could not generate a response.'
}

// ── Smart fallback (no API key) ───────────────────────────────────────────────
function getFallbackReply(text) {
  const t = text.toLowerCase()
  if (t.includes('cv') || t.includes('resume'))
    return "For a great CV: keep it 1-2 pages, use action verbs, tailor it to each job. Try our **CV Builder** to create a professional PDF instantly, and use **CV Analyzer** to get an AI score!"
  if (t.includes('job') || t.includes('work') || t.includes('hiring'))
    return "Bangladesh has strong demand for React, Node.js, Python, and DevOps engineers right now. Check our **Live Jobs** page for the latest openings from top BD companies like bKash, Shohoz, Brain Station 23, and more!"
  if (t.includes('salary') || t.includes('pay') || t.includes('income'))
    return "In Dhaka: Fresh React dev — ৳30k-50k/month. Mid-level — ৳55k-85k. Senior — ৳90k-150k+. Data Scientists earn ৳50k-120k depending on experience."
  if (t.includes('learn') || t.includes('course') || t.includes('skill'))
    return "Our **Learning Hub** has free courses on React, Node.js, Python, Data Science, UI/UX Design, DevOps, and career skills. All free, all curated!"
  if (t.includes('interview'))
    return "Interview tips: 1) Research the company well. 2) Practice common DSA problems. 3) Prepare STAR-format behavioral answers. 4) Ask thoughtful questions. 5) Follow up with a thank-you email!"
  return "Great question! Explore our platform — browse **Live Jobs**, build your **CV**, analyze it with AI, and level up in **Learning Hub**. What specifically can I help you with?"
}

// ── Sub-components ────────────────────────────────────────────────────────────

function TypingIndicator() {
  return (
    <div className="chat-message chat-message--bot">
      <div className="chat-avatar chat-avatar--bot"><Bot size={14} /></div>
      <div className="chat-bubble chat-bubble--typing">
        <span /><span /><span />
      </div>
    </div>
  )
}

function Message({ msg }) {
  const isBot = msg.role === 'assistant'
  return (
    <div className={`chat-message chat-message--${isBot ? 'bot' : 'user'}`}>
      <div className={`chat-avatar chat-avatar--${isBot ? 'bot' : 'user'}`}>
        {isBot ? <Bot size={14} /> : <User size={14} />}
      </div>
      <div className={`chat-bubble chat-bubble--${isBot ? 'bot' : 'user'}`}>
        {msg.content}
      </div>
    </div>
  )
}

// ── Main Component ────────────────────────────────────────────────────────────

export default function Chatbot() {
  const [open, setOpen]         = useState(false)
  const [minimized, setMin]     = useState(false)
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "Assalamu Alaikum! 👋 I'm TalentBot, powered by Gemini AI. Ask me anything about jobs in Bangladesh, CV tips, interview prep, or how to use TalentBD!",
    },
  ])
  const [input, setInput]     = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef             = useRef(null)
  const inputRef              = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  useEffect(() => {
    if (open && !minimized) inputRef.current?.focus()
  }, [open, minimized])

  const sendMessage = async (text) => {
    const userText = (text || input).trim()
    if (!userText || loading) return

    const userMsg    = { role: 'user', content: userText }
    const newHistory = [...messages, userMsg]
    setMessages(newHistory)
    setInput('')
    setLoading(true)

    try {
      let reply

      if (!GEMINI_API_KEY) {
        // Fallback: smart keyword replies
        await new Promise(r => setTimeout(r, 700))
        reply = getFallbackReply(userText)
      } else {
        // Real Gemini call — pass full history for context
        reply = await callGemini(messages, userText)
      }

      setMessages(prev => [...prev, { role: 'assistant', content: reply }])
    } catch (err) {
      console.error('[TalentBot Gemini]', err)
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: "Sorry, I'm having trouble connecting right now. Please check your Gemini API key or try again shortly!",
      }])
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const clearChat = () => {
    setMessages([{
      role: 'assistant',
      content: "Chat cleared! How can I help you? 😊",
    }])
  }

  return (
    <>
      {/* FAB */}
      <button
        className={`chatbot-fab ${open ? 'chatbot-fab--open' : ''}`}
        onClick={() => { setOpen(!open); setMin(false) }}
        aria-label="Open TalentBot"
      >
        {open ? <X size={22} /> : <MessageCircle size={22} />}
        {!open && <span className="chatbot-fab__badge">AI</span>}
      </button>

      {/* Window */}
      {open && (
        <div className={`chatbot-window ${minimized ? 'chatbot-window--minimized' : ''} animate-fade-up`}>

          {/* Header */}
          <div className="chatbot-header">
            <div className="chatbot-header__info">
              <div className="chatbot-header__avatar"><Sparkles size={14} /></div>
              <div>
                <span className="chatbot-header__name">TalentBot</span>
                <span className="chatbot-header__status">
                  <span className="chatbot-status-dot" />
                  {GEMINI_API_KEY ? 'Gemini AI · Online' : 'Offline mode'}
                </span>
              </div>
            </div>
            <div className="chatbot-header__actions">
              <button className="chatbot-header__btn" onClick={clearChat} title="Clear chat">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-3.51"/>
                </svg>
              </button>
              <button className="chatbot-header__btn" onClick={() => setMin(!minimized)} title="Minimize">
                <Minimize2 size={14} />
              </button>
              <button className="chatbot-header__btn" onClick={() => setOpen(false)} title="Close">
                <X size={14} />
              </button>
            </div>
          </div>

          {!minimized && (
            <>
              {/* Messages */}
              <div className="chatbot-messages">
                {messages.map((msg, i) => <Message key={i} msg={msg} />)}
                {loading && <TypingIndicator />}
                <div ref={bottomRef} />
              </div>

              {/* Suggestions — show only on fresh chat */}
              {messages.length === 1 && (
                <div className="chatbot-suggestions">
                  {SUGGESTED_QUESTIONS.map(q => (
                    <button key={q} className="chatbot-suggestion" onClick={() => sendMessage(q)}>
                      {q}
                    </button>
                  ))}
                </div>
              )}

              {/* Input */}
              <div className="chatbot-input-area">
                <textarea
                  ref={inputRef}
                  className="chatbot-input"
                  placeholder="Ask about jobs, CV tips, careers..."
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  rows={1}
                />
                <button
                  className="chatbot-send"
                  onClick={() => sendMessage()}
                  disabled={loading || !input.trim()}
                >
                  {loading
                    ? <Loader size={16} className="spinning" />
                    : <Send size={16} />
                  }
                </button>
              </div>

              <p className="chatbot-footer">Powered by Gemini AI · TalentBD</p>
            </>
          )}
        </div>
      )}
    </>
  )
}
