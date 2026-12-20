import { Star } from 'lucide-react';
import './StarRating.css';

const StarRating = ({ rating = 0, showValue = true, compact = false }) => {
  const safeRating = Math.min(5, Math.max(0, Number(rating) || 0));
  const rounded = Math.round(safeRating);

  return (
    <div className="star-rating" aria-label={`Rating ${safeRating.toFixed(1)} out of 5`}>
      <div className="star-rating__stars" aria-hidden="true">
        {compact ? (
          <Star size={16} fill="#FFC531" color="#FFC531" />
        ) : (
          Array.from({ length: 5 }, (_, idx) => (
            <Star
              key={idx}
              size={15}
              fill={idx < rounded ? '#FFC531' : '#E5E7EB'}
              color={idx < rounded ? '#FFC531' : '#E5E7EB'}
            />
          ))
        )}
      </div>
      {showValue && (
        <span className="star-rating__value">{safeRating.toFixed(1)}</span>
      )}
    </div>
  );
};

export default StarRating;
