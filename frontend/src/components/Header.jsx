import React, { useState } from 'react';
import mammothLogo from '../assets/mammoth-logo.png';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthModal from './AuthModal';

export default function Header() {
  const { user, logout } = useAuth();
  const [showAuth, setShowAuth] = useState(false);

  return (
    <>
      <header style={styles.header}>
        <div className="container" style={styles.container}>
          <div style={styles.grid}>
            <div style={styles.logo}>
              <Link to="/" style={{ display: 'flex', alignItems: 'center', textDecoration: 'none' }}>
                <img src={mammothLogo} alt="Mamont" style={styles.logoIcon} />
                <span style={styles.logoText}>Mamont</span><span style={styles.tradeText}>Trade</span>
              </Link>
            </div>
            <nav style={styles.nav}>
              <Link to="/exchange" style={styles.navLink}>Обмен</Link>
              <Link to="/market" style={styles.navLink}>Маркет</Link>
              <Link to="/auction" style={styles.navLink}>Аукцион</Link>
              <Link to="/faq" style={styles.navLink}>FAQ</Link>
            </nav>

            {/* Right side */}
            <div style={styles.rightSide}>
              {user ? (
                <>
                  <span style={styles.username}>{user.username || user.email}</span>
                  <button style={styles.logoutBtn} onClick={logout}>Выйти</button>
                </>
              ) : (
                <button style={styles.steamSpan} onClick={() => setShowAuth(true)}>
                  Войти
                </button>
              )}
            </div>
          </div>
        </div>
      </header>
      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
    </>
  );
}

const styles = {
  header: {
    width: '100%',
    height: 50,
    backgroundColor: 'rgba(31, 31, 31, 1)',
    borderBottom: '1.5px solid #e4bf2d',
    position: 'fixed',
    top: 0,
    left: 0,
    zIndex: 1000,
  },
  container: {
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr 1fr',
    gridTemplateRows: '1fr',
    gap: '20px',
    alignItems: 'center',
    height: '100%',
    width: '100%',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gridColumn: '1 / 2',
  },
  logoIcon: {
    width: 36,
    height: 36,
    objectFit: 'contain',
    marginRight: 9,
  },
  logoText: {
    fontSize: 18,
    fontWeight: 500,
    color: '#ffffff',
  },
  tradeText: {
    fontSize: 18,
    fontWeight: 500,
    color: '#e4bf2d',
  },
  nav: {
    display: 'flex',
    gap: 20,
    alignItems: 'center',
    justifyContent: 'center',
    gridColumn: '2 / 3',
  },
  navLink: {
    fontSize: 12,
    fontWeight: 500,
    color: '#ffffff',
    cursor: 'pointer',
    textDecoration: 'none',
  },
  rightSide: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    justifyContent: 'flex-end',
    gridColumn: '3 / 4',
  },
  username: {
    fontSize: 13,
    fontWeight: 500,
    color: '#e4bf2d',
    maxWidth: 120,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  logoutBtn: {
    background: 'transparent',
    border: '1px solid #555',
    borderRadius: 6,
    padding: '4px 10px',
    color: '#aaa',
    fontSize: 12,
    cursor: 'pointer',
    fontFamily: 'inherit',
  },
  steamSpan: {
    background: '#e4bf2d',
    border: 'none',
    borderRadius: 8,
    padding: '5px 14px',
    color: '#1f1f1f',
    fontSize: 12,
    fontWeight: 700,
    cursor: 'pointer',
    fontFamily: 'inherit',
  },
};
