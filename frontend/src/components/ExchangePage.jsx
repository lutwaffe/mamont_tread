import React, { useState, useEffect } from 'react';
import doubleArrowIcon from '../assets/double-arrow.svg';
import corzinaIcon from '../assets/Corzina.svg';
import plusIcon from '../assets/plus-white.svg';
import { itemsAPI, gamesAPI } from '../api';
import { useAuth } from '../context/AuthContext';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const ExchangePage = () => {
  const { user } = useAuth();
  const [myItems, setMyItems] = useState([]);
  const [shopItems, setShopItems] = useState([]);
  const [games, setGames] = useState([]);
  const [loadingMy, setLoadingMy] = useState(false);
  const [loadingShop, setLoadingShop] = useState(true);
  const [shopGame, setShopGame] = useState('');
  const [shopSearch, setShopSearch] = useState('');
  const [shopPage, setShopPage] = useState(1);
  const [shopTotalPages, setShopTotalPages] = useState(1);
  const [selectedOffer, setSelectedOffer] = useState([]);
  const [selectedReceive, setSelectedReceive] = useState([]);
  const [extraCash, setExtraCash] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    gamesAPI.getAll().then(setGames).catch(() => {});
  }, []);
  useEffect(() => {
    if (!user) { setMyItems([]); return; }
    setLoadingMy(true);
    itemsAPI.getMyItems()
      .then(data => setMyItems(data.items || []))
      .catch(() => setMyItems([]))
      .finally(() => setLoadingMy(false));
  }, [user]);
  useEffect(() => {
    setLoadingShop(true);
    const params = { page: shopPage, limit: 20 };
    if (shopGame) params.gameId = shopGame;
    if (shopSearch) params.search = shopSearch;
    itemsAPI.getItems(params)
      .then(data => { setShopItems(data.items || []); setShopTotalPages(data.pages || 1); })
      .catch(() => setShopItems([]))
      .finally(() => setLoadingShop(false));
  }, [shopPage, shopGame, shopSearch]);

  const toggleOffer = (item) => {
    setSelectedOffer(prev => prev.find(i => i.id === item.id)
      ? prev.filter(i => i.id !== item.id)
      : [...prev, item]);
  };
  const toggleReceive = (item) => {
    setSelectedReceive(prev => prev.find(i => i.id === item.id)
      ? prev.filter(i => i.id !== item.id)
      : [...prev, item]);
  };

  const totalOffer = selectedOffer.reduce((s, i) => s + i.price, 0) + extraCash;
  const totalReceive = selectedReceive.reduce((s, i) => s + i.price, 0);
  const canExchange = selectedOffer.length > 0 && selectedReceive.length > 0 && totalOffer >= totalReceive;

  const handleExchange = async () => {
    if (!user) { alert('Войдите в аккаунт'); return; }
    if (!canExchange) { setMsg('Недостаточная стоимость предложения'); return; }
    setSubmitting(true);
    setMsg('');
    await new Promise(r => setTimeout(r, 800));
    setMsg('Предложение об обмене отправлено продавцу!');
    setSelectedOffer([]);
    setSelectedReceive([]);
    setExtraCash(0);
    setSubmitting(false);
  };

  return (
    <div className="ep-page">
      <div className="ep-container">
        <h1 className="ep-title">Обмен</h1>

        {!user && (
          <div className="ep-notice">Войдите в аккаунт чтобы видеть свои предметы и делать предложения об обмене</div>
        )}
        <div className="ep-section-label">Мои предметы</div>
        <div className="ep-separator" />
        <div className="ep-inventory">
          {!user ? (
            <div className="ep-empty">Не авторизованы</div>
          ) : loadingMy ? (
            <div className="ep-empty">Загрузка...</div>
          ) : myItems.length === 0 ? (
            <div className="ep-empty">У вас нет предметов на продажу</div>
          ) : (
            <div className="ep-grid">
              {myItems.map(item => (
                <div
                  key={item.id}
                  className={`ep-card ${selectedOffer.find(i => i.id === item.id) ? 'selected' : ''}`}
                  onClick={() => toggleOffer(item)}
                >
                  {item.image
                    ? <img src={`${API_URL}${item.image}`} alt={item.name} className="ep-img" />
                    : <div className="ep-img-placeholder" />
                  }
                  <div className="ep-card-info">
                    <div className="ep-card-name">{item.name}</div>
                    <div className="ep-card-price">{item.price.toFixed(2)} ₽</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="ep-separator" />
        <div className="ep-trade-block">
          <div className="ep-trade-col">
            <div className="ep-trade-label">Вы предлагаете</div>
            <div className="ep-selected-list">
              {selectedOffer.length === 0
                ? <div className="ep-empty-sm">Выберите предметы выше</div>
                : selectedOffer.map(item => (
                  <div key={item.id} className="ep-selected-item">
                    {item.image && <img src={`${API_URL}${item.image}`} alt="" />}
                    <span>{item.name}</span>
                    <button onClick={() => toggleOffer(item)}>✕</button>
                  </div>
                ))
              }
            </div>
            <div className="ep-cash-row">
              <input
                type="number"
                value={extraCash}
                min={0}
                onChange={e => setExtraCash(parseFloat(e.target.value) || 0)}
                className="ep-cash-input"
                placeholder="Доплата ₽"
              />
              <img src={corzinaIcon} alt="" style={{ width: 16 }} />
            </div>
            <div className="ep-total">Итого: {totalOffer.toFixed(2)} ₽</div>
          </div>

          <div className="ep-arrow">
            <img src={doubleArrowIcon} alt="⇄" style={{ width: 40 }} />
          </div>

          <div className="ep-trade-col">
            <div className="ep-trade-label">Вы получаете</div>
            <div className="ep-selected-list">
              {selectedReceive.length === 0
                ? <div className="ep-empty-sm">Выберите предметы ниже</div>
                : selectedReceive.map(item => (
                  <div key={item.id} className="ep-selected-item">
                    {item.image && <img src={`${API_URL}${item.image}`} alt="" />}
                    <span>{item.name}</span>
                    <button onClick={() => toggleReceive(item)}>✕</button>
                  </div>
                ))
              }
            </div>
            <div className="ep-total ep-total-right">{totalReceive.toFixed(2)} ₽</div>
          </div>
        </div>

        {msg && <div className="ep-msg">{msg}</div>}

        {(selectedOffer.length > 0 || selectedReceive.length > 0) && (
          <div className="ep-submit-row">
            <button className="ep-submit-btn" onClick={handleExchange} disabled={!canExchange || submitting}>
              {submitting ? 'Отправка...' : 'Предложить обмен'}
            </button>
            {!canExchange && totalOffer < totalReceive && (
              <span className="ep-hint">Нехватает {(totalReceive - totalOffer).toFixed(2)} ₽</span>
            )}
          </div>
        )}

        {/* Магазин */}
        <div className="ep-shop-header">
          <div className="ep-section-label">Магазин</div>
          <div className="ep-shop-controls">
            <div className="game-selector">
              <select value={shopGame} onChange={e => { setShopGame(e.target.value); setShopPage(1); }}>
                <option value="">Все игры</option>
                {games.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
              </select>
              <img src={plusIcon} alt="" className="select-icon" />
            </div>
            <div className="ep-search">
              <svg width="18" height="18" viewBox="0 0 22 22" fill="none">
                <circle cx="10" cy="10" r="7" stroke="#828282" strokeWidth="2"/>
                <path d="M15 15L20 20" stroke="#828282" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              <input
                type="text"
                placeholder="Поиск..."
                value={shopSearch}
                onChange={e => { setShopSearch(e.target.value); setShopPage(1); }}
              />
            </div>
          </div>
        </div>

        <div className="ep-separator" />
        <div className="ep-inventory">
          {loadingShop ? (
            <div className="ep-empty">Загрузка...</div>
          ) : shopItems.length === 0 ? (
            <div className="ep-empty">Товары не найдены</div>
          ) : (
            <div className="ep-grid">
              {shopItems.map(item => (
                <div
                  key={item.id}
                  className={`ep-card ${selectedReceive.find(i => i.id === item.id) ? 'selected' : ''}`}
                  onClick={() => toggleReceive(item)}
                >
                  {item.image
                    ? <img src={`${API_URL}${item.image}`} alt={item.name} className="ep-img" />
                    : <div className="ep-img-placeholder" />
                  }
                  <div className="ep-card-info">
                    <div className="ep-card-game">{item.game?.name}</div>
                    <div className="ep-card-name">{item.name}</div>
                    <div className="ep-card-seller">от {item.seller?.username}</div>
                    <div className="ep-card-price">{item.price.toFixed(2)} ₽</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        {shopTotalPages > 1 && (
          <div className="ep-pagination">
            <button onClick={() => setShopPage(p => Math.max(1, p - 1))} disabled={shopPage === 1}>←</button>
            <span>{shopPage} / {shopTotalPages}</span>
            <button onClick={() => setShopPage(p => Math.min(shopTotalPages, p + 1))} disabled={shopPage === shopTotalPages}>→</button>
          </div>
        )}
      </div>

      <style>{`
        .ep-page { background: #1f1f1f; font-family: 'Montserrat', sans-serif; min-height: 100vh; padding-top: 50px; }
        .ep-container { max-width: 1440px; margin: 0 auto; padding: 30px 100px 60px; }
        .ep-title { text-align: center; font-size: 36px; font-weight: 600; color: #e4bf2d; margin-bottom: 30px; }
        .ep-notice { background: #2a2a2a; border: 1px solid #e4bf2d; border-radius: 10px; padding: 12px 20px; color: #ccc; font-size: 13px; text-align: center; margin-bottom: 20px; }
        .ep-section-label { color: #e4bf2d; font-size: 18px; font-weight: 600; margin-bottom: 10px; }
        .ep-separator { height: 1px; background: #333; margin-bottom: 16px; }
        .ep-inventory { min-height: 120px; margin-bottom: 16px; }
        .ep-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 12px; }
        .ep-card { background: rgba(255,255,255,0.07); border-radius: 10px; overflow: hidden; cursor: pointer; border: 2px solid transparent; transition: border-color 0.15s; }
        .ep-card.selected { border-color: #e4bf2d; }
        .ep-card:hover { border-color: #b89a20; }
        .ep-img { width: 100%; height: 90px; object-fit: cover; }
        .ep-img-placeholder { width: 100%; height: 90px; background: #2a2a2a; }
        .ep-card-info { padding: 6px 8px 8px; }
        .ep-card-game { font-size: 9px; color: #e4bf2d; font-weight: 600; text-transform: uppercase; }
        .ep-card-name { font-size: 11px; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .ep-card-seller { font-size: 9px; color: #666; }
        .ep-card-price { font-size: 12px; font-weight: 700; color: #e4bf2d; margin-top: 2px; }
        .ep-empty { color: #666; font-size: 13px; text-align: center; padding: 30px 0; }
        .ep-trade-block { display: flex; gap: 24px; align-items: flex-start; margin: 24px 0; }
        .ep-trade-col { flex: 1; display: flex; flex-direction: column; gap: 8px; }
        .ep-trade-label { color: #e4bf2d; font-size: 15px; font-weight: 600; }
        .ep-selected-list { background: #2a2a2a; border-radius: 10px; padding: 10px; min-height: 80px; display: flex; flex-direction: column; gap: 6px; }
        .ep-selected-item { display: flex; align-items: center; gap: 8px; background: #333; border-radius: 6px; padding: 6px 8px; }
        .ep-selected-item img { width: 36px; height: 24px; object-fit: cover; border-radius: 4px; }
        .ep-selected-item span { flex: 1; font-size: 12px; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .ep-selected-item button { background: none; border: none; color: #888; cursor: pointer; font-size: 12px; }
        .ep-empty-sm { color: #555; font-size: 12px; text-align: center; padding: 10px 0; }
        .ep-cash-row { display: flex; align-items: center; gap: 8px; }
        .ep-cash-input { flex: 1; background: #2a2a2a; border: 1px solid #444; border-radius: 6px; padding: 7px 10px; color: #fff; font-size: 13px; font-family: inherit; }
        .ep-total { font-size: 13px; font-weight: 600; color: #fff; }
        .ep-total-right { text-align: right; }
        .ep-arrow { display: flex; align-items: center; justify-content: center; padding-top: 50px; }
        .ep-submit-row { display: flex; align-items: center; gap: 16px; margin-bottom: 30px; }
        .ep-submit-btn { background: #e4bf2d; border: none; border-radius: 10px; padding: 11px 30px; font-size: 15px; font-weight: 700; color: #1f1f1f; cursor: pointer; font-family: inherit; }
        .ep-submit-btn:disabled { opacity: 0.4; cursor: not-allowed; }
        .ep-hint { color: #ff6b6b; font-size: 13px; }
        .ep-msg { color: #6bff9e; font-size: 14px; margin-bottom: 16px; }
        .ep-shop-header { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; margin-top: 30px; margin-bottom: 10px; }
        .ep-shop-controls { display: flex; gap: 12px; align-items: center; }
        .ep-search { display: flex; align-items: center; border: 1px solid #444; border-radius: 6px; padding: 6px 12px; gap: 8px; }
        .ep-search input { background: transparent; border: none; outline: none; color: #fff; font-size: 13px; font-family: inherit; }
        .ep-search input::placeholder { color: #666; }
        .game-selector { position: relative; }
        .game-selector select { background: #1f1f1f; border: 1px solid #e4bf2d; border-radius: 5px; padding: 6px 30px 6px 10px; color: #fff; font-size: 13px; appearance: none; cursor: pointer; font-family: inherit; }
        .select-icon { position: absolute; right: 8px; top: 50%; transform: translateY(-50%); width: 12px; pointer-events: none; }
        .ep-pagination { display: flex; justify-content: center; align-items: center; gap: 20px; margin-top: 30px; color: #fff; }
        .ep-pagination button { background: #2a2a2a; border: 1px solid #444; color: #fff; padding: 8px 16px; border-radius: 8px; cursor: pointer; }
        .ep-pagination button:disabled { opacity: 0.3; cursor: not-allowed; }
        @media (max-width: 900px) { .ep-container { padding: 20px 16px 40px; } .ep-trade-block { flex-direction: column; } .ep-arrow { padding-top: 0; } }
      `}</style>
    </div>
  );
};

export default ExchangePage;
