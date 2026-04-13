import React from 'react';
import mammothFooter from '../assets/mammoth-footer.png';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer style={styles.footer}>
      <div style={styles.divider}></div>

      <div style={styles.content}>
        {/* Navigation Column */}
        <div style={styles.navColumn}>
          <h3 style={styles.columnTitle}>Навигация</h3>
          <nav style={styles.navLink}>
            <Link to="/exchange" style={styles.navLink}>Обмен</Link>
            <Link to="/market" style={styles.navLink}>Маркет</Link>
            <Link to="/auction" style={styles.navLink}>Аукцион</Link>
            <Link to="/faq" style={styles.navLink}>FAQ</Link>
          </nav>
        </div>

        {/* Logo and Contact */}
<div style={styles.logoSection}>
          <img src={mammothFooter} alt="Mamont" style={{...styles.mammothLogo, display: 'inline-block', verticalAlign: 'middle', marginLeft: -15}} /><span style={styles.logoText}>Mamont</span><span style={styles.tradeText}>Trade</span>
        </div>

        {/* Contact Column */}
        <div style={styles.contactColumn}>
          <h3 style={styles.columnTitle}>Контактная информация</h3>
          <div style={styles.contactInfo}>
            <span style={styles.contactText}>+7 999 152 32 12</span>
            <span style={styles.contactText}>MamontTrade@mail.ru</span>
            <span style={styles.contactText}>HelpMamontTrade@mail.ru</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

const styles = {
  footer: {
    width: '100%',
    backgroundColor: '#1f1f1f',
    paddingBottom: 40,
  },
  divider: {
    width: '100%',
    height: 1.5,
    backgroundColor: '#e4bf2d',
    marginBottom: 20,
  },
  content: {
    maxWidth: 1440,
    margin: '0 auto',
    padding: '0 100px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  navColumn: {
    display: 'flex',
    flexDirection: 'column',
  },
  columnTitle: {
    fontSize: 24,
    fontWeight: 600,
    color: '#e4bf2d',
    marginBottom: 10,
  },
  navLinks: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  navLink: {
    fontSize: 16,
    fontWeight: 600,
    color: '#ffffff',
    cursor: 'pointer',
    transition: 'opacity 0.2s',
  },
logoSection: {
    display: 'flex',
    alignItems: 'center',
    gap: 0,
  },
  mammothLogo: {
    width: 80,
    height: 200,
    objectFit: 'contain',
    marginRight: 18,
  },
logoText: {
    fontSize: 40,
    fontWeight: 500,
    color: '#ffffff',
  },
  tradeText: {
    fontSize: 40,
    fontWeight: 500,
    color: '#e4bf2d',
  },
  contactColumn: {
    display: 'flex',
    flexDirection: 'column',
    textAlign: 'right',
  },
  contactInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  contactText: {
    fontSize: 16,
    fontWeight: 600,
    color: '#ffffff',
  },
};
