// src/components/agents/AgentCard.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { Star, MapPin, Phone, Mail, Award, BadgeCheck } from 'lucide-react';

const AgentCard = ({ agent }) => {
  const {
    _id,
    user,
    company,
    specialization,
    experience,
    ratings,
    isVerified,
    featured,
    contact
  } = agent;

  const formatRating = (rating) => {
    return rating ? rating.toFixed(1) : '0.0';
  };

  const getRatingColor = (rating) => {
    if (rating >= 4.5) return 'text-green-600';
    if (rating >= 4.0) return 'text-blue-600';
    if (rating >= 3.0) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-all duration-300 group">
      <div className="relative">
        {/* Agent Header */}
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-start space-x-4">
            {/* Agent Avatar */}
            <div className="relative">
              <img
                src={user?.profile?.avatar || '/default-avatar.png'}
                alt={`${user?.profile?.firstName} ${user?.profile?.lastName}`}
                className="w-16 h-16 rounded-full object-cover border-2 border-white shadow-md"
              />
              {isVerified && (
                <div className="absolute -bottom-1 -right-1 bg-blue-500 rounded-full p-1">
                  <BadgeCheck className="h-4 w-4 text-white" />
                </div>
              )}
            </div>

            {/* Agent Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between">
                <div>
                  <Link to={`/agents/${_id}`}>
                    <h3 className="text-lg font-semibold text-gray-900 hover:text-blue-600 transition-colors group-hover:text-blue-600">
                      {user?.profile?.firstName} {user?.profile?.lastName}
                    </h3>
                  </Link>
                  
                  {company?.name && (
                    <p className="text-sm text-gray-600 mt-1">{company.name}</p>
                  )}
                </div>

                {/* Featured Badge */}
                {featured && (
                  <Award className="h-5 w-5 text-yellow-500 flex-shrink-0" />
                )}
              </div>

              {/* Rating */}
              <div className="flex items-center space-x-2 mt-2">
                <div className="flex items-center space-x-1">
                  <Star className={`h-4 w-4 ${getRatingColor(ratings.average)} fill-current`} />
                  <span className={`text-sm font-semibold ${getRatingColor(ratings.average)}`}>
                    {formatRating(ratings.average)}
                  </span>
                </div>
                <span className="text-sm text-gray-500">
                  ({ratings.count} review{ratings.count !== 1 ? 's' : ''})
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Agent Details */}
        <div className="p-6 space-y-4">
          {/* Experience */}
          {experience?.years && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Experience</span>
              <span className="font-semibold text-gray-900">
                {experience.years} year{experience.years !== 1 ? 's' : ''}
              </span>
            </div>
          )}

          {/* Specialization */}
          {specialization && specialization.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">Specializations</h4>
              <div className="flex flex-wrap gap-1">
                {specialization.slice(0, 3).map((spec, index) => (
                  <span
                    key={index}
                    className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs capitalize"
                  >
                    {spec}
                  </span>
                ))}
                {specialization.length > 3 && (
                  <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded text-xs">
                    +{specialization.length - 3} more
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Location */}
          {company?.address && (
            <div className="flex items-center text-sm text-gray-600">
              <MapPin className="h-4 w-4 mr-2 flex-shrink-0" />
              <span className="truncate">{company.address}</span>
            </div>
          )}

          {/* Contact Info */}
          <div className="flex items-center space-x-4 text-sm">
            {contact?.officePhone && (
              <div className="flex items-center text-gray-600">
                <Phone className="h-4 w-4 mr-1" />
                <span>Office</span>
              </div>
            )}
            {contact?.whatsapp && (
              <div className="flex items-center text-green-600">
                <Phone className="h-4 w-4 mr-1" />
                <span>WhatsApp</span>
              </div>
            )}
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-100">
            <div className="text-center">
              <div className="text-lg font-semibold text-gray-900">
                {agent.statistics?.activeProperties || 0}
              </div>
              <div className="text-xs text-gray-500">Active</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-semibold text-gray-900">
                {agent.statistics?.soldProperties || 0}
              </div>
              <div className="text-xs text-gray-500">Sold</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-semibold text-gray-900">
                {agent.statistics?.rentedProperties || 0}
              </div>
              <div className="text-xs text-gray-500">Rented</div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-100">
          <div className="flex space-x-3">
            <Link
              to={`/agents/${_id}`}
              className="flex-1 bg-blue-600 text-white text-center py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors font-semibold text-sm"
            >
              View Profile
            </Link>
            
            {(contact?.officePhone || contact?.whatsapp) && (
              <button
                onClick={() => {
                  // TODO: Implement contact functionality
                  const phone = contact.officePhone || contact.whatsapp;
                  window.open(`tel:${phone}`, '_self');
                }}
                className="flex items-center justify-center bg-green-600 text-white p-2 rounded-lg hover:bg-green-700 transition-colors"
                title="Call Agent"
              >
                <Phone className="h-4 w-4" />
              </button>
            )}
            
            {user?.email && (
              <button
                onClick={() => {
                  window.open(`mailto:${user.email}`, '_self');
                }}
                className="flex items-center justify-center bg-gray-600 text-white p-2 rounded-lg hover:bg-gray-700 transition-colors"
                title="Email Agent"
              >
                <Mail className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AgentCard;