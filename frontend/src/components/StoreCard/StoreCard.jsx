import { Link } from 'react-router-dom';
import { MapPin, Phone } from 'lucide-react';
import StarRating from '../StarRating/StarRating';
import './StoreCard.css';

const StoreCard = ({ store, showVisitButton = true }) => {
  const isOpen = Boolean(store.isOpen);

  return (
    <article className="store-card">
      <div className="store-card__header">
        <h3 className="store-card__name">{store.name}</h3>
        <div className="store-card__meta">
          <StarRating rating={store.rating} compact />
          <span
            className={`status-badge ${
              isOpen ? 'status-badge--open' : 'status-badge--close'
            }`}
          >
            {isOpen ? 'OPEN' : 'CLOSE'}
          </span>
        </div>
      </div>

      <div className="store-card__details">
        <p className="store-card__line">
          <MapPin size={16} className="store-card__icon" aria-hidden="true" />
          <span>
            {store.address}
            {store.city ? `, ${store.city}` : ''}
          </span>
        </p>
        <p className="store-card__line">
          <Phone size={16} className="store-card__icon" aria-hidden="true" />
          <a href={`tel:${store.phone}`} className="store-card__phone">
            {store.phone}
          </a>
        </p>
      </div>

      {showVisitButton && (
        <div className="store-card__footer">
          <Link to="/medicine" className="btn btn-primary store-card__btn">
            Visit Store
          </Link>
        </div>
      )}
    </article>
  );
};

export default StoreCard;
