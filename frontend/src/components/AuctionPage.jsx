import React, { useState, useEffect, useCallback, useRef } from 'react';
import { io } from 'socket.io-client';
import plusIcon from '../assets/plus-white.svg';
import { lotsAPI, gamesAPI } from '../api';
import { useAuth } from '../context/AuthContext';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

function formatTimeLeft(endTime) {
  const diff = new Date(endTime) - new Date();
  if (diff <= 0) return 'Завершён';
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  return `${h}ч ${m}м ${s}с`;
}

const AuctionPage = () => {
  const { user } = useAuth();
  const [lots, setLots] = useState([]);
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGame, setSelectedGame] = useState('');
  const [bidAmounts, setBidAmounts] = useState({});
  const [bidErrors, setBidErrors] = useState({});
  const [bidLoading, setBidLoading] = useState({});
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const socketRef = useRef(null);
  const [, forceUpdate] = useState(0);

  useEffect(() => {
    socketRef.current = io(API_URL);
    return () => socketRef.current?.disconnect();
  }, []);

  useEffect(() => {
    gamesAPI.getAll().then(setGames).catch(() => {});
  }, []);

  const fetchLots = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 24, status: 'ACTIVE' };
      if (selectedGame) params.gameId = selectedGame;
      if (searchTerm) params.search = searchTerm;
      const data = await lotsAPI.getLots(params);
      setLots(data.lots || []);
      setTotalPages(data.pages || 1);
      data.lots?.forEach(lot => socketRef.current?.emit('subscribe-lot', lot.id));
    } catch (e) {
      setError('Не удалось загрузить лоты');
    } finally {
      setLoading(false);
    }
  }, [page, selectedGame, searchTerm]);

  useEffect(() => { fetchLots(); }, [fetchLots]);

  useEffect(() => {
    const socket = socketRef.current;
    if (!socket) return;
    const handler = ({ lotId, amount, username }) => {
      setLots(prev => prev.map(lot =>
        lot.id === lotId
          ? { ...lot, bids: [{ amount, user: { username } }, ...(lot.bids || [])] }
          : lot
      ));
    };
    socket.on('bid-update', handler);
    return () => socket.off('bid-update', handler);
  }, []);

  useEffect(() => {
    const t = setInterval(() => forceUpdate(n => n + 1), 1000);
    return () => clearInterval(t);
  }, []);

  const handlePlaceBid = async (lot) => {
    if (!user) { alert('Войдите в аккаунт чтобы сделать ставку'); return; }
    const amount = parseFloat(bidAmounts[lot.id]);
    const currentPrice = lot.bids?.[0]?.amount || lot.startPrice;
    if (!amount || amount <= currentPrice) {
      setBidErrors(prev => ({ ...prev, [lot.id]: `Ставка должна быть > ${currentPrice.toFixed(2)} ₽` }));
      return;
    }
    setBidErrors(prev => ({ ...prev, [lot.id]: '' }));
    setBidLoading(prev => ({ ...prev, [lot.id]: true }));
    try {
      await lotsAPI.placeBid(lot.id, amount);
      setBidAmounts(prev => ({ ...prev, [lot.id]: '' }));
    } catch (e) {
      setBidErrors(prev => ({ ...prev, [lot.id]: e.message }));
    } finally {
      setBidLoading(prev => ({ ...prev, [lot.id]: false }));
    }
  };

  return (
    <div className="auction-page">
      <div className="auction-container">
        <h1 className="auction-title">Аукцион</h1>
        <div className="controls-row">
          <div className="game-selector">
            <select value={selectedGame} onChange={e => { setSelectedGame(e.target.value); setPage(1); }}>
              <option value="">Все игры</option>
              {games.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
            </select>
            <img src={plusIcon} alt="toggle" className="select-icon" />
          </div>
          <div className="search-wrapper">
            <div className="search-bar">
              <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
                <circle cx="10" cy="10" r="7" stroke="#828282" strokeWidth="2"/>
                <path d="M15 15L20 20" stroke="#828282" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              <input
                type="text"
                placeholder="Поиск..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && (setPage(1), fetchLots())}
              />
            </div>
          </div>
          <button className="create-lot-btn" onClick={() => { setPage(1); fetchLots(); }}>Найти</button>
        </div>

        {error && <div style={{ color: '#ff6b6b', textAlign: 'center', marginBottom: 20 }}>{error}</div>}
        {loading ? (
          <div style={{ color: '#aaa', textAlign: 'center', padding: 60 }}>Загрузка лотов...</div>
        ) : lots.length === 0 ? (
          <div style={{ color: '#aaa', textAlign: 'center', padding: 60 }}>Лоты не найдены</div>
        ) : (
          <div className="lots-grid">
            {lots.map(lot => {
              const currentPrice = lot.bids?.[0]?.amount || lot.startPrice;
              const timeLeft = formatTimeLeft(lot.endTime);
              const isEnded = timeLeft === 'Завершён';
              return (
                <div key={lot.id} className="lot-card">
                  {lot.image
                    ? <img src={`${API_URL}${lot.image}`} alt={lot.name} className="lot-image" />
                    : <div className="lot-image-placeholder" />
                  }
                  <div className="lot-info">
                    <div className="lot-game">{lot.game?.name}</div>
                    <div className="lot-name" title={lot.name}>{lot.name}</div>
                    <div className="lot-price">
                      {currentPrice.toFixed(2)} ₽
                      {lot.bids?.[0] && <span className="lot-bidder"> · {lot.bids[0].user?.username}</span>}
                    </div>
                    <div className="lot-time" style={{ color: isEnded ? '#ff6b6b' : '#fff' }}>
                      {isEnded ? 'Завершён' : `⏱ ${timeLeft}`}
                    </div>
                    {!isEnded && (
                      <>
                        <input
                          type="number"
                          placeholder={`> ${(currentPrice + lot.bidStep).toFixed(2)}`}
                          value={bidAmounts[lot.id] || ''}
                          onChange={e => setBidAmounts(prev => ({ ...prev, [lot.id]: e.target.value }))}
                          className="bid-input"
                        />
                        {bidErrors[lot.id] && <div className="bid-error">{bidErrors[lot.id]}</div>}
                        <button className="bid-button" onClick={() => handlePlaceBid(lot)} disabled={bidLoading[lot.id]}>
                          {bidLoading[lot.id] ? '...' : 'Сделать ставку'}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {totalPages > 1 && (
          <div className="pagination">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>←</button>
            <span>{page} / {totalPages}</span>
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>→</button>
          </div>
        )}
      </div>

      <style>{`
        .auction-page { background: #1f1f1f; font-family: 'Montserrat', sans-serif; min-height: 100vh; }
        .auction-container { max-width: 1440px; margin: 0 auto; padding: 80px 100px 60px; }
        .auction-title { text-align: center; font-size: 36px; font-weight: 600; color: #e4bf2d; margin-bottom: 40px; }
        .controls-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 40px; gap: 20px; flex-wrap: wrap; }
        .game-selector { position: relative; width: 140px; }
        .game-selector select { width: 100%; background: #1f1f1f; border: 1px solid #e4bf2d; border-radius: 5px; padding: 6px 10px; color: #fff; font-size: 14px; appearance: none; cursor: pointer; font-family: inherit; }
        .select-icon { position: absolute; right: 10px; top: 50%; transform: translateY(-50%); width: 14px; pointer-events: none; }
        .search-wrapper { flex: 1; display: flex; justify-content: center; }
        .search-bar { display: flex; align-items: center; width: 500px; max-width: 100%; border: 2px solid #e4bf2d; padding: 12px 20px; }
        .search-bar svg { margin-right: 12px; flex-shrink: 0; }
        .search-bar input { flex: 1; background: transparent; border: none; outline: none; color: #fff; font-size: 15px; font-family: inherit; }
        .search-bar input::placeholder { color: #888; }
        .create-lot-btn { background: #e4bf2d; border: none; border-radius: 8px; padding: 8px 20px; font-size: 13px; font-weight: 600; color: #1f1f1f; cursor: pointer; font-family: inherit; }
        .lots-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(182px, 1fr)); gap: 24px; }
        .lot-card { background: rgba(255,255,255,0.08); border-radius: 14px; overflow: hidden; display: flex; flex-direction: column; }
        .lot-image { width: 100%; height: 110px; object-fit: cover; }
        .lot-image-placeholder { width: 100%; height: 110px; background: #2a2a2a; }
        .lot-info { padding: 10px 12px 12px; display: flex; flex-direction: column; gap: 4px; flex: 1; }
        .lot-game { font-size: 10px; color: #e4bf2d; font-weight: 600; text-transform: uppercase; }
        .lot-name { font-size: 12px; font-weight: 500; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .lot-price { font-size: 13px; font-weight: 600; color: #e4bf2d; }
        .lot-bidder { font-size: 10px; color: #aaa; font-weight: 400; }
        .lot-time { font-size: 11px; margin-bottom: 4px; }
        .bid-input { width: 100%; background: #1f1f1f; border: 1px solid #444; border-radius: 6px; padding: 5px 8px; color: #fff; font-size: 12px; font-family: inherit; box-sizing: border-box; }
        .bid-error { font-size: 10px; color: #ff6b6b; }
        .bid-button { width: 100%; background: #e4bf2d; border: none; border-radius: 6px; padding: 7px 0; font-size: 12px; font-weight: 600; color: #1f1f1f; cursor: pointer; font-family: inherit; margin-top: 4px; }
        .bid-button:disabled { opacity: 0.5; cursor: not-allowed; }
        .pagination { display: flex; justify-content: center; align-items: center; gap: 20px; margin-top: 40px; color: #fff; }
        .pagination button { background: #2a2a2a; border: 1px solid #444; color: #fff; padding: 8px 18px; border-radius: 8px; cursor: pointer; font-size: 16px; }
        .pagination button:disabled { opacity: 0.3; cursor: not-allowed; }
        @media (max-width: 800px) { .auction-container { padding: 70px 16px 40px; } }
      `}</style>
    </div>
  );
};

export default AuctionPage;
