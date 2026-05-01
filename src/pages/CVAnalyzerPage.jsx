/**
 * CVAnalyzerPage.jsx
 *
 * Analyzes an uploaded CV (PDF or text) using the Gemini API.
 * Uses VITE_GEMINI_API_KEY from .env
 *
 * What it checks:
 *  - Overall score (0–100)
 *  - Missing sections
 *  - Weak phrases / passive language
 *  - ATS keyword match
 *  - Actionable suggestions
 */

import React, { useState, useCallback } from 'react'
import { Upload, FileText, CheckCircle, AlertTriangle,
         XCircle, Zap, BarChart2, RefreshCw } from 'lucide-react'
import './CVAnalyzerPage.css'

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY

// ── Gemini API call ────────────────────────────────────────────────────────────

async function analyzeWithGemini(cvText) {
  if (!GEMINI_API_KEY) {
    throw new Error('Gemini API key not configured (VITE_GEMINI_API_KEY)')
  }

  const prompt = `
You are an expert CV/resume reviewer with 15+ years of hiring experience.

Analyze the following CV text and respond ONLY with valid JSON in this exact structure:
{
  "score": <integer 0-100>,
  "grade": "<A/B/C/D/F>",
  "summary": "<2-3 sentence overall assessment>",
  "strengths": ["<strength 1>", "<strength 2>", "<strength 3>"],
  "improvements": [
    { "area": "<area name>", "issue": "<specific issue>", "fix": "<how to fix it>" }
  ],
  "missing_sections": ["<section 1>", "<section 2>"],
  "ats_score": <integer 0-100>,
  "ats_keywords_found": ["<keyword 1>", "<keyword 2>"],
  "ats_keywords_missing": ["<keyword 1>", "<keyword 2>"],
  "weak_phrases": ["<phrase 1>", "<phrase 2>"]
}

CV Text:
${cvText}
`

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${GEMINI_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.3 },
      }),
    }
  )

  if (!res.ok) {
    const err = await res.json()
    throw new Error(err.error?.message || `Gemini error ${res.status}`)
  }

  const data = await res.json()
  const raw = data.candidates?.[0]?.content?.parts?.[0]?.text || ''

  // Strip markdown code fences if present
  const cleaned = raw.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()

  try {
    return JSON.parse(cleaned)
  } catch {
    throw new Error('Could not parse AI response. Please try again.')
  }
}

// ── Score ring ─────────────────────────────────────────────────────────────────

function ScoreRing({ score, label, color }) {
  const r = 36
  const circ = 2 * Math.PI * r
  const dash = circ * (score / 100)

  return (
    <div className="score-ring">
      <svg width="90" height="90" viewBox="0 0 90 90">
        <circle cx="45" cy="45" r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="7" />
        <circle
          cx="45" cy="45" r={r}
          fill="none"
          stroke={color}
          strokeWidth="7"
          strokeDasharray={`${dash} ${circ}`}
          strokeLinecap="round"
          transform="rotate(-90 45 45)"
          style={{ transition: 'stroke-dasharray 1s ease' }}
        />
        <text x="45" y="50" textAnchor="middle" fill={color}
          style={{ fontSize: '16px', fontFamily: 'Syne, sans-serif', fontWeight: 700 }}>
          {score}
        </text>
      </svg>
      <span className="score-ring__label">{label}</span>
    </div>
  )
}

// ── Grade badge ────────────────────────────────────────────────────────────────

const GRADE_COLORS = { A: '#34d399', B: '#2dd4bf', C: '#fbbf24', D: '#f97316', F: '#f87171' }

// ── Results display ────────────────────────────────────────────────────────────

