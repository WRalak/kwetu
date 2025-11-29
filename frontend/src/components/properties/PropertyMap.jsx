// src/components/properties/PropertyMap.jsx
import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { MapPin, Navigation } from 'lucide-react';
import L from 'leaflet';

// Fix for default markers in react-leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom icon for properties
const createCustomIcon = (color = 'red') => {
  return L.divIcon({
    html: `
      <div style="
        background-color: ${color};
        width: 25px;
        height: 25px;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        border: 3px solid white;
        box-shadow: 0 2px 4px rgba(0,0,0,0.3);
      ">
        <div style="
          transform: rotate(45deg);
          color: white;
          text-align: center;
          font-size: 12px;
          font-weight: bold;
          line-height: 20px;
        ">
          🏠
        </div>
      </div>
    `,
    className: 'custom-marker',
    iconSize: [25, 25],
    iconAnchor: [12, 25],
  });
};

// Map controller component
const MapController = ({ center, zoom }) => {
  const map = useMap();
  
  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);

  return null;
};

const PropertyMap = ({ 
  properties, 
  center = [9.0054, 38.7636], // Default to Addis Ababa
  zoom = 12,
  height = '400px',
  onPropertySelect,
  className = ''
}) => {
  const [mapCenter, setMapCenter] = useState(center);
  const [mapZoom, setMapZoom] = useState(zoom);
  const [selectedProperty, setSelectedProperty] = useState(null);

  // Custom icon for properties
  const propertyIcon = createCustomIcon('#2563eb');

  const handlePropertyClick = (property) => {
    setSelectedProperty(property);
    if (onPropertySelect) {
      onPropertySelect(property);
    }
  };

  const handleLocateUser = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setMapCenter([latitude, longitude]);
          setMapZoom(15);
        },
        (error) => {
          console.error('Error getting location:', error);
          alert('Unable to get your current location. Please check your browser permissions.');
        }
      );
    } else {
      alert('Geolocation is not supported by this browser.');
    }
  };

  const formatPrice = (priceData) => {
    const { amount, currency, period } = priceData;
    const formatter = new Intl.NumberFormat('en-US');
    return `$${formatter.format(amount)}${period !== 'one-time' ? `/${period}` : ''}`;
  };

  // Filter properties with valid coordinates
  const propertiesWithCoords = properties.filter(property => 
    property.location?.coordinates?.lat && property.location?.coordinates?.lng
  );

  if (propertiesWithCoords.length === 0) {
    return (
      <div className={`bg-gray-100 rounded-lg flex items-center justify-center ${className}`} style={{ height }}>
        <div className="text-center text-gray-500">
          <MapPin className="h-12 w-12 mx-auto mb-2" />
          <p>No properties with location data available</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative rounded-lg overflow-hidden ${className}`} style={{ height }}>
      {/* Locate User Button */}
      <button
        onClick={handleLocateUser}
        className="absolute top-4 right-4 z-10 bg-white p-2 rounded-lg shadow-md hover:bg-gray-50 transition-colors"
        title="Locate me"
      >
        <Navigation className="h-5 w-5 text-gray-600" />
      </button>

      <MapContainer
        center={mapCenter}
        zoom={mapZoom}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={true}
      >
        <MapController center={mapCenter} zoom={mapZoom} />
        
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {propertiesWithCoords.map((property) => (
          <Marker
            key={property._id}
            position={[
              property.location.coordinates.lat,
              property.location.coordinates.lng
            ]}
            icon={propertyIcon}
            eventHandlers={{
              click: () => handlePropertyClick(property),
            }}
          >
            <Popup>
              <div className="min-w-48">
                <img
                  src={property.media?.images?.[0]?.url || '/default-property.jpg'}
                  alt={property.title}
                  className="w-full h-24 object-cover rounded mb-2"
                />
                <h3 className="font-semibold text-sm mb-1">{property.title}</h3>
                <p className="text-xs text-gray-600 mb-1">
                  {property.location.address}, {property.location.city}
                </p>
                <p className="text-sm font-bold text-blue-600 mb-2">
                  {formatPrice(property.price)}
                </p>
                <div className="flex text-xs text-gray-500 space-x-2 mb-2">
                  {property.features.bedrooms && (
                    <span>🏠 {property.features.bedrooms} bed</span>
                  )}
                  {property.features.bathrooms && (
                    <span>🚿 {property.features.bathrooms} bath</span>
                  )}
                  {property.features.area && (
                    <span>📐 {property.features.area} m²</span>
                  )}
                </div>
                <a
                  href={`/properties/${property._id}`}
                  className="block w-full bg-blue-600 text-white text-center py-1 rounded text-xs hover:bg-blue-700 transition-colors"
                >
                  View Details
                </a>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Property List Overlay for Mobile */}
      <div className="absolute bottom-4 left-4 right-4 md:hidden">
        <div className="bg-white rounded-lg shadow-lg p-4 max-h-48 overflow-y-auto">
          <h4 className="font-semibold text-sm mb-2">Properties in View</h4>
          <div className="space-y-2">
            {propertiesWithCoords.slice(0, 3).map(property => (
              <div
                key={property._id}
                className="flex items-center space-x-2 p-2 hover:bg-gray-50 rounded cursor-pointer"
                onClick={() => handlePropertyClick(property)}
              >
                <img
                  src={property.media?.images?.[0]?.url || '/default-property.jpg'}
                  alt={property.title}
                  className="w-10 h-10 object-cover rounded"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{property.title}</p>
                  <p className="text-xs text-gray-500 truncate">
                    {formatPrice(property.price)}
                  </p>
                </div>
              </div>
            ))}
            {propertiesWithCoords.length > 3 && (
              <p className="text-xs text-gray-500 text-center">
                +{propertiesWithCoords.length - 3} more properties
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertyMap;