import React from 'react';
import img4 from '../assets/image 4.png';

export default function HeroSection() {
  return (
    <section style={styles.section}>
      <div className="container" style={styles.container}>
        <div style={styles.content}>
          <h1 style={styles.title}>
            Торгуйте, обменивайте и покупайте<br />
            <span style={styles.highlight}>игровые предметы</span><br />
            аксессуары и ценности
          </h1>
        </div>

      <div style={styles.card}>
        <img src={img4} alt="Exchange" style={styles.awp} />
        <div style={styles.cardContent}>
        </div>
      </div>
    
        <div style={styles.ctaContainer}>
          <button style={styles.ctaButton}>
            ПОПРОБОВАТЬ
          </button>
        </div>
        <div style={styles.stats}>
          <div style={styles.statItem}>
            <span style={styles.statNumber}>6</span>
            <div style={styles.statLine}></div>
            <span style={styles.statText}>площадок для<br /><span style={styles.highlight}>активной торговли</span></span>
          </div>
          
          <div style={styles.statItem}>
            <span style={styles.statNumber}>30 sec</span>
          <div style={styles.statLine}></div>
            <span style={styles.statText}>необходимо после входа <span style={styles.highlight}>на сайт для <br/>обмена или покупки</span></span>
          </div>
          
          <div style={styles.statItem}>
            <span style={styles.statNumber}>1 $</span>
            <div style={styles.statLine}></div>
            <span style={styles.statText}>достаточно для того <span style={styles.highlight}>чтобы начать трейд</span></span>
          </div>
        </div>
        <div style={styles.searchContainer}>
          <div style={styles.searchBar}>
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none" style={styles.searchIcon}>
              <circle cx="10" cy="10" r="7" stroke="#828282" strokeWidth="2"/>
              <path d="M15 15L20 20" stroke="#828282" strokeWidth="2" strokeLinecap="round"/>
            </svg>
            <input 
              type="text" 
              placeholder="Найди, что купить..." 
              style={styles.searchInput}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

const styles = {
  awp: {
  position: 'absolute',
  top: 364,         
  right: 310,        
  height: 'auto',
  zIndex: 10,     
  pointerEvents: 'none',
  },
  section: {
    paddingTop: 0,
    position: 'relative',
  },
  container: {
    display: 'flex',
    flexDirection: 'column',
  },
  content: {
    marginTop: 200,
    gridColumn: '1 / 8',
  },
title: {
    fontSize: 36,
    fontWeight: 600,
    lineHeight: 1.3,
    color: '#ffffff',
    marginBottom: 30,
    textAlign: 'left',
  },
highlight: {
  color: '#e4bf2d',
},
statText: {
  fontSize: 12,
  fontWeight: 500,
  color: '#ffffff',
  maxWidth: 150,
  lineHeight: 1.2,
  textAlign: 'left',      
  alignSelf: 'flex-start', 
  width: '100%',          
},
  ctaButton: {
    padding: '10px 30px',
    backgroundColor: '#e4bf2d',
    borderRadius: 8,
    color: '#1f1f1f',
    fontSize: 16,
    fontWeight: 600,
    letterSpacing: '-3%',
    transition: 'transform 0.2s, box-shadow 0.2s',
  },
  stats: {
    display: 'flex',
    gap: 62,
    marginTop: 51,
  },
  ctaContainer: {
    display: 'flex',
    justifyContent: 'flex-start',
    marginLeft: 106,
    marginTop: 30,
  },
statItem: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 0,
  },
statLine: {
    width: 150,
    height: 0,
    borderBottom: '1.5px solid #e4bf2d',
    marginBottom: 10,
    margin: '0 auto',
  },
statNumber: {
    fontSize: 36,
    fontWeight: 600,
    color: '#ffffff',
    letterSpacing: '-3%',
  },
  searchContainer: {
    marginTop: 75,
    width: 604,
    marginLeft: 'auto',
    marginRight: 'auto',
  },
  searchBar: {
    display: 'flex',
    alignItems: 'center',
    padding: '15px 20px',
    border: '2px solid #e4bf2d',
    borderRadius: 0,
    backgroundColor: 'transparent',
  },
  searchIcon: {
    marginRight: 15,
  },
  searchInput: {
    flex: 1,
    backgroundColor: 'transparent',
    border: 'none',
    outline: 'none',
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 500,
    WebkitTextFillColor: '#ffffff',
  },
};