import { Link, useLocation } from 'react-router-dom';

export default function Navigation() {
  const location = useLocation();

  return (
    <nav className="navigation">
      <ul className="navigation-list">
        <li className="navigation-item">
          <Link 
            to="/" 
            className={`navigation-link ${location.pathname === '/' ? 'navigation-link--active' : ''}`}
          >
            Главная
          </Link>
        </li>
        <li className="navigation-item">
          <Link 
            to="/market" 
            className={`navigation-link ${location.pathname === '/market' ? 'navigation-link--active' : ''}`}
          >
            Рынок
          </Link>
        </li>
        <li className="navigation-item">
          <Link 
            to="/exchange" 
            className={`navigation-link ${location.pathname === '/exchange' ? 'navigation-link--active' : ''}`}
          >
            Обмен
          </Link>
        </li>
      </ul>
    </nav>
  );
}