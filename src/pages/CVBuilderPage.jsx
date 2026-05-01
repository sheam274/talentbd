import React, { useState, useRef } from 'react'
import { useReactToPrint } from 'react-to-print'
import { Plus, Trash2, Download, Eye, EyeOff,
         User, Mail, Phone, MapPin, Globe, Briefcase,
         GraduationCap, Star, Award } from 'lucide-react'
import './CVBuilderPage.css'

// ─── Initial State ────────────────────────────────────────────────────────────

const INITIAL_CV = {
  personal: {
    name:     '',
    title:    '',
    email:    '',
    phone:    '',
    location: '',
    website:  '',
    summary:  '',
  },
  experience: [],
  education: [],
  skills: [],
  certifications: [],
}

// ─── Utilities ────────────────────────────────────────────────────────────────

const uid = () => Math.random().toString(36).slice(2, 9)

// ─── Sub-components ───────────────────────────────────────────────────────────

function SectionHeader({ icon: Icon, title, onAdd, addLabel }) {
  return (
    <div className="cv-section-header">
      <div className="cv-section-header__left">
        <Icon size={16} className="cv-section-header__icon" />
        <h3>{title}</h3>
      </div>
      {onAdd && (
        <button className="btn btn-ghost cv-section-header__add" onClick={onAdd}>
          <Plus size={14} /> {addLabel}
        </button>
      )}
    </div>
  )
}

// ─── CV Preview Component (the printable output) ──────────────────────────────

