import React, { useState, useEffect, useCallback } from 'react';
import plusIcon from '../assets/plus-white.svg';
import minusIcon from '../assets/minus.svg';
import { itemsAPI, gamesAPI } from '../api';
import { useAuth } from '../context/AuthContext';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const MarketPage = () => {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [cart, setCart] = useState([]);
  const [toast, setToast] = useState({ visible: false, message: '' });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState({ gameId: '', priceMin: '', priceMax: '' });
  const [collapsedSections, setCollapsedSections] = useState({ price: false, games: false });

  useEffect(() => {
    gamesAPI.getAll().then(setGames).catch(() => {});
  }, []);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 30 };
      if (filters.gameId) params.gameId = filters.gameId;
      if (filters.priceMin) params.minPrice = filters.priceMin;
      if (filters.priceMax) params.maxPrice = filters.priceMax;
      if (searchTerm) params.search = searchTerm;
      const data = await itemsAPI.getItems(params);
      setItems(data.items || []);
      setTotalPages(data.pages || 1);
    } catch (e) {
      setError('Не удалось загрузить товары');
    } finally {
      setLoading(false);
    }
  }, [page, filters, searchTerm]);

  useEffect(() => { fetchItems(); }, [fetchItems]);

  const addToCart = (item) => {
    setCart(prev => [...prev, item]);
    setToast({ visible: true, message: `Добавлено: ${item.name} — ${item.price.toFixed(2)} ₽` });
    setTimeout(() => setToast({ visible: false, message: '' }), 2500);
  };

  const removeFromCart = (id) => setCart(prev => { const idx = prev.findLastIndex(i => i.id === id); return prev.filter((_, i) => i !== idx); });
  const cartTotal = cart.reduce((s, i) => s + i.price, 0);

  const handleBuy = () => {
    if (!user) { alert('Войдите в аккаунт для покупки'); return; }
    if (cart.length === 0) return;
    alert(`Заказ на сумму ${cartTotal.toFixed(2)} ₽ принят! (Интеграция с оплатой не реализована)`);
    setCart([]);
  };

  const toggleSection = (k) => setCollapsedSections(prev => ({ ...prev, [k]: !prev[k] }));

  return (
    <div className="market-page">
      {toast.visible && <div className="toast">{toast.message}</div>}

      <div className="market-layout">
        <aside className="filters-sidebar">
          <div className="filters-header" onClick={() => setFiltersOpen(o => !o)}>
            <span>Фильтры</span>
            <img src={filtersOpen ? minusIcon : plusIcon} alt="toggle" style={{ width: 16 }} />
          </div>
          <div className={`filters-body ${filtersOpen ? 'open' : ''}`}>
            <div className="filter-section">
              <div className="filter-title" onClick={() => toggleSection('games')}>
                Игра <img src={collapsedSections.games ? plusIcon : minusIcon} alt="" style={{ width: 12 }} />
              </div>
              {!collapsedSections.games && (
                <div className="filter-options">
                  <label className="filter-option">
                    <input type="radio" name="game" value="" checked={filters.gameId === ''} onChange={() => setFilters(f => ({ ...f, gameId: '' }))} />
                    Все игры
                  </label>
                  {games.map(g => (
                    <label key={g.id} className="filter-option">
                      <input type="radio" name="game" value={g.id} checked={filters.gameId === g.id} onChange={() => setFilters(f => ({ ...f, gameId: g.id }))} />
                      {g.name}
                    </label>
                  ))}
                </div>
              )}
            </div>

            {/* Price */}
            <div className="filter-section">
              <div className="filter-title" onClick={() => toggleSection('price')}>
                Цена <img src={collapsedSections.price ? plusIcon : minusIcon} alt="" style={{ width: 12 }} />
              </div>
              {!collapsedSections.price && (
                <div className="price-inputs">
                  <input type="number" placeholder="От" value={filters.priceMin} onChange={e => setFilters(f => ({ ...f, priceMin: e.target.value }))} className="price-input" />
                  <input type="number" placeholder="До" value={filters.priceMax} onChange={e => setFilters(f => ({ ...f, priceMax: e.target.value }))} className="price-input" />
                </div>
              )}
            </div>

            <button className="apply-btn" onClick={() => { setPage(1); fetchItems(); }}>Применить</button>
          </div>
        </aside>
        <div className="market-main">
          <div className="market-header">
            <h1 className="market-title">Маркет</h1>
            <div className="market-topbar">
              <div className="search-bar">
                <svg width="20" height="20" viewBox="0 0 22 22" fill="none">
                  <circle cx="10" cy="10" r="7" stroke="#828282" strokeWidth="2"/>
                  <path d="M15 15L20 20" stroke="#828282" strokeWidth="2" strokeLinecap="round"/>
                </svg>
                <input
                  type="text"
                  placeholder="Поиск товара..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && (setPage(1), fetchItems())}
                />
              </div>
              {cart.length > 0 && (
                <div className="cart-summary">
                  <span>{cart.length} шт · {cartTotal.toFixed(2)} ₽</span>
                  <button className="buy-btn" onClick={handleBuy}>Купить</button>
                  <button className="cart-clear" onClick={() => setCart([])}>✕</button>
                </div>
              )}
            </div>
          </div>

          {error && <div style={{ color: '#ff6b6b', margin: '20px 0' }}>{error}</div>}

          {loading ? (
            <div style={{ color: '#aaa', textAlign: 'center', padding: 60 }}>Загрузка товаров...</div>
          ) : items.length === 0 ? (
            <div style={{ color: '#aaa', textAlign: 'center', padding: 60 }}>Товары не найдены</div>
          ) : (
            <div className="items-grid">
              {items.map(item => (
                <div key={item.id} className="item-card" onClick={() => addToCart(item)}>
                  {item.image
                    ? <img src={`${API_URL}${item.image}`} alt={item.name} className="item-image" />
                    : <div className="item-image-placeholder" />
                  }
                  <div className="item-info">
                    <div className="item-game">{item.game?.name}</div>
                    <div className="item-name" title={item.name}>{item.name}</div>
                    <div className="item-seller">от {item.seller?.username}</div>
                    <div className="item-price">{item.price.toFixed(2)} ₽</div>
                  </div>
                </div>
              ))}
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
      </div>

      <style>{`
        .market-page { background: #1f1f1f; font-family: 'Montserrat', sans-serif; min-height: 100vh; padding-top: 50px; }
        .market-layout { display: flex; max-width: 1440px; margin: 0 auto; padding: 30px 40px 60px; gap: 30px; }
        .filters-sidebar { width: 200px; flex-shrink: 0; }
        .filters-header { display: flex; justify-content: space-between; align-items: center; color: #fff; font-size: 14px; font-weight: 600; cursor: pointer; padding: 10px 0; border-bottom: 1px solid #333; }
        .filters-body { display: none; flex-direction: column; gap: 0; }
        .filters-body.open { display: flex; }
        .filter-section { border-bottom: 1px solid #2a2a2a; padding: 12px 0; }
        .filter-title { display: flex; justify-content: space-between; color: #ccc; font-size: 13px; font-weight: 600; cursor: pointer; margin-bottom: 8px; }
        .filter-options { display: flex; flex-direction: column; gap: 6px; }
        .filter-option { display: flex; align-items: center; gap: 8px; color: #aaa; font-size: 12px; cursor: pointer; }
        .filter-option input { accent-color: #e4bf2d; }
        .price-inputs { display: flex; gap: 8px; }
        .price-input { flex: 1; background: #2a2a2a; border: 1px solid #444; border-radius: 6px; padding: 6px 8px; color: #fff; font-size: 12px; font-family: inherit; }
        .apply-btn { margin-top: 14px; width: 100%; background: #e4bf2d; border: none; border-radius: 8px; padding: 8px 0; font-size: 13px; font-weight: 600; color: #1f1f1f; cursor: pointer; font-family: inherit; }
        .market-main { flex: 1; min-width: 0; }
        .market-header { margin-bottom: 20px; }
        .market-title { font-size: 32px; font-weight: 600; color: #e4bf2d; margin-bottom: 16px; }
        .market-topbar { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
        .search-bar { display: flex; align-items: center; border: 2px solid #e4bf2d; padding: 10px 16px; flex: 1; max-width: 500px; }
        .search-bar svg { margin-right: 10px; flex-shrink: 0; }
        .search-bar input { background: transparent; border: none; outline: none; color: #fff; font-size: 14px; font-family: inherit; flex: 1; }
        .search-bar input::placeholder { color: #666; }
        .cart-summary { display: flex; align-items: center; gap: 10px; background: #2a2a2a; border-radius: 10px; padding: 8px 14px; }
        .cart-summary span { color: #fff; font-size: 13px; font-weight: 500; }
        .buy-btn { background: #e4bf2d; border: none; border-radius: 6px; padding: 6px 14px; font-size: 13px; font-weight: 700; color: #1f1f1f; cursor: pointer; font-family: inherit; }
        .cart-clear { background: none; border: none; color: #888; font-size: 14px; cursor: pointer; }
        .items-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 16px; }
        .item-card { background: rgba(255,255,255,0.07); border-radius: 12px; overflow: hidden; cursor: pointer; transition: transform 0.15s, box-shadow 0.15s; }
        .item-card:hover { transform: translateY(-2px); box-shadow: 0 4px 20px rgba(228,191,45,0.15); }
        .item-image { width: 100%; height: 100px; object-fit: cover; }
        .item-image-placeholder { width: 100%; height: 100px; background: #2a2a2a; }
        .item-info { padding: 8px 10px 10px; }
        .item-game { font-size: 9px; color: #e4bf2d; font-weight: 600; text-transform: uppercase; margin-bottom: 2px; }
        .item-name { font-size: 11px; font-weight: 500; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-bottom: 2px; }
        .item-seller { font-size: 10px; color: #666; margin-bottom: 4px; }
        .item-price { font-size: 13px; font-weight: 700; color: #e4bf2d; }
        .pagination { display: flex; justify-content: center; align-items: center; gap: 20px; margin-top: 40px; color: #fff; }
        .pagination button { background: #2a2a2a; border: 1px solid #444; color: #fff; padding: 8px 18px; border-radius: 8px; cursor: pointer; font-size: 16px; }
        .pagination button:disabled { opacity: 0.3; cursor: not-allowed; }
        .toast { position: fixed; bottom: 30px; right: 30px; background: #2a2a2a; border: 1px solid #e4bf2d; border-radius: 10px; padding: 12px 20px; color: #fff; font-size: 13px; z-index: 3000; }
        @media (max-width: 768px) { .market-layout { flex-direction: column; padding: 20px 16px; } .filters-sidebar { width: 100%; } .filters-body { display: flex; } }
      `}</style>
    </div>
  );
};

export default MarketPage;
