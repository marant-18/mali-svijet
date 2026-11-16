import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

// Kad budu spremne, ovdje upiši stvarne adrese.
const footerLinks = {
  instagram: '',
  facebook: '',
};

function FooterLink({ href, children, label, external = false, className = '' }) {
  if (!href) {
    return (
      <span className={`ms-footer-pending ${className}`} title="Poveznica će uskoro biti dostupna" aria-label={label}>
        {children}
      </span>
    );
  }

  return (
    <a className={className} href={href} aria-label={label} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      {children}
    </a>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.8" cy="6.4" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15.5 3.5h-2.3a4 4 0 0 0-4 4v3H6.8v3.6h2.4v6.4h3.8v-6.4h2.6l.5-3.6H13V7.9c0-.7.4-1.1 1.1-1.1h1.4z" />
    </svg>
  );
}

function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="ms-footer">
      <div className="container ms-footer-inner">
        <div className="ms-footer-brand">
          <div className="ms-footer-logo">Mali svijet</div>
          <p>Za male čarolije i velike ljubavi.</p>
        </div>

        <div className="ms-footer-social" aria-label="Društvene mreže">
          <FooterLink href={footerLinks.instagram} label="Instagram" external className="ms-footer-social-icon">
            <InstagramIcon />
          </FooterLink>
          <FooterLink href={footerLinks.facebook} label="Facebook" external className="ms-footer-social-icon">
            <FacebookIcon />
          </FooterLink>
        </div>

        <nav className="ms-footer-info" aria-label="Informacije u podnožju">
          <Link to="/o-nama">O nama</Link>
          <Link to="/kontakt">Kontakt</Link>
          <Link to="/pravila-privatnosti">Pravila privatnosti</Link>
          <Link to="/politika-kolacica">Politika kolačića</Link>
        </nav>

        <div className="ms-footer-bottom">© {year} Mali svijet. Sva prava pridržana.</div>
      </div>
    </footer>
  );
}

export default Footer;
