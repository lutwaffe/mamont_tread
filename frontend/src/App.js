import React from 'react';
import { Routes, Route } from 'react-router-dom';
import './App.css';
import Header from './components/Header';
import Footer from './components/Footer';
import HeroSection from './components/HeroSection';
import ServiceCards from './components/ServiceCards';

import ExchangePage from './components/ExchangePage';
import MarketPage from './components/MarketPage';
import AuctionPage from './components/AuctionPage';
import FaqPage from './components/FaqPage';

const HomePage = () => (
  <main>
    <HeroSection />
    <ServiceCards />
  </main>
);

function App() {
  return (
    <div className="App">
      <Header />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/exchange" element={<ExchangePage />} />
        <Route path="/market" element={<MarketPage />} />
        <Route path="/auction" element={<AuctionPage />} />
        <Route path="/faq" element={<FaqPage />} />
      </Routes>
      <Footer />
    </div>
  );
}

export default App;
