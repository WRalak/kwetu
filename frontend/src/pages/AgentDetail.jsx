import React, { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAgents } from '../hooks/useAgents';
import { useProperties } from '../hooks/useProperties';
import PropertyList from '../components/property/PropertyList';
import LoadingSpinner from '../components/common/LoadingSpinner';

const AgentDetail = () => {
  const { id } = useParams();
  const { agent, loading: agentLoading, fetchAgent } = useAgents();
  const { properties, loading: propertiesLoading, fetchProperties } = useProperties();

  useEffect(() => {
    if (id) {
      fetchAgent(id);
      fetchProperties({ agent: id });
    }
  }, [id]);

  if (agentLoading) return <LoadingSpinner />;

  if (!agent) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Agent Not Found</h2>
          <p className="text-gray-600">The agent you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        {/* Agent Profile Header */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden mb-8">
          <div className="p-8">
            <div className="flex flex-col md:flex-row items-center md:items-start">
              <div className="w-32 h-32 bg-gray-300 rounded-full flex items-center justify-center mb-4 md:mb-0 md:mr-6">
                {agent.avatar ? (
                  <img
                    src={agent.avatar}
                    alt={agent.name}
                    className="w-32 h-32 rounded-full object-cover"
                  />
                ) : (
                  <span className="text-gray-600 text-3xl font-semibold">
                    {agent.name?.charAt(0)}
                  </span>
                )}
              </div>
              
              <div className="flex-1 text-center md:text-left">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">{agent.name}</h1>
                <p className="text-xl text-gray-600 mb-4">{agent.company}</p>
                <p className="text-gray-700 mb-6 max-w-2xl">{agent.bio}</p>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">{agent.propertiesCount || 0}</div>
                    <div className="text-gray-600">Properties</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">{agent.experience || 0}</div>
                    <div className="text-gray-600">Years Experience</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">{agent.rating || '4.8'}</div>
                    <div className="text-gray-600">Rating</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">{agent.reviews || 42}</div>
                    <div className="text-gray-600">Reviews</div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4">
                  <button className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors">
                    Contact Agent
                  </button>
                  <button className="border border-gray-300 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-50 transition-colors">
                    Schedule Meeting
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Agent's Properties */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Listed Properties</h2>
          {propertiesLoading ? (
            <LoadingSpinner />
          ) : (
            <PropertyList properties={properties} />
          )}
          
          {properties.length === 0 && (
            <div className="text-center py-12 bg-white rounded-lg">
              <p className="text-gray-600 text-lg">No properties listed by this agent yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AgentDetail;