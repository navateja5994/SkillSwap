import React, { useState } from 'react';
import { Star } from 'lucide-react';

const RatingStars = ({ rating = 5, reviewCount, editable = false, onChange }) => {
  const [hoverRating, setHoverRating] = useState(0);

  const displayRating = hoverRating || rating;

  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type={editable ? 'button' : 'button'}
            disabled={!editable}
            onClick={() => editable && onChange && onChange(star)}
            onMouseEnter={() => editable && setHoverRating(star)}
            onMouseLeave={() => editable && setHoverRating(0)}
            className={`${editable ? 'cursor-pointer hover:scale-110' : 'cursor-default'} transition-transform`}
          >
            <Star
              className={`w-4 h-4 ${
                star <= displayRating
                  ? 'fill-amber-400 text-amber-400'
                  : 'fill-slate-800 text-slate-700'
              }`}
            />
          </button>
        ))}
      </div>
      {rating !== undefined && (
        <span className="text-xs font-bold text-amber-400">{Number(rating).toFixed(1)}</span>
      )}
      {reviewCount !== undefined && (
        <span className="text-xs text-slate-400">({reviewCount})</span>
      )}
    </div>
  );
};

export default RatingStars;
