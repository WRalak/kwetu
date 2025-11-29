// backend/services/mapService.js
const axios = require('axios');
const NodeGeocoder = require('node-geocoder');
const { redisConfig, CACHE_KEYS } = require('../config/redis');

class MapService {
  constructor() {
    // Initialize geocoder with multiple providers
    this.geocoder = NodeGeocoder({
      provider: 'openstreetmap',
      // Fallback providers
      // You can add more providers like Google, MapQuest, etc.
      httpAdapter: 'https',
      formatter: null
    });

    // Map provider configurations
    this.providers = {
      openstreetmap: {
        name: 'OpenStreetMap',
        geocodingUrl: 'https://nominatim.openstreetmap.org/search',
        reverseUrl: 'https://nominatim.openstreetmap.org/reverse'
      },
      google: {
        name: 'Google Maps',
        geocodingUrl: 'https://maps.googleapis.com/maps/api/geocode/json',
        apiKey: process.env.GOOGLE_MAPS_API_KEY
      }
    };

    // Cache configuration
    this.cacheEnabled = true;
    this.cacheExpiration = 24 * 60 * 60; // 24 hours
  }

  // Geocode an address to coordinates
  async geocodeAddress(address, options = {}) {
    const cacheKey = CACHE_KEYS.SYSTEM.GEOCODE + ':' + Buffer.from(address).toString('base64');
    
    // Check cache first
    if (this.cacheEnabled) {
      const cached = await redisConfig.get(cacheKey);
      if (cached) {
        return {
          success: true,
          cached: true,
          ...cached
        };
      }
    }

    try {
      let result;

      // Try primary provider first (OpenStreetMap)
      try {
        result = await this.geocodeWithOpenStreetMap(address, options);
      } catch (error) {
        console.warn('OpenStreetMap geocoding failed, trying fallback:', error.message);
        // Try fallback provider (Google Maps)
        result = await this.geocodeWithGoogleMaps(address, options);
      }

      if (!result.success) {
        throw new Error(result.error || 'Geocoding failed');
      }

      // Cache the result
      if (this.cacheEnabled && result.success) {
        await redisConfig.set(cacheKey, result, this.cacheExpiration);
      }

      return {
        success: true,
        cached: false,
        ...result
      };
    } catch (error) {
      console.error('Geocoding error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Geocode using OpenStreetMap
  async geocodeWithOpenStreetMap(address, options = {}) {
    try {
      const params = {
        q: address,
        format: 'json',
        limit: 1,
        addressdetails: 1,
        'accept-language': 'en'
      };

      const response = await axios.get(this.providers.openstreetmap.geocodingUrl, {
        params,
        timeout: 10000
      });

      if (!response.data || response.data.length === 0) {
        throw new Error('No results found for the address');
      }

      const result = response.data[0];
      
      return {
        latitude: parseFloat(result.lat),
        longitude: parseFloat(result.lon),
        formattedAddress: result.display_name,
        address: {
          street: result.address?.road || '',
          city: result.address?.city || result.address?.town || result.address?.village || '',
          state: result.address?.state || '',
          country: result.address?.country || '',
          countryCode: result.address?.country_code?.toUpperCase() || '',
          postcode: result.address?.postcode || ''
        },
        provider: 'openstreetmap'
      };
    } catch (error) {
      console.error('OpenStreetMap geocoding error:', error);
      throw error;
    }
  }

  // Geocode using Google Maps
  async geocodeWithGoogleMaps(address, options = {}) {
    if (!this.providers.google.apiKey) {
      throw new Error('Google Maps API key not configured');
    }

    try {
      const params = {
        address: address,
        key: this.providers.google.apiKey
      };

      const response = await axios.get(this.providers.google.geocodingUrl, {
        params,
        timeout: 10000
      });

      if (response.data.status !== 'OK' || !response.data.results || response.data.results.length === 0) {
        throw new Error(`Google Maps geocoding failed: ${response.data.status}`);
      }

      const result = response.data.results[0];
      const location = result.geometry.location;
      const addressComponents = this.parseGoogleAddressComponents(result.address_components);

      return {
        latitude: location.lat,
        longitude: location.lng,
        formattedAddress: result.formatted_address,
        address: addressComponents,
        provider: 'google'
      };
    } catch (error) {
      console.error('Google Maps geocoding error:', error);
      throw error;
    }
  }

  // Parse Google Maps address components
  parseGoogleAddressComponents(components) {
    const address = {};
    
    components.forEach(component => {
      const types = component.types;
      
      if (types.includes('street_number')) {
        address.streetNumber = component.long_name;
      } else if (types.includes('route')) {
        address.street = component.long_name;
      } else if (types.includes('locality')) {
        address.city = component.long_name;
      } else if (types.includes('administrative_area_level_2')) {
        address.county = component.long_name;
      } else if (types.includes('administrative_area_level_1')) {
        address.state = component.long_name;
      } else if (types.includes('country')) {
        address.country = component.long_name;
        address.countryCode = component.short_name;
      } else if (types.includes('postal_code')) {
        address.postcode = component.long_name;
      }
    });

    return address;
  }

  // Reverse geocode coordinates to address
  async reverseGeocode(latitude, longitude, options = {}) {
    const cacheKey = CACHE_KEYS.SYSTEM.REVERSE_GEOCODE + ':' + `${latitude},${longitude}`;
    
    if (this.cacheEnabled) {
      const cached = await redisConfig.get(cacheKey);
      if (cached) {
        return {
          success: true,
          cached: true,
          ...cached
        };
      }
    }

    try {
      let result;

      try {
        result = await this.reverseGeocodeWithOpenStreetMap(latitude, longitude, options);
      } catch (error) {
        console.warn('OpenStreetMap reverse geocoding failed:', error.message);
        result = await this.reverseGeocodeWithGoogleMaps(latitude, longitude, options);
      }

      if (!result.success) {
        throw new Error(result.error || 'Reverse geocoding failed');
      }

      if (this.cacheEnabled && result.success) {
        await redisConfig.set(cacheKey, result, this.cacheExpiration);
      }

      return {
        success: true,
        cached: false,
        ...result
      };
    } catch (error) {
      console.error('Reverse geocoding error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Reverse geocode with OpenStreetMap
  async reverseGeocodeWithOpenStreetMap(latitude, longitude, options = {}) {
    try {
      const params = {
        lat: latitude,
        lon: longitude,
        format: 'json',
        addressdetails: 1,
        'accept-language': 'en'
      };

      const response = await axios.get(this.providers.openstreetmap.reverseUrl, {
        params,
        timeout: 10000
      });

      if (!response.data) {
        throw new Error('No results found for the coordinates');
      }

      const result = response.data;
      
      return {
        latitude: parseFloat(result.lat),
        longitude: parseFloat(result.lon),
        formattedAddress: result.display_name,
        address: {
          street: result.address?.road || '',
          city: result.address?.city || result.address?.town || result.address?.village || '',
          state: result.address?.state || '',
          country: result.address?.country || '',
          countryCode: result.address?.country_code?.toUpperCase() || '',
          postcode: result.address?.postcode || ''
        },
        provider: 'openstreetmap'
      };
    } catch (error) {
      console.error('OpenStreetMap reverse geocoding error:', error);
      throw error;
    }
  }

  // Reverse geocode with Google Maps
  async reverseGeocodeWithGoogleMaps(latitude, longitude, options = {}) {
    if (!this.providers.google.apiKey) {
      throw new Error('Google Maps API key not configured');
    }

    try {
      const params = {
        latlng: `${latitude},${longitude}`,
        key: this.providers.google.apiKey
      };

      const response = await axios.get(this.providers.google.geocodingUrl, {
        params,
        timeout: 10000
      });

      if (response.data.status !== 'OK' || !response.data.results || response.data.results.length === 0) {
        throw new Error(`Google Maps reverse geocoding failed: ${response.data.status}`);
      }

      const result = response.data.results[0];
      const addressComponents = this.parseGoogleAddressComponents(result.address_components);

      return {
        latitude: latitude,
        longitude: longitude,
        formattedAddress: result.formatted_address,
        address: addressComponents,
        provider: 'google'
      };
    } catch (error) {
      console.error('Google Maps reverse geocoding error:', error);
      throw error;
    }
  }

  // Calculate distance between two points (Haversine formula)
  calculateDistance(lat1, lon1, lat2, lon2, unit = 'km') {
    const R = unit === 'km' ? 6371 : 3959; // Earth radius in km or miles
    const dLat = this.deg2rad(lat2 - lat1);
    const dLon = this.deg2rad(lon2 - lon1);
    
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const distance = R * c;
    
    return distance;
  }

  deg2rad(deg) {
    return deg * (Math.PI/180);
  }

  // Find properties within a radius
  async findPropertiesInRadius(centerLat, centerLon, radius, properties, unit = 'km') {
    const propertiesInRadius = [];

    for (const property of properties) {
      if (property.location && property.location.coordinates) {
        const distance = this.calculateDistance(
          centerLat,
          centerLon,
          property.location.coordinates.lat,
          property.location.coordinates.lng,
          unit
        );

        if (distance <= radius) {
          propertiesInRadius.push({
            ...property.toObject ? property.toObject() : property,
            distance: Math.round(distance * 100) / 100, // Round to 2 decimal places
            unit: unit
          });
        }
      }
    }

    // Sort by distance
    propertiesInRadius.sort((a, b) => a.distance - b.distance);

    return propertiesInRadius;
  }

  // Generate static map image URL
  generateStaticMapUrl(centerLat, centerLon, markers = [], options = {}) {
    const defaultOptions = {
      width: 600,
      height: 400,
      zoom: 13,
      maptype: 'roadmap',
      style: 'feature:all|element:labels|visibility:off'
    };

    const config = { ...defaultOptions, ...options };

    if (!this.providers.google.apiKey) {
      throw new Error('Google Maps API key required for static maps');
    }

    let url = `https://maps.googleapis.com/maps/api/staticmap?`;
    url += `center=${centerLat},${centerLon}`;
    url += `&zoom=${config.zoom}`;
    url += `&size=${config.width}x${config.height}`;
    url += `&maptype=${config.maptype}`;
    url += `&style=${config.style}`;
    url += `&key=${this.providers.google.apiKey}`;

    // Add markers
    markers.forEach((marker, index) => {
      if (marker.lat && marker.lng) {
        let markerStr = `&markers=`;
        if (marker.color) markerStr += `color:${marker.color}|`;
        if (marker.label) markerStr += `label:${marker.label}|`;
        markerStr += `${marker.lat},${marker.lng}`;
        url += markerStr;
      }
    });

    return url;
  }

  // Validate coordinates
  validateCoordinates(latitude, longitude) {
    if (typeof latitude !== 'number' || typeof longitude !== 'number') {
      return { valid: false, error: 'Coordinates must be numbers' };
    }

    if (latitude < -90 || latitude > 90) {
      return { valid: false, error: 'Latitude must be between -90 and 90' };
    }

    if (longitude < -180 || longitude > 180) {
      return { valid: false, error: 'Longitude must be between -180 and 180' };
    }

    return { valid: true };
  }

  // Get bounding box for a location
  async getBoundingBox(location, radiusKm = 10) {
    try {
      // Convert radius to degrees (approximate)
      const radiusDeg = radiusKm / 111; // 1 degree ≈ 111 km

      const geocodeResult = await this.geocodeAddress(location);
      if (!geocodeResult.success) {
        throw new Error('Could not geocode location');
      }

      const { latitude, longitude } = geocodeResult;

      return {
        success: true,
        bounds: {
          north: latitude + radiusDeg,
          south: latitude - radiusDeg,
          east: longitude + radiusDeg,
          west: longitude - radiusDeg
        },
        center: {
          lat: latitude,
          lng: longitude
        }
      };
    } catch (error) {
      console.error('Bounding box calculation error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Batch geocode multiple addresses
  async batchGeocode(addresses, options = {}) {
    const results = [];
    const batchSize = options.batchSize || 10;
    const delayMs = options.delayMs || 1000; // Delay between batches to respect rate limits

    for (let i = 0; i < addresses.length; i += batchSize) {
      const batch = addresses.slice(i, i + batchSize);
      const batchPromises = batch.map(address => this.geocodeAddress(address, options));
      
      const batchResults = await Promise.allSettled(batchPromises);
      
      batchResults.forEach((result, index) => {
        const originalIndex = i + index;
        if (result.status === 'fulfilled') {
          results[originalIndex] = result.value;
        } else {
          results[originalIndex] = {
            success: false,
            error: result.reason.message,
            address: addresses[originalIndex]
          };
        }
      });

      // Delay between batches to respect rate limits
      if (i + batchSize < addresses.length) {
        await new Promise(resolve => setTimeout(resolve, delayMs));
      }
    }

    return results;
  }

  // Get directions between two points
  async getDirections(origin, destination, options = {}) {
    if (!this.providers.google.apiKey) {
      throw new Error('Google Maps API key required for directions');
    }

    try {
      const params = {
        origin: typeof origin === 'string' ? origin : `${origin.lat},${origin.lng}`,
        destination: typeof destination === 'string' ? destination : `${destination.lat},${destination.lng}`,
        key: this.providers.google.apiKey,
        mode: options.mode || 'driving',
        units: options.units || 'metric'
      };

      const response = await axios.get('https://maps.googleapis.com/maps/api/directions/json', {
        params,
        timeout: 10000
      });

      if (response.data.status !== 'OK') {
        throw new Error(`Directions API error: ${response.data.status}`);
      }

      const route = response.data.routes[0];
      const leg = route.legs[0];

      return {
        success: true,
        distance: leg.distance,
        duration: leg.duration,
        startAddress: leg.start_address,
        endAddress: leg.end_address,
        steps: leg.steps.map(step => ({
          instruction: step.html_instructions,
          distance: step.distance,
          duration: step.duration,
          coordinates: this.decodePolyline(step.polyline.points)
        })),
        polyline: route.overview_polyline.points
      };
    } catch (error) {
      console.error('Directions error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Decode Google Maps polyline
  decodePolyline(encoded) {
    let points = [];
    let index = 0, len = encoded.length;
    let lat = 0, lng = 0;

    while (index < len) {
      let b, shift = 0, result = 0;
      do {
        b = encoded.charCodeAt(index++) - 63;
        result |= (b & 0x1f) << shift;
        shift += 5;
      } while (b >= 0x20);
      let dlat = ((result & 1) ? ~(result >> 1) : (result >> 1));
      lat += dlat;

      shift = 0;
      result = 0;
      do {
        b = encoded.charCodeAt(index++) - 63;
        result |= (b & 0x1f) << shift;
        shift += 5;
      } while (b >= 0x20);
      let dlng = ((result & 1) ? ~(result >> 1) : (result >> 1));
      lng += dlng;

      points.push([lat * 1e-5, lng * 1e-5]);
    }

    return points;
  }

  // Get timezone for coordinates
  async getTimezone(latitude, longitude) {
    if (!this.providers.google.apiKey) {
      throw new Error('Google Maps API key required for timezone');
    }

    try {
      const params = {
        location: `${latitude},${longitude}`,
        timestamp: Math.floor(Date.now() / 1000),
        key: this.providers.google.apiKey
      };

      const response = await axios.get('https://maps.googleapis.com/maps/api/timezone/json', {
        params,
        timeout: 10000
      });

      if (response.data.status !== 'OK') {
        throw new Error(`Timezone API error: ${response.data.status}`);
      }

      return {
        success: true,
        timeZoneId: response.data.timeZoneId,
        timeZoneName: response.data.timeZoneName,
        rawOffset: response.data.rawOffset,
        dstOffset: response.data.dstOffset
      };
    } catch (error) {
      console.error('Timezone error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }
}

module.exports = new MapService();