function CVPreview({ cv }) {
  const { personal, experience, education, skills, certifications } = cv

  return (
    <div className="cv-preview">
      {/* Header */}
      <div className="cv-preview__header">
        <div className="cv-preview__name-block">
          <h1>{personal.name || 'Your Name'}</h1>
          <p className="cv-preview__title">{personal.title || 'Professional Title'}</p>
        </div>
        <div className="cv-preview__contacts">
          {personal.email    && <span>✉ {personal.email}</span>}
          {personal.phone    && <span>📞 {personal.phone}</span>}
          {personal.location && <span>📍 {personal.location}</span>}
          {personal.website  && <span>🌐 {personal.website}</span>}
        </div>
      </div>

      {/* Summary */}
      {personal.summary && (
        <div className="cv-preview__section">
          <h2>Professional Summary</h2>
          <p>{personal.summary}</p>
        </div>
      )}

      {/* Experience */}
      {experience.length > 0 && (
        <div className="cv-preview__section">
          <h2>Work Experience</h2>
          {experience.map(exp => (
            <div key={exp.id} className="cv-preview__item">
              <div className="cv-preview__item-header">
                <div>
                  <strong>{exp.role}</strong>
                  <span className="cv-preview__company"> — {exp.company}</span>
                </div>
                <span className="cv-preview__date">{exp.from} – {exp.to || 'Present'}</span>
              </div>
              {exp.description && <p>{exp.description}</p>}
            </div>
          ))}
        </div>
      )}

      {/* Education */}
      {education.length > 0 && (
        <div className="cv-preview__section">
          <h2>Education</h2>
          {education.map(edu => (
            <div key={edu.id} className="cv-preview__item">
              <div className="cv-preview__item-header">
                <div>
                  <strong>{edu.degree}</strong>
                  <span className="cv-preview__company"> — {edu.institution}</span>
                </div>
                <span className="cv-preview__date">{edu.from} – {edu.to || 'Present'}</span>
              </div>
              {edu.gpa && <p>GPA: {edu.gpa}</p>}
            </div>
          ))}
        </div>
      )}

      {/* Skills */}
      {skills.length > 0 && (
        <div className="cv-preview__section">
          <h2>Skills</h2>
          <div className="cv-preview__skills">
            {skills.map(s => (
              <span key={s.id} className="cv-preview__skill">{s.name}</span>
            ))}
          </div>
        </div>
      )}

      {/* Certifications */}
      {certifications.length > 0 && (
        <div className="cv-preview__section">
          <h2>Certifications</h2>
          {certifications.map(cert => (
            <div key={cert.id} className="cv-preview__item">
              <strong>{cert.name}</strong> — {cert.issuer}
              {cert.year && <span className="cv-preview__date"> ({cert.year})</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function CVBuilderPage() {
  const [cv, setCV] = useState(INITIAL_CV)
  const [showPreview, setShowPreview] = useState(false)
  const printRef = useRef()

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: `CV - ${cv.personal.name || 'TalentBD'}`,
  })

  // ── Personal info update ──
  const updatePersonal = (field, value) =>
    setCV(prev => ({ ...prev, personal: { ...prev.personal, [field]: value } }))

  // ── Generic list helpers ──
  const addItem = (section, template) =>
    setCV(prev => ({ ...prev, [section]: [...prev[section], { id: uid(), ...template }] }))

  const removeItem = (section, id) =>
    setCV(prev => ({ ...prev, [section]: prev[section].filter(x => x.id !== id) }))

  const updateItem = (section, id, field, value) =>
    setCV(prev => ({
      ...prev,
      [section]: prev[section].map(x => x.id === id ? { ...x, [field]: value } : x),
    }))

  return (
    <div className="page-wrapper">
      <div className="container">
        {/* Header */}
        <div className="cvb-header animate-fade-up">
          <div>
            <h1 className="section-title">CV Builder</h1>
            <p className="section-subtitle">Build a professional CV and download as PDF</p>
          </div>
          <div className="cvb-header__actions">
            <button
              className="btn btn-outline"
              onClick={() => setShowPreview(!showPreview)}
            >
              {showPreview ? <EyeOff size={15} /> : <Eye size={15} />}
              {showPreview ? 'Edit Mode' : 'Preview'}
            </button>
            <button className="btn btn-primary" onClick={handlePrint}>
              <Download size={15} /> Download PDF
            </button>
          </div>
        </div>

        <div className={`cvb-layout ${showPreview ? 'cvb-layout--preview' : ''}`}>
          {/* ── FORM ── */}
          {!showPreview && (
            <div className="cvb-form animate-fade-up">

              {/* Personal Information */}
              <div className="card">
                <SectionHeader icon={User} title="Personal Information" />
                <div className="cvb-form__fields">
                  <div className="grid-2">
                    <div className="form-group">
                      <label className="form-label">Full Name</label>
                      <input className="form-input" placeholder="Sheikh Mujibur Rahman"
                        value={cv.personal.name}
                        onChange={e => updatePersonal('name', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Professional Title</label>
                      <input className="form-input" placeholder="Full Stack Developer"
                        value={cv.personal.title}
                        onChange={e => updatePersonal('title', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label className="form-label"><Mail size={12} /> Email</label>
                      <input className="form-input" type="email" placeholder="you@example.com"
                        value={cv.personal.email}
                        onChange={e => updatePersonal('email', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label className="form-label"><Phone size={12} /> Phone</label>
                      <input className="form-input" placeholder="+880 17XX XXXXXX"
                        value={cv.personal.phone}
                        onChange={e => updatePersonal('phone', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label className="form-label"><MapPin size={12} /> Location</label>
                      <input className="form-input" placeholder="Dhaka, Bangladesh"
                        value={cv.personal.location}
                        onChange={e => updatePersonal('location', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label className="form-label"><Globe size={12} /> Website / LinkedIn</label>
                      <input className="form-input" placeholder="linkedin.com/in/you"
                        value={cv.personal.website}
                        onChange={e => updatePersonal('website', e.target.value)} />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Professional Summary</label>
                    <textarea className="form-input" rows={4}
                      placeholder="Brief overview of your professional background and key strengths..."
                      value={cv.personal.summary}
                      onChange={e => updatePersonal('summary', e.target.value)} />
                  </div>
                </div>
              </div>

              {/* Work Experience */}
              <div className="card">
                <SectionHeader
                  icon={Briefcase}
                  title="Work Experience"
                  onAdd={() => addItem('experience', { role: '', company: '', from: '', to: '', description: '' })}
                  addLabel="Add Experience"
                />
                <div className="cvb-form__fields">
                  {cv.experience.length === 0 && (
                    <p className="cvb-empty">No experience added yet. Click "Add Experience" above.</p>
                  )}
                  {cv.experience.map((exp, idx) => (
                    <div key={exp.id} className="cvb-entry">
                      <div className="cvb-entry__header">
                        <span className="cvb-entry__number">#{idx + 1}</span>
                        <button className="cvb-entry__remove" onClick={() => removeItem('experience', exp.id)}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                      <div className="grid-2">
                        <div className="form-group">
                          <label className="form-label">Job Title</label>
                          <input className="form-input" placeholder="Software Engineer"
                            value={exp.role}
                            onChange={e => updateItem('experience', exp.id, 'role', e.target.value)} />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Company</label>
                          <input className="form-input" placeholder="bKash Limited"
                            value={exp.company}
                            onChange={e => updateItem('experience', exp.id, 'company', e.target.value)} />
                        </div>
                        <div className="form-group">
                          <label className="form-label">From</label>
                          <input className="form-input" placeholder="Jan 2022"
                            value={exp.from}
                            onChange={e => updateItem('experience', exp.id, 'from', e.target.value)} />
                        </div>
                        <div className="form-group">
                          <label className="form-label">To (leave blank if current)</label>
                          <input className="form-input" placeholder="Present"
                            value={exp.to}
                            onChange={e => updateItem('experience', exp.id, 'to', e.target.value)} />
                        </div>
                      </div>
                      <div className="form-group">
                        <label className="form-label">Description</label>
                        <textarea className="form-input" rows={3}
                          placeholder="Describe your responsibilities and achievements..."
                          value={exp.description}
                          onChange={e => updateItem('experience', exp.id, 'description', e.target.value)} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Education */}
              <div className="card">
                <SectionHeader
                  icon={GraduationCap}
                  title="Education"
                  onAdd={() => addItem('education', { degree: '', institution: '', from: '', to: '', gpa: '' })}
                  addLabel="Add Education"
                />
                <div className="cvb-form__fields">
                  {cv.education.length === 0 && (
                    <p className="cvb-empty">No education added yet.</p>
                  )}
                  {cv.education.map((edu, idx) => (
                    <div key={edu.id} className="cvb-entry">
                      <div className="cvb-entry__header">
                        <span className="cvb-entry__number">#{idx + 1}</span>
                        <button className="cvb-entry__remove" onClick={() => removeItem('education', edu.id)}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                      <div className="grid-2">
                        <div className="form-group">
                          <label className="form-label">Degree</label>
                          <input className="form-input" placeholder="B.Sc. in CSE"
                            value={edu.degree}
                            onChange={e => updateItem('education', edu.id, 'degree', e.target.value)} />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Institution</label>
                          <input className="form-input" placeholder="RUET"
                            value={edu.institution}
                            onChange={e => updateItem('education', edu.id, 'institution', e.target.value)} />
                        </div>
                        <div className="form-group">
                          <label className="form-label">From</label>
                          <input className="form-input" placeholder="2020"
                            value={edu.from}
                            onChange={e => updateItem('education', edu.id, 'from', e.target.value)} />
                        </div>
                        <div className="form-group">
                          <label className="form-label">To</label>
                          <input className="form-input" placeholder="2024"
                            value={edu.to}
                            onChange={e => updateItem('education', edu.id, 'to', e.target.value)} />
                        </div>
                        <div className="form-group">
                          <label className="form-label">GPA (optional)</label>
                          <input className="form-input" placeholder="3.75 / 4.00"
                            value={edu.gpa}
                            onChange={e => updateItem('education', edu.id, 'gpa', e.target.value)} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Skills */}
              <div className="card">
                <SectionHeader
                  icon={Star}
                  title="Skills"
                  onAdd={() => addItem('skills', { name: '' })}
                  addLabel="Add Skill"
                />
                <div className="cvb-form__fields">
                  {cv.skills.length === 0 && (
                    <p className="cvb-empty">Add your technical and soft skills.</p>
                  )}
                  <div className="cvb-skills-grid">
                    {cv.skills.map(skill => (
                      <div key={skill.id} className="cvb-skill-input">
                        <input className="form-input" placeholder="e.g. React.js"
                          value={skill.name}
                          onChange={e => updateItem('skills', skill.id, 'name', e.target.value)} />
                        <button className="cvb-entry__remove" onClick={() => removeItem('skills', skill.id)}>
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Certifications */}
              <div className="card">
                <SectionHeader
                  icon={Award}
                  title="Certifications"
                  onAdd={() => addItem('certifications', { name: '', issuer: '', year: '' })}
                  addLabel="Add Certificate"
                />
                <div className="cvb-form__fields">
                  {cv.certifications.length === 0 && (
                    <p className="cvb-empty">Add certifications, courses, or awards.</p>
                  )}
                  {cv.certifications.map((cert, idx) => (
                    <div key={cert.id} className="cvb-entry">
                      <div className="cvb-entry__header">
                        <span className="cvb-entry__number">#{idx + 1}</span>
                        <button className="cvb-entry__remove" onClick={() => removeItem('certifications', cert.id)}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                      <div className="grid-2">
                        <div className="form-group">
                          <label className="form-label">Certificate Name</label>
                          <input className="form-input" placeholder="AWS Solutions Architect"
                            value={cert.name}
                            onChange={e => updateItem('certifications', cert.id, 'name', e.target.value)} />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Issuer</label>
                          <input className="form-input" placeholder="Amazon Web Services"
                            value={cert.issuer}
                            onChange={e => updateItem('certifications', cert.id, 'issuer', e.target.value)} />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Year</label>
                          <input className="form-input" placeholder="2024"
                            value={cert.year}
                            onChange={e => updateItem('certifications', cert.id, 'year', e.target.value)} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* ── PREVIEW ── */}
          <div className={`cvb-preview-wrap ${showPreview ? 'cvb-preview-wrap--full' : ''}`}>
            <div ref={printRef}>
              <CVPreview cv={cv} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
