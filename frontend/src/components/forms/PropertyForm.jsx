// src/components/forms/PropertyForm.jsx
import React, { useState } from 'react';
import { 
  Upload, 
  MapPin, 
  DollarSign, 
  Home, 
  Bed, 
  Bath, 
  Square,
  Plus,
  X
} from 'lucide-react';

const PropertyForm = ({ onSubmit, initialData = {}, loading = false }) => {
  const [formData, setFormData] = useState({
    title: initialData.title || '',
    description: initialData.description || '',
    type: initialData.type || 'apartment',
    category: initialData.category || 'rent',
    price: {
      amount: initialData.price?.amount || '',
      currency: initialData.price?.currency || 'USD',
      period: initialData.price?.period || 'monthly',
      negotiable: initialData.price?.negotiable || false
    },
    location: {
      address: initialData.location?.address || '',
      city: initialData.location?.city || '',
      country: initialData.location?.country || 'Ethiopia',
      coordinates: {
        lat: initialData.location?.coordinates?.lat || '',
        lng: initialData.location?.coordinates?.lng || ''
      },
      region: initialData.location?.region || 'addis_ababa'
    },
    features: {
      bedrooms: initialData.features?.bedrooms || '',
      bathrooms: initialData.features?.bathrooms || '',
      area: initialData.features?.area || '',
      parking: initialData.features?.parking || false,
      furnished: initialData.features?.furnished || false,
      amenities: initialData.features?.amenities || []
    },
    media: {
      images: initialData.media?.images || [],
      videos: initialData.media?.videos || []
    },
    contact: {
      showPhone: initialData.contact?.showPhone ?? true,
      showEmail: initialData.contact?.showEmail ?? true,
      showWhatsApp: initialData.contact?.showWhatsApp ?? true
    },
    availability: {
      availableFrom: initialData.availability?.availableFrom || '',
      immediate: initialData.availability?.immediate || false
    }
  });

  const [newAmenity, setNewAmenity] = useState('');
  const [images, setImages] = useState([]);
  const [errors, setErrors] = useState({});

  const propertyTypes = [
    { value: 'apartment', label: 'Apartment' },
    { value: 'house', label: 'House' },
    { value: 'villa', label: 'Villa' },
    { value: 'commercial', label: 'Commercial' },
    { value: 'land', label: 'Land' },
    { value: 'office', label: 'Office' },
    { value: 'shop', label: 'Shop' }
  ];

  const categories = [
    { value: 'rent', label: 'For Rent' },
    { value: 'sale', label: 'For Sale' },
    { value: 'lease', label: 'For Lease' }
  ];

  const regions = [
    { value: 'addis_ababa', label: 'Addis Ababa' },
    { value: 'dire_dawa', label: 'Dire Dawa' },
    { value: 'bahir_dar', label: 'Bahir Dar' },
    { value: 'hawassa', label: 'Hawassa' },
    { value: 'mekele', label: 'Mekele' },
    { value: 'adama', label: 'Adama' },
    { value: 'gondar', label: 'Gondar' },
    { value: 'jimma', label: 'Jimma' },
    { value: 'dessie', label: 'Dessie' },
    { value: 'harar', label: 'Harar' },
    { value: 'other', label: 'Other' }
  ];

  const commonAmenities = [
    'WiFi', 'Air Conditioning', 'Heating', 'Swimming Pool', 'Gym',
    'Security', 'Elevator', 'Balcony', 'Garden', 'Parking',
    'Furnished', 'Pet Friendly', 'Utilities Included', 'Near School',
    'Near Hospital', 'Near Market', 'Public Transport'
  ];

  const handleChange = (path, value) => {
    const keys = path.split('.');
    setFormData(prev => {
      const newData = { ...prev };
      let current = newData;
      
      for (let i = 0; i < keys.length - 1; i++) {
        current = current[keys[i]];
      }
      
      current[keys[keys.length - 1]] = value;
      return newData;
    });

    // Clear error when user starts typing
    if (errors[path]) {
      setErrors(prev => ({
        ...prev,
        [path]: ''
      }));
    }
  };

  const handleArrayChange = (path, value, operation = 'add') => {
    const keys = path.split('.');
    setFormData(prev => {
      const newData = { ...prev };
      let current = newData;
      
      for (let i = 0; i < keys.length - 1; i++) {
        current = current[keys[i]];
      }
      
      const array = current[keys[keys.length - 1]];
      if (operation === 'add') {
        current[keys[keys.length - 1]] = [...array, value];
      } else if (operation === 'remove') {
        current[keys[keys.length - 1]] = array.filter(item => item !== value);
      }
      
      return newData;
    });
  };

  const addAmenity = () => {
    if (newAmenity.trim() && !formData.features.amenities.includes(newAmenity.trim())) {
      handleArrayChange('features.amenities', newAmenity.trim(), 'add');
      setNewAmenity('');
    }
  };

  const removeAmenity = (amenity) => {
    handleArrayChange('features.amenities', amenity, 'remove');
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    // In a real app, you would upload these to a server
    const newImages = files.map(file => ({
      url: URL.createObjectURL(file),
      file: file,
      isPrimary: images.length === 0 // First image is primary by default
    }));
    setImages(prev => [...prev, ...newImages]);
  };

  const removeImage = (index) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const setPrimaryImage = (index) => {
    setImages(prev => prev.map((img, i) => ({
      ...img,
      isPrimary: i === index
    })));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    if (!formData.price.amount) newErrors['price.amount'] = 'Price is required';
    if (!formData.location.address.trim()) newErrors['location.address'] = 'Address is required';
    if (!formData.location.city.trim()) newErrors['location.city'] = 'City is required';
    if (!formData.location.coordinates.lat) newErrors['location.coordinates.lat'] = 'Latitude is required';
    if (!formData.location.coordinates.lng) newErrors['location.coordinates.lng'] = 'Longitude is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    // Prepare final data with uploaded images
    const submitData = {
      ...formData,
      media: {
        ...formData.media,
        images: images.map(img => ({
          url: img.url, // In real app, this would be the uploaded URL
          caption: img.file?.name || 'Property Image',
          isPrimary: img.isPrimary
        }))
      }
    };

    onSubmit(submitData);
  };

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900">
          {initialData._id ? 'Edit Property' : 'List New Property'}
        </h2>
        <p className="text-gray-600 mt-2">
          {initialData._id ? 'Update your property details' : 'Fill in the details of your property'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Basic Information */}
        <div className="bg-gray-50 p-6 rounded-lg">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <Home className="h-5 w-5 mr-2" />
            Basic Information
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Property Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Property Type *
              </label>
              <select
                value={formData.type}
                onChange={(e) => handleChange('type', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                {propertyTypes.map(type => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category *
              </label>
              <select
                value={formData.category}
                onChange={(e) => handleChange('category', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                {categories.map(category => (
                  <option key={category.value} value={category.value}>
                    {category.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Title */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Property Title *
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => handleChange('title', e.target.value)}
                className={`w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.title ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="e.g., Beautiful 3-bedroom apartment in Bole"
                required
              />
              {errors.title && (
                <p className="mt-1 text-sm text-red-600">{errors.title}</p>
              )}
            </div>

            {/* Description */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description *
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                rows={4}
                className={`w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.description ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Describe your property in detail..."
                required
              />
              {errors.description && (
                <p className="mt-1 text-sm text-red-600">{errors.description}</p>
              )}
            </div>
          </div>
        </div>

        {/* Price Information */}
        <div className="bg-gray-50 p-6 rounded-lg">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <DollarSign className="h-5 w-5 mr-2" />
            Price Information
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Amount */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Price Amount *
              </label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="number"
                  value={formData.price.amount}
                  onChange={(e) => handleChange('price.amount', e.target.value)}
                  className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors['price.amount'] ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="0.00"
                  required
                />
              </div>
              {errors['price.amount'] && (
                <p className="mt-1 text-sm text-red-600">{errors['price.amount']}</p>
              )}
            </div>

            {/* Currency */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Currency
              </label>
              <select
                value={formData.price.currency}
                onChange={(e) => handleChange('price.currency', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="USD">USD</option>
                <option value="ETB">ETB</option>
                <option value="KES">KES</option>
              </select>
            </div>

            {/* Period */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Payment Period
              </label>
              <select
                value={formData.price.period}
                onChange={(e) => handleChange('price.period', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
                <option value="daily">Daily</option>
                <option value="one-time">One Time</option>
              </select>
            </div>

            {/* Negotiable */}
            <div className="md:col-span-3">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.price.negotiable}
                  onChange={(e) => handleChange('price.negotiable', e.target.checked)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <span className="ml-2 text-sm text-gray-700">Price is negotiable</span>
              </label>
            </div>
          </div>
        </div>

        {/* Location Information */}
        <div className="bg-gray-50 p-6 rounded-lg">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <MapPin className="h-5 w-5 mr-2" />
            Location Information
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Address */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Full Address *
              </label>
              <input
                type="text"
                value={formData.location.address}
                onChange={(e) => handleChange('location.address', e.target.value)}
                className={`w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors['location.address'] ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Street address, area, landmark"
                required
              />
              {errors['location.address'] && (
                <p className="mt-1 text-sm text-red-600">{errors['location.address']}</p>
              )}
            </div>

            {/* City */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                City *
              </label>
              <input
                type="text"
                value={formData.location.city}
                onChange={(e) => handleChange('location.city', e.target.value)}
                className={`w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors['location.city'] ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="City"
                required
              />
              {errors['location.city'] && (
                <p className="mt-1 text-sm text-red-600">{errors['location.city']}</p>
              )}
            </div>

            {/* Region */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Region *
              </label>
              <select
                value={formData.location.region}
                onChange={(e) => handleChange('location.region', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                {regions.map(region => (
                  <option key={region.value} value={region.value}>
                    {region.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Coordinates */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Latitude *
              </label>
              <input
                type="number"
                step="any"
                value={formData.location.coordinates.lat}
                onChange={(e) => handleChange('location.coordinates.lat', e.target.value)}
                className={`w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors['location.coordinates.lat'] ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="9.0054"
                required
              />
              {errors['location.coordinates.lat'] && (
                <p className="mt-1 text-sm text-red-600">{errors['location.coordinates.lat']}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Longitude *
              </label>
              <input
                type="number"
                step="any"
                value={formData.location.coordinates.lng}
                onChange={(e) => handleChange('location.coordinates.lng', e.target.value)}
                className={`w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors['location.coordinates.lng'] ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="38.7636"
                required
              />
              {errors['location.coordinates.lng'] && (
                <p className="mt-1 text-sm text-red-600">{errors['location.coordinates.lng']}</p>
              )}
            </div>
          </div>
        </div>

        {/* Features & Amenities */}
        <div className="bg-gray-50 p-6 rounded-lg">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Features & Amenities</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            {/* Bedrooms */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                <Bed className="h-4 w-4 mr-2" />
                Bedrooms
              </label>
              <input
                type="number"
                value={formData.features.bedrooms}
                onChange={(e) => handleChange('features.bedrooms', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="0"
                min="0"
              />
            </div>

            {/* Bathrooms */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                <Bath className="h-4 w-4 mr-2" />
                Bathrooms
              </label>
              <input
                type="number"
                value={formData.features.bathrooms}
                onChange={(e) => handleChange('features.bathrooms', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="0"
                min="0"
              />
            </div>

            {/* Area */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                <Square className="h-4 w-4 mr-2" />
                Area (m²)
              </label>
              <input
                type="number"
                value={formData.features.area}
                onChange={(e) => handleChange('features.area', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="0"
                min="0"
              />
            </div>
          </div>

          {/* Checkboxes */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={formData.features.parking}
                onChange={(e) => handleChange('features.parking', e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <span className="ml-2 text-sm text-gray-700">Parking Available</span>
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={formData.features.furnished}
                onChange={(e) => handleChange('features.furnished', e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <span className="ml-2 text-sm text-gray-700">Furnished</span>
            </label>
          </div>

          {/* Amenities */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Amenities
            </label>
            
            {/* Common Amenities */}
            <div className="flex flex-wrap gap-2 mb-4">
              {commonAmenities.map(amenity => (
                <button
                  key={amenity}
                  type="button"
                  onClick={() => {
                    if (formData.features.amenities.includes(amenity)) {
                      removeAmenity(amenity);
                    } else {
                      handleArrayChange('features.amenities', amenity, 'add');
                    }
                  }}
                  className={`px-3 py-1 rounded-full text-sm border transition-colors ${
                    formData.features.amenities.includes(amenity)
                      ? 'bg-blue-100 text-blue-800 border-blue-300'
                      : 'bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200'
                  }`}
                >
                  {amenity}
                </button>
              ))}
            </div>

            {/* Custom Amenities */}
            <div className="flex gap-2">
              <input
                type="text"
                value={newAmenity}
                onChange={(e) => setNewAmenity(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addAmenity())}
                className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Add custom amenity"
              />
              <button
                type="button"
                onClick={addAmenity}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center"
              >
                <Plus className="h-4 w-4 mr-1" />
                Add
              </button>
            </div>
          </div>

          {/* Selected Amenities */}
          {formData.features.amenities.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Selected Amenities
              </label>
              <div className="flex flex-wrap gap-2">
                {formData.features.amenities.map(amenity => (
                  <div
                    key={amenity}
                    className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm flex items-center"
                  >
                    {amenity}
                    <button
                      type="button"
                      onClick={() => removeAmenity(amenity)}
                      className="ml-2 text-blue-600 hover:text-blue-800"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Media Upload */}
        <div className="bg-gray-50 p-6 rounded-lg">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <Upload className="h-5 w-5 mr-2" />
            Property Images
          </h3>

          {/* Image Upload Area */}
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center mb-6">
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
              id="image-upload"
            />
            <label
              htmlFor="image-upload"
              className="cursor-pointer block"
            >
              <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 mb-2">
                Click to upload images or drag and drop
              </p>
              <p className="text-sm text-gray-500">
                PNG, JPG, JPEG up to 10MB each
              </p>
            </label>
          </div>

          {/* Image Preview */}
          {images.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Uploaded Images ({images.length})
              </label>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {images.map((image, index) => (
                  <div
                    key={index}
                    className={`relative border-2 rounded-lg overflow-hidden ${
                      image.isPrimary ? 'border-blue-500' : 'border-gray-200'
                    }`}
                  >
                    <img
                      src={image.url}
                      alt={`Property ${index + 1}`}
                      className="w-full h-24 object-cover"
                    />
                    <div className="absolute top-1 right-1 flex gap-1">
                      <button
                        type="button"
                        onClick={() => setPrimaryImage(index)}
                        className={`p-1 rounded text-xs ${
                          image.isPrimary
                            ? 'bg-blue-500 text-white'
                            : 'bg-white text-gray-700 hover:bg-gray-100'
                        }`}
                      >
                        Primary
                      </button>
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="p-1 bg-red-500 text-white rounded hover:bg-red-600"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                    {image.isPrimary && (
                      <div className="absolute bottom-1 left-1">
                        <span className="bg-blue-500 text-white px-2 py-1 rounded text-xs">
                          Primary
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Contact Preferences */}
        <div className="bg-gray-50 p-6 rounded-lg">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Contact Preferences
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={formData.contact.showPhone}
                onChange={(e) => handleChange('contact.showPhone', e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <span className="ml-2 text-sm text-gray-700">Show Phone Number</span>
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={formData.contact.showEmail}
                onChange={(e) => handleChange('contact.showEmail', e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <span className="ml-2 text-sm text-gray-700">Show Email</span>
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={formData.contact.showWhatsApp}
                onChange={(e) => handleChange('contact.showWhatsApp', e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <span className="ml-2 text-sm text-gray-700">Show WhatsApp</span>
            </label>
          </div>
        </div>

        {/* Availability */}
        <div className="bg-gray-50 p-6 rounded-lg">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Availability
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Available From
              </label>
              <input
                type="date"
                value={formData.availability.availableFrom}
                onChange={(e) => handleChange('availability.availableFrom', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                disabled={formData.availability.immediate}
              />
            </div>
            <div className="flex items-end">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.availability.immediate}
                  onChange={(e) => handleChange('availability.immediate', e.target.checked)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <span className="ml-2 text-sm text-gray-700">Immediately Available</span>
              </label>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
          <button
            type="button"
            className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                {initialData._id ? 'Updating...' : 'Creating...'}
              </>
            ) : (
              initialData._id ? 'Update Property' : 'Create Property'
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PropertyForm;