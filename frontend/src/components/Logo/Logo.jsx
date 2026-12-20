import { Link } from 'react-router-dom';
import './Logo.css';

const Logo = ({ variant = 'dark', to = '/home' }) => (
  <Link to={to} className={`ep-logo ep-logo--${variant}`} aria-label="E-Pharmacy Home">
    <span className="ep-logo__mark" aria-hidden="true">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <path
          d="M12 3C7.03 3 3 7.03 3 12C3 16.97 7.03 21 12 21C16.97 21 21 16.97 21 12C21 7.03 16.97 3 12 3Z"
          fill="currentColor"
          fillOpacity="0.16"
        />
        <path
          d="M12 7V17M7 12H17"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      </svg>
    </span>
    <span className="ep-logo__text">E-Pharmacy</span>
  </Link>
);

export default Logo;
