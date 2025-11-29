import { useDispatch, useSelector } from 'react-redux';
import { useCallback } from 'react';
import { setLoading, setAgents, setAgent, setError } from '../store/slices/agentSlice';
import { agentService } from '../services/agents';

export const useAgents = () => {
  const dispatch = useDispatch();
  const { agents, agent, loading, error } = useSelector((state) => state.agents);

  const fetchAgents = useCallback(async () => {
    dispatch(setLoading(true));
    try {
      const response = await agentService.getAgents();
      dispatch(setAgents(response.data));
      return response;
    } catch (error) {
      dispatch(setError(error.response?.data?.message || 'Failed to fetch agents'));
      throw error;
    } finally {
      dispatch(setLoading(false));
    }
  }, [dispatch]);

  const fetchAgent = useCallback(async (id) => {
    dispatch(setLoading(true));
    try {
      const response = await agentService.getAgent(id);
      dispatch(setAgent(response.data));
      return response;
    } catch (error) {
      dispatch(setError(error.response?.data?.message || 'Failed to fetch agent'));
      throw error;
    } finally {
      dispatch(setLoading(false));
    }
  }, [dispatch]);

  return {
    agents,
    agent,
    loading,
    error,
    fetchAgents,
    fetchAgent,
  };
};