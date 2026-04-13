import React from 'react';
import marketCard from '../assets/market-card.png';
import exchangeCard from '../assets/exchange-card.png';
import auctionCard from '../assets/auction-card.png';

export default function ServiceCards() {
  return (
    <section style={styles.section}>
      <div style={styles.card}>
        <img src={marketCard} alt="Market" style={styles.cardImage} />
        <div style={styles.cardContent}>
        </div>
      </div>
      <div style={styles.card}>
        <img src={exchangeCard} alt="Exchange" style={styles.cardImage} />
        <div style={styles.cardContent}>
        </div>
      </div>
      <div style={styles.card}>
        <img src={auctionCard} alt="Auction" style={styles.cardImage} />
        <div style={styles.cardContent}>
        </div>
      </div>
    </section>
  );
}

const styles = {
  section: {
    display: 'flex',
    justifyContent: 'center',
    gap: 30,
    padding: '90px 100px',
    flexWrap: 'wrap',
  },
  card: {
    width: 605,
    height: 400,
    borderRadius: 35,
    overflow: 'hidden',
    position: 'relative',
  },
  cardImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  cardContent: {
    position: 'absolute',
    top: 16,
    left: 16,
  },
  cardTitle: {
    fontSize: 24,
    fontWeight: 600,
    color: '#1f1f1f',
    marginBottom: 20,
  },
  cardText: {
    fontSize: 14,
    fontWeight: 500,
    color: '#000000',
    marginBottom: 10,
    opacity: 0.8,
  },
};
