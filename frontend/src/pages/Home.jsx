// frontend/src/pages/Home.jsx
import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { 
  MapPin, 
  Search, 
  Home as HomeIcon, 
  Shield,
  Star,
  Users 
} from 'lucide-react';

import PropertySearch from '../components/properties/PropertySearch';
import PropertyGrid from '../components/properties/PropertyGrid';
import { getFeaturedProperties } from '../store/slices/propertySlice';

const Home = () => {
  const dispatch = useDispatch();
  const { featuredProperties, loading } = useSelector(state => state.properties);

  useEffect(() => {
    dispatch(getFeaturedProperties());
  }, [dispatch]);

  const features = [
    {
      icon: <Search className="h-8 w-8" />,
      title: 'Smart Search',
      description: 'AI-powered property search with intelligent filters and recommendations'
    },
    {
      icon: <Shield className="h-8 w-8" />,
      title: 'Verified Listings',
      description: 'All properties and agents are thoroughly verified for your safety'
    },
    {
      icon: <MapPin className="h-8 w-8" />,
      title: 'Location Intelligence',
      description: 'Interactive maps and neighborhood insights for informed decisions'
    },
    {
      icon: <Users className="h-8 w-8" />,
      title: 'Expert Agents',
      description: 'Connect with trusted real estate professionals across East Africa'
    }
  ];

  const cities = [
    { name: 'Addis Ababa', count: '1,200+', image: '/images/addis-ababa.jpg' },
    { name: 'Nairobi', count: '2,500+', image: '/images/nairobi.jpg' },
    { name: 'Dar es Salaam', count: '1,800+', image: '/images/dar-es-salaam.jpg' },
    { name: 'Kampala', count: '900+', image: '/images/kampala.jpg' },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-blue-600 text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            Find Your Perfect 
            <span className="text-yellow-300"> Home</span>
          </h1>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            Discover thousands of verified properties across East Africa. 
            Smart search, trusted agents, and seamless transactions.
          </p>
          
          {/* Search Bar */}
          <div className="max-w-4xl mx-auto">
            <PropertySearch />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Why Choose Our Platform
            </h2>
            <p className="text-gray-600 text-lg">
              Modern real estate experience powered by AI and verified professionals
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div 
                key={index}
                className="text-center p-6 rounded-lg hover:shadow-lg transition-shadow"
              >
                <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">
                Featured Properties
              </h2>
              <p className="text-gray-600">
                Handpicked selections of the finest properties
              </p>
            </div>
            <Link 
              to="/properties"
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
            >
              View All Properties
            </Link>
          </div>

          {loading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <PropertyGrid properties={featuredProperties} />
          )}
        </div>
      </section>

      {/* Cities Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Popular Cities
            </h2>
            <p className="text-gray-600 text-lg">
              Explore properties in major East African cities
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {cities.map((city, index) => (
              <div 
                key={index}
                className="relative rounded-lg overflow-hidden group cursor-pointer"
              >
                <div className="h-48 bg-gray-300 relative">
                  {/* In real app, use actual city images */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>
                  <div className="absolute bottom-4 left-4 text-white">
                    <h3 className="text-xl font-semibold">{city.name}</h3>
                    <p className="text-sm">{city.count} properties</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-blue-600 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">
            Ready to Find Your Dream Property?
          </h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            Join thousands of satisfied users who found their perfect home through our platform.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              to="/register"
              className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
            >
              Get Started
            </Link>
            <Link 
              to="/properties"
              className="border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors"
            >
              Browse Properties
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;