import React from 'react'
import { NavLink } from 'react-router-dom'
import { Zap, Github, Linkedin, Mail } from 'lucide-react'
import './Footer.css'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div className="footer__brand">
          <NavLink to="/" className="footer__logo">
            <div className="footer__logo-icon"><Zap size={14} /></div>
            <span>Talent<strong>BD</strong></span>
          </NavLink>
          <p className="footer__tagline">
            Bangladesh's smartest career platform.<br />
            Build, analyze, and grow your career.
          </p>
        </div>

        <div className="footer__links">
          <div>
            <h4>Platform</h4>
            <ul>
              <li><NavLink to="/jobs">Live Jobs</NavLink></li>
              <li><NavLink to="/cv-builder">CV Builder</NavLink></li>
              <li><NavLink to="/cv-analyzer">CV Analyzer</NavLink></li>
              <li><NavLink to="/learning">Learning Hub</NavLink></li>
            </ul>
          </div>
        </div>

        <div className="footer__bottom">
          <span>© 2025 TalentBD. Final Year Project — CSE</span>
          <div className="footer__socials">
            <a href="#" aria-label="GitHub"><Github size={16} /></a>
            <a href="#" aria-label="LinkedIn"><Linkedin size={16} /></a>
            <a href="#" aria-label="Email"><Mail size={16} /></a>
          </div>
        </div>
      </div>
    </footer>
  )
}
