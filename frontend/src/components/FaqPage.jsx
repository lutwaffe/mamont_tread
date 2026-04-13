import React, { useState } from 'react';
import plusIcon from '../assets/plus.svg'; // путь к твоей иконке

const FAQPage = () => {
  const [searchTerm, setSearchTerm] = useState('');

  // Данные вопросов и ответов (пока статические, потом можно заменить на реальные)
  const faqData = {
    general: [
      { question: 'Что такое MamotTrade?', answer: 'MamontTrade — это платформа для обмена, покупки и продажи игровых предметов.' },
      { question: 'Как начать торговать?', answer: 'Зарегистрируйтесь через Steam, пополните баланс и выберите товар.' },
      { question: 'Какие игры поддерживаются?', answer: 'CS:GO, Dota 2, Rust, PUBG и другие.' },
    ],
    market: [
      { question: 'Сколько времени занимает покупка?', answer: 'Обычно от 30 секунд до 2 минут.' },
      { question: 'Почему безопасен обмен?', answer: 'Мы используем гаранта и проверку предметов.' },
      { question: 'Можно ли отменить сделку?', answer: 'До момента подтверждения — да, после — нет.' },
    ],
    auction: [
      { question: 'Как участвовать в аукционе?', answer: 'Выберите лот, сделайте ставку и ждите окончания.' },
      { question: 'Что если я выиграл аукцион?', answer: 'С вами свяжется продавец для передачи предмета.' },
    ],
    finance: [
      { question: 'Как пополнить баланс?', answer: 'Через Steam, карту или криптовалюту.' },
      { question: 'Как вывести деньги?', answer: 'На карту или WebMoney.' },
      { question: 'Есть ли комиссия?', answer: '5% от суммы сделки.' },
    ],
  };

  const [openItems, setOpenItems] = useState({});

  const toggleItem = (category, index) => {
    const key = `${category}-${index}`;
    setOpenItems(prev => ({ ...prev, [key]: !prev[key] }));
  };

  // Функция фильтрации вопросов по поисковому запросу
  const filterQuestions = (questions) => {
    if (!searchTerm.trim()) return questions;
    return questions.filter(item =>
      item.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.answer.toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  const renderQuestions = (questions, category) => {
    const filtered = filterQuestions(questions);
    if (filtered.length === 0) return <div className="no-results">Ничего не найдено</div>;
    return filtered.map((item, idx) => {
      const key = `${category}-${idx}`;
      const isOpen = openItems[key];
      return (
        <div key={key} className="faq-item">
          <div className="faq-question" onClick={() => toggleItem(category, idx)}>
            <span>{item.question}</span>
            <img src={plusIcon} alt="toggle" className={`plus-icon ${isOpen ? 'rotated' : ''}`} />
          </div>
          {isOpen && <div className="faq-answer">{item.answer}</div>}
        </div>
      );
    });
  };

  return (
    <div className="faq-page">
      <main className="faq-main">
        <h1 className="faq-title">FAQ</h1>

        {/* Строка поиска */}
        <div className="search-container">
          <div className="search-bar">
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none" className="search-icon">
              <circle cx="10" cy="10" r="7" stroke="#828282" strokeWidth="2"/>
              <path d="M15 15L20 20" stroke="#828282" strokeWidth="2" strokeLinecap="round"/>
            </svg>
            <input
              type="text"
              placeholder="Поиск по вопросам..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>
        </div>

        <div className="faq-sections">
          <div className="faq-section">
            <div className="section-header">
              <span>Общее</span>
              <div className="yellow-line"></div>
            </div>
            {renderQuestions(faqData.general, 'general')}
          </div>

          <div className="faq-section">
            <div className="section-header">
              <span>Маркет и Обмен</span>
              <div className="yellow-line"></div>
            </div>
            {renderQuestions(faqData.market, 'market')}
          </div>

          <div className="faq-section">
            <div className="section-header">
              <span>Аукцион</span>
              <div className="yellow-line"></div>
            </div>
            {renderQuestions(faqData.auction, 'auction')}
          </div>

          <div className="faq-section">
            <div className="section-header">
              <span>Финансы</span>
              <div className="yellow-line"></div>
            </div>
            {renderQuestions(faqData.finance, 'finance')}
          </div>
        </div>
      </main>

      <style jsx>{`
        .faq-page {
          background: #1f1f1f;
          color: #fff;
          font-family: 'Montserrat', sans-serif;
          min-height: 100vh;
        }
        .faq-main {
          max-width: 1440px;
          margin: 0 auto;
          padding: 100px 100px 60px; /* верхний отступ от хедера 50px */
        }
        .faq-title {
          font-size: 36px;
          font-weight: 600;
          color: #e4bf2d;
          letter-spacing: -0.03em;
          text-align: center;
          margin-bottom: 40px; /* расстояние от заголовка до строки поиска */
        }
        /* Строка поиска */
        .search-container {
          display: flex;
          justify-content: center;
          margin-bottom: 40px; /* расстояние от поиска до блоков */
        }
        .search-bar {
          display: flex;
          align-items: center;
          width: 605px;
          max-width: 100%;
          border: 2px solid #e4bf2d;
          background: transparent;
          padding: 14px 20px;
        }
        .search-icon {
          margin-right: 15px;
        }
        .search-input {
          flex: 1;
          background: transparent;
          border: none;
          outline: none;
          color: #fff;
          font-size: 16px;
          font-weight: 500;
          font-family: 'Montserrat', sans-serif;
        }
        .search-input::placeholder {
          color: #fff;
          opacity: 1;
        }
        .faq-sections {
          display: flex;
          justify-content: space-between;
          gap: 20px;
          flex-wrap: wrap;
        }
        .faq-section {
          flex: 1;
          min-width: 220px;
        }
        .section-header {
          margin-bottom: 20px;
        }
        .section-header span {
          font-size: 24px;
          font-weight: 600;
          color: #e4bf2d;
          letter-spacing: -0.03em;
          display: block;
          margin-bottom: 10px;
        }
        .yellow-line {
          width: 100%;
          height: 1px;
          background: #e4bf2d;
          margin: 5px 0 15px 0;
        }
        .faq-item {
          border: 0.5px solid #e4bf2d;
          border-radius: 10px;
          margin-bottom: 10px;
          overflow: hidden;
        }
        .faq-question {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 8px 12px;
          cursor: pointer;
          font-size: 12px;
          font-weight: 500;
          color: #fff;
        }
        .plus-icon {
          width: 20px;
          height: 20px;
          transition: transform 0.2s;
        }
        .plus-icon.rotated {
          transform: rotate(45deg);
        }
        .faq-answer {
          padding: 10px 12px;
          border-top: 0.5px solid #e4bf2d;
          font-size: 12px;
          background: #2a2a2a;
        }
        .no-results {
          color: #aaa;
          font-size: 12px;
          padding: 10px;
          text-align: center;
        }
        @media (max-width: 768px) {
          .faq-main { padding: 30px 20px; }
          .search-bar { width: 100%; }
          .faq-sections { flex-direction: column; }
        }
      `}</style>
    </div>
  );
};

export default FAQPage;