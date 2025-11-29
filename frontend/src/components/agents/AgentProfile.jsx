// src/components/agents/AgentProfile.jsx
import React, { useState } from 'react';
import { 
  Star, 
  MapPin, 
  Phone, 
  Mail, 
  Award, 
  BadgeCheck, 
  Calendar,
  Globe,
  Facebook,
  Twitter,
  Linkedin,
  Instagram,
  MessageCircle
} from 'lucide-react';
import PropertyGrid from '../properties/PropertyGrid';

const AgentProfile = ({ agent }) => {
  const [activeTab, setActiveTab] = useState('properties');

  if (!agent) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-400 text-6xl mb-4">👤</div>
        <h3 className="text-xl font-semibold text-gray-600">Agent not found</h3>
      </div>
    );
  }

  const {
    user,
    company,
    specialization,
    experience,
    ratings,
    isVerified,
    featured,
    contact,
    socialMedia,
    bio,
    achievements,
    languages,
    portfolio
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

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, index) => (
      <Star
        key={index}
        className={`h-4 w-4 ${
          index < Math.floor(rating) 
            ? 'text-yellow-400 fill-current' 
            : 'text-gray-300'
        }`}
      />
    ));
  };

  const tabs = [
    { id: 'properties', name: 'Properties', count: agent.properties?.length || 0 },
    { id: 'reviews', name: 'Reviews', count: ratings.count },
    { id: 'about', name: 'About' },
    { id: 'contact', name: 'Contact' },
  ];

  return (
    <div className="max-w-7xl mx-auto">
      {/* Agent Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="relative">
          {/* Cover Photo */}
          <div className="h-48 bg-gradient-to-r from-blue-500 to-purple-600"></div>
          
          {/* Agent Info */}
          <div className="relative px-6 pb-6 -mt-16">
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between">
              <div className="flex items-end space-x-6">
                {/* Agent Avatar */}
                <div className="relative">
                  <img
                    src={user?.profile?.avatar || '/default-avatar.png'}
                    alt={`${user?.profile?.firstName} ${user?.profile?.lastName}`}
                    className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-lg"
                  />
                  {isVerified && (
                    <div className="absolute -bottom-2 -right-2 bg-blue-500 rounded-full p-2">
                      <BadgeCheck className="h-5 w-5 text-white" />
                    </div>
                  )}
                </div>

                {/* Basic Info */}
                <div className="pb-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <h1 className="text-2xl font-bold text-gray-900">
                      {user?.profile?.firstName} {user?.profile?.lastName}
                    </h1>
                    {featured && (
                      <Award className="h-6 w-6 text-yellow-500" />
                    )}
                  </div>
                  
                  {company?.name && (
                    <p className="text-lg text-gray-600 mb-2">{company.name}</p>
                  )}

                  {/* Rating */}
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-1">
                      {renderStars(ratings.average)}
                      <span className={`ml-2 text-lg font-semibold ${getRatingColor(ratings.average)}`}>
                        {formatRating(ratings.average)}
                      </span>
                    </div>
                    <span className="text-gray-500">
                      ({ratings.count} review{ratings.count !== 1 ? 's' : ''})
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-3 mt-4 lg:mt-0">
                <button className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors font-semibold flex items-center">
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Contact
                </button>
                <button className="border border-gray-300 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-50 transition-colors font-semibold">
                  Follow
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 text-center">
          <div className="text-2xl font-bold text-gray-900">{agent.statistics?.totalProperties || 0}</div>
          <div className="text-sm text-gray-500">Total Properties</div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 text-center">
          <div className="text-2xl font-bold text-gray-900">{agent.statistics?.soldProperties || 0}</div>
          <div className="text-sm text-gray-500">Properties Sold</div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 text-center">
          <div className="text-2xl font-bold text-gray-900">{experience?.years || 0}+</div>
          <div className="text-sm text-gray-500">Years Experience</div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 text-center">
          <div className="text-2xl font-bold text-gray-900">{ratings.count}</div>
          <div className="text-sm text-gray-500">Client Reviews</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-8">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.name}
                {tab.count !== undefined && (
                  <span className="ml-2 bg-gray-100 text-gray-900 py-0.5 px-2 rounded-full text-xs">
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="mt-6">
          {activeTab === 'properties' && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Available Properties</h3>
              <PropertyGrid 
                properties={agent.properties || []} 
                emptyMessage="No properties listed yet"
                emptyDescription="This agent hasn't listed any properties at the moment."
              />
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-900">Client Reviews</h3>
              {ratings.reviews && ratings.reviews.length > 0 ? (
                <div className="space-y-4">
                  {ratings.reviews.map((review, index) => (
                    <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <div className="flex items-center space-x-2 mb-2">
                            <div className="flex items-center space-x-1">
                              {renderStars(review.rating)}
                            </div>
                            <span className="font-semibold text-gray-900">
                              {review.user?.profile?.firstName} {review.user?.profile?.lastName}
                            </span>
                          </div>
                          <p className="text-gray-600">{review.comment}</p>
                        </div>
                        <span className="text-sm text-gray-500">
                          {new Date(review.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="text-gray-400 text-6xl mb-4">💬</div>
                  <h4 className="text-lg font-semibold text-gray-600 mb-2">No reviews yet</h4>
                  <p className="text-gray-500">Be the first to review this agent</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'about' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Main Info */}
              <div className="lg:col-span-2 space-y-6">
                {/* Bio */}
                {bio && (
                  <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <h4 className="text-lg font-semibold text-gray-900 mb-4">About Me</h4>
                    <p className="text-gray-600 leading-relaxed">{bio}</p>
                  </div>
                )}

                {/* Experience */}
                {experience && (
                  <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <h4 className="text-lg font-semibold text-gray-900 mb-4">Experience</h4>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">Years in Real Estate</span>
                        <span className="font-semibold text-gray-900">
                          {experience.years} year{experience.years !== 1 ? 's' : ''}
                        </span>
                      </div>
                      {experience.description && (
                        <p className="text-gray-600">{experience.description}</p>
                      )}
                      {experience.certifications && experience.certifications.length > 0 && (
                        <div>
                          <h5 className="font-medium text-gray-900 mb-2">Certifications</h5>
                          <div className="flex flex-wrap gap-2">
                            {experience.certifications.map((cert, index) => (
                              <span
                                key={index}
                                className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm"
                              >
                                {cert}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Specializations */}
                {specialization && specialization.length > 0 && (
                  <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <h4 className="text-lg font-semibold text-gray-900 mb-4">Specializations</h4>
                    <div className="flex flex-wrap gap-2">
                      {specialization.map((spec, index) => (
                        <span
                          key={index}
                          className="bg-green-100 text-green-800 px-3 py-2 rounded-lg text-sm capitalize"
                        >
                          {spec}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                {/* Contact Info */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Contact Info</h4>
                  <div className="space-y-3">
                    {contact?.officePhone && (
                      <div className="flex items-center text-gray-600">
                        <Phone className="h-5 w-5 mr-3" />
                        <span>{contact.officePhone}</span>
                      </div>
                    )}
                    {contact?.mobilePhone && (
                      <div className="flex items-center text-gray-600">
                        <Phone className="h-5 w-5 mr-3" />
                        <span>{contact.mobilePhone}</span>
                      </div>
                    )}
                    {contact?.whatsapp && (
                      <div className="flex items-center text-green-600">
                        <MessageCircle className="h-5 w-5 mr-3" />
                        <span>{contact.whatsapp}</span>
                      </div>
                    )}
                    {user?.email && (
                      <div className="flex items-center text-gray-600">
                        <Mail className="h-5 w-5 mr-3" />
                        <span className="break-all">{user.email}</span>
                      </div>
                    )}
                    {company?.website && (
                      <div className="flex items-center text-blue-600">
                        <Globe className="h-5 w-5 mr-3" />
                        <a href={company.website} target="_blank" rel="noopener noreferrer" className="hover:underline">
                          Visit Website
                        </a>
                      </div>
                    )}
                  </div>
                </div>

                {/* Languages */}
                {languages && languages.length > 0 && (
                  <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <h4 className="text-lg font-semibold text-gray-900 mb-4">Languages</h4>
                    <div className="flex flex-wrap gap-2">
                      {languages.map((language, index) => (
                        <span
                          key={index}
                          className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm"
                        >
                          {language}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Social Media */}
                {socialMedia && (
                  <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <h4 className="text-lg font-semibold text-gray-900 mb-4">Connect</h4>
                    <div className="flex space-x-3">
                      {socialMedia.facebook && (
                        <a
                          href={socialMedia.facebook}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-700"
                        >
                          <Facebook className="h-6 w-6" />
                        </a>
                      )}
                      {socialMedia.twitter && (
                        <a
                          href={socialMedia.twitter}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-400 hover:text-blue-500"
                        >
                          <Twitter className="h-6 w-6" />
                        </a>
                      )}
                      {socialMedia.linkedin && (
                        <a
                          href={socialMedia.linkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-700 hover:text-blue-800"
                        >
                          <Linkedin className="h-6 w-6" />
                        </a>
                      )}
                      {socialMedia.instagram && (
                        <a
                          href={socialMedia.instagram}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-pink-600 hover:text-pink-700"
                        >
                          <Instagram className="h-6 w-6" />
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'contact' && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact Agent</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Get in Touch</h4>
                  <div className="space-y-3">
                    {contact?.officePhone && (
                      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <span className="text-gray-600">Office Phone</span>
                        <a
                          href={`tel:${contact.officePhone}`}
                          className="text-blue-600 hover:text-blue-700 font-semibold"
                        >
                          {contact.officePhone}
                        </a>
                      </div>
                    )}
                    {contact?.mobilePhone && (
                      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <span className="text-gray-600">Mobile</span>
                        <a
                          href={`tel:${contact.mobilePhone}`}
                          className="text-blue-600 hover:text-blue-700 font-semibold"
                        >
                          {contact.mobilePhone}
                        </a>
                      </div>
                    )}
                    {contact?.whatsapp && (
                      <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                        <span className="text-gray-600">WhatsApp</span>
                        <a
                          href={`https://wa.me/${contact.whatsapp}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-green-600 hover:text-green-700 font-semibold"
                        >
                          {contact.whatsapp}
                        </a>
                      </div>
                    )}
                    {user?.email && (
                      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <span className="text-gray-600">Email</span>
                        <a
                          href={`mailto:${user.email}`}
                          className="text-blue-600 hover:text-blue-700 font-semibold"
                        >
                          {user.email}
                        </a>
                      </div>
                    )}
                  </div>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Send a Message</h4>
                  <form className="space-y-3">
                    <input
                      type="text"
                      placeholder="Your Name"
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <input
                      type="email"
                      placeholder="Your Email"
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <input
                      type="tel"
                      placeholder="Your Phone"
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <textarea
                      placeholder="Your Message"
                      rows="4"
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    ></textarea>
                    <button
                      type="submit"
                      className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors font-semibold"
                    >
                      Send Message
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AgentProfile;