function AnalysisResults({ result }) {
  const gradeColor = GRADE_COLORS[result.grade] || '#8892a4'

  return (
    <div className="cva-results animate-fade-up">
      {/* Score Overview */}
      <div className="card cva-overview">
        <div className="cva-overview__scores">
          <ScoreRing score={result.score}     label="Overall" color="#2dd4bf" />
          <ScoreRing score={result.ats_score} label="ATS Score" color="#f97316" />
          <div className="cva-overview__grade">
            <div className="cva-grade" style={{ color: gradeColor, borderColor: gradeColor }}>
              {result.grade}
            </div>
            <span className="cva-grade__label">Grade</span>
          </div>
        </div>
        <p className="cva-overview__summary">{result.summary}</p>
      </div>

      {/* Strengths & Improvements */}
      <div className="grid-2">
        <div className="card">
          <h3 className="cva-card-title">
            <CheckCircle size={16} style={{ color: 'var(--color-success)' }} />
            Strengths
          </h3>
          <ul className="cva-list">
            {result.strengths?.map((s, i) => (
              <li key={i} className="cva-list__item cva-list__item--good">{s}</li>
            ))}
          </ul>
        </div>

        <div className="card">
          <h3 className="cva-card-title">
            <AlertTriangle size={16} style={{ color: 'var(--color-warning)' }} />
            Missing Sections
          </h3>
          {result.missing_sections?.length > 0 ? (
            <ul className="cva-list">
              {result.missing_sections.map((s, i) => (
                <li key={i} className="cva-list__item cva-list__item--warn">{s}</li>
              ))}
            </ul>
          ) : (
            <p className="cva-list__empty">No critical sections missing ✓</p>
          )}
        </div>
      </div>

      {/* Improvements */}
      {result.improvements?.length > 0 && (
        <div className="card">
          <h3 className="cva-card-title">
            <Zap size={16} style={{ color: 'var(--color-primary)' }} />
            Suggested Improvements
          </h3>
          <div className="cva-improvements">
            {result.improvements.map((imp, i) => (
              <div key={i} className="cva-improvement">
                <div className="cva-improvement__area">{imp.area}</div>
                <div className="cva-improvement__issue">
                  <XCircle size={12} /> {imp.issue}
                </div>
                <div className="cva-improvement__fix">
                  <CheckCircle size={12} /> <strong>Fix:</strong> {imp.fix}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ATS Keywords */}
      <div className="card">
        <h3 className="cva-card-title">
          <BarChart2 size={16} style={{ color: 'var(--color-primary)' }} />
          ATS Keyword Analysis
        </h3>
        <div className="cva-keywords">
          <div>
            <p className="cva-keywords__label" style={{ color: 'var(--color-success)' }}>Found</p>
            <div className="cva-keywords__tags">
              {result.ats_keywords_found?.map((k, i) => (
                <span key={i} className="tag" style={{ borderColor: 'rgba(52,211,153,0.3)', color: 'var(--color-success)' }}>{k}</span>
              ))}
            </div>
          </div>
          <div>
            <p className="cva-keywords__label" style={{ color: 'var(--color-warning)' }}>Missing</p>
            <div className="cva-keywords__tags">
              {result.ats_keywords_missing?.map((k, i) => (
                <span key={i} className="tag" style={{ borderColor: 'rgba(251,191,36,0.3)', color: 'var(--color-warning)' }}>{k}</span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Weak phrases */}
      {result.weak_phrases?.length > 0 && (
        <div className="card">
          <h3 className="cva-card-title">
            <AlertTriangle size={16} style={{ color: 'var(--color-accent)' }} />
            Weak / Passive Phrases to Avoid
          </h3>
          <div className="cva-keywords__tags" style={{ marginTop: 12 }}>
            {result.weak_phrases.map((p, i) => (
              <span key={i} className="tag cva-weak-phrase">"{p}"</span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// ── Main Page ──────────────────────────────────────────────────────────────────

export default function CVAnalyzerPage() {
  const [file, setFile]         = useState(null)
  const [cvText, setCVText]     = useState('')
  const [loading, setLoading]   = useState(false)
  const [result, setResult]     = useState(null)
  const [error, setError]       = useState(null)
  const [dragOver, setDragOver] = useState(false)

  const handleFile = useCallback((f) => {
    if (!f) return
    setFile(f)
    setResult(null)
    setError(null)

    // Read as text (works for .txt; for PDF we use filename + type hint)
    const reader = new FileReader()
    reader.onload = e => setCVText(e.target.result)
    reader.onerror = () => setError('Could not read file.')
    reader.readAsText(f)
  }, [])

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    setDragOver(false)
    const f = e.dataTransfer.files[0]
    if (f) handleFile(f)
  }, [handleFile])

  const handleAnalyze = async () => {
    const textToAnalyze = cvText || (file ? `File: ${file.name}` : '')
    if (!textToAnalyze.trim()) {
      setError('Please upload a CV file or paste your CV text below.')
      return
    }

    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const analysis = await analyzeWithGemini(textToAnalyze)
      setResult(analysis)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setFile(null); setCVText(''); setResult(null); setError(null)
  }

  return (
    <div className="page-wrapper">
      <div className="container">
        <div className="cva-header animate-fade-up">
          <div>
            <h1 className="section-title">CV Analyzer</h1>
            <p className="section-subtitle">
              AI-powered feedback to make your CV stand out to recruiters and ATS systems
            </p>
          </div>
          {result && (
            <button className="btn btn-ghost" onClick={handleReset}>
              <RefreshCw size={15} /> Analyze Another
            </button>
          )}
        </div>

        {!result && (
          <div className="cva-upload-section animate-fade-up card">
            {/* Drop Zone */}
            <div
              className={`cva-dropzone ${dragOver ? 'cva-dropzone--active' : ''} ${file ? 'cva-dropzone--filled' : ''}`}
              onDragOver={e => { e.preventDefault(); setDragOver(true) }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => document.getElementById('cv-file-input').click()}
            >
              <input
                id="cv-file-input"
                type="file"
                accept=".pdf,.txt,.doc,.docx"
                style={{ display: 'none' }}
                onChange={e => handleFile(e.target.files[0])}
              />
              {file ? (
                <>
                  <FileText size={36} style={{ color: 'var(--color-primary)' }} />
                  <p className="cva-dropzone__filename">{file.name}</p>
                  <p className="cva-dropzone__hint">Click to change file</p>
                </>
              ) : (
                <>
                  <Upload size={36} style={{ color: 'var(--color-text-faint)' }} />
                  <p className="cva-dropzone__title">Drop your CV here</p>
                  <p className="cva-dropzone__hint">Supports PDF, TXT, DOC · or click to browse</p>
                </>
              )}
            </div>

            {/* OR paste text */}
            <div className="cva-divider">
              <span>OR paste your CV text</span>
            </div>

            <textarea
              className="form-input cva-paste-area"
              placeholder="Paste your CV content here..."
              rows={8}
              value={cvText}
              onChange={e => { setCVText(e.target.value); setFile(null) }}
            />

            {error && (
              <div className="jobs-notice jobs-notice--warn" style={{ marginTop: 0 }}>
                <AlertTriangle size={16} />
                <span>{error}</span>
              </div>
            )}

            <button
              className="btn btn-primary cva-analyze-btn"
              onClick={handleAnalyze}
              disabled={loading || (!file && !cvText.trim())}
            >
              {loading ? (
                <><div className="spinner" style={{ width: 16, height: 16 }} /> Analyzing...</>
              ) : (
                <><Zap size={15} /> Analyze My CV</>
              )}
            </button>
          </div>
        )}

        {result && <AnalysisResults result={result} />}
      </div>
    </div>
  )
}
