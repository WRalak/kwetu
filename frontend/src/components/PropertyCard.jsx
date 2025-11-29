// src/components/properties/PropertyCard.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Bed, Bath, Square, Heart, Share2 } from 'lucide-react';

const PropertyCard = ({ property }) => {
  const {
    _id,
    title,
    description,
    price,
    type,
    location,
    features,
    media,
    isFeatured,
    status,
    createdAt
  } = property;

  const formatPrice = (priceData) => {
    const { amount, currency, period } = priceData;
    const formatter = new Intl.NumberFormat('en-US');
    return `$${formatter.format(amount)}${period !== 'one-time' ? `/${period}` : ''}`;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return 'Today';
    if (diffDays === 2) return 'Yesterday';
    if (diffDays <= 7) return `${diffDays - 1} days ago`;
    if (diffDays <= 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const handleLike = (e) => {
    e.preventDefault();
    e.stopPropagation();
    // TODO: Implement like functionality
    console.log('Liked property:', _id);
  };

  const handleShare = (e) => {
    e.preventDefault();
    e.stopPropagation();
    // TODO: Implement share functionality
    if (navigator.share) {
      navigator.share({
        title: title,
        text: description,
        url: `${window.location.origin}/properties/${_id}`,
      });
    } else {
      navigator.clipboard.writeText(`${window.location.origin}/properties/${_id}`);
      // TODO: Show toast notification
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-all duration-300 group">
      <div className="relative">
        <Link to={`/properties/${_id}`}>
          <img
            src={media?.images?.[0]?.url || '/default-property.jpg'}
            alt={title}
            className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </Link>
        
        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col space-y-2">
          {isFeatured && (
            <span className="bg-red-500 text-white px-2 py-1 rounded text-xs font-semibold">
              Featured
            </span>
          )}
          {status !== 'active' && (
            <span className="bg-gray-500 text-white px-2 py-1 rounded text-xs font-semibold capitalize">
              {status}
            </span>
          )}
        </div>

        {/* Price */}
        <div className="absolute top-3 right-3 bg-blue-600 text-white px-3 py-1 rounded-lg font-semibold">
          {formatPrice(price)}
        </div>

        {/* Action Buttons */}
        <div className="absolute bottom-3 right-3 flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <button
            onClick={handleLike}
            className="bg-white p-2 rounded-full shadow-md hover:bg-gray-50 transition-colors"
          >
            <Heart className="h-4 w-4 text-gray-600" />
          </button>
          <button
            onClick={handleShare}
            className="bg-white p-2 rounded-full shadow-md hover:bg-gray-50 transition-colors"
          >
            <Share2 className="h-4 w-4 text-gray-600" />
          </button>
        </div>
      </div>

      <div className="p-4">
        {/* Property Type */}
        <div className="flex justify-between items-start mb-2">
          <span className="text-sm text-gray-500 capitalize">{type}</span>
          <span className="text-xs text-gray-400">{formatDate(createdAt)}</span>
        </div>

        {/* Title */}
        <Link to={`/properties/${_id}`}>
          <h3 className="text-lg font-semibold text-gray-900 mb-2 hover:text-blue-600 transition-colors line-clamp-1">
            {title}
          </h3>
        </Link>

        {/* Location */}
        <div className="flex items-center text-gray-600 mb-3">
          <MapPin className="h-4 w-4 mr-1 flex-shrink-0" />
          <span className="text-sm line-clamp-1">
            {location.address}, {location.city}
          </span>
        </div>

        {/* Description */}
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
          {description}
        </p>

        {/* Features */}
        <div className="flex items-center justify-between text-gray-600 mb-4">
          <div className="flex items-center space-x-4">
            {features.bedrooms && (
              <div className="flex items-center">
                <Bed className="h-4 w-4 mr-1" />
                <span className="text-sm">{features.bedrooms}</span>
              </div>
            )}
            {features.bathrooms && (
              <div className="flex items-center">
                <Bath className="h-4 w-4 mr-1" />
                <span className="text-sm">{features.bathrooms}</span>
              </div>
            )}
            {features.area && (
              <div className="flex items-center">
                <Square className="h-4 w-4 mr-1" />
                <span className="text-sm">{features.area} m²</span>
              </div>
            )}
          </div>
        </div>

        {/* Amenities */}
        {features.amenities && features.amenities.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-4">
            {features.amenities.slice(0, 3).map((amenity, index) => (
              <span
                key={index}
                className="bg-gray-100 text-gray-600 px-2 py-1 rounded text-xs"
              >
                {amenity}
              </span>
            ))}
            {features.amenities.length > 3 && (
              <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded text-xs">
                +{features.amenities.length - 3} more
              </span>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex justify-between items-center">
          <Link
            to={`/properties/${_id}`}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-semibold"
          >
            View Details
          </Link>
          
          {price.negotiable && (
            <span className="text-xs text-green-600 font-semibold">
              Negotiable
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default PropertyCard;