import { createSlice } from '@reduxjs/toolkit';

const agentSlice = createSlice({
  name: 'agents',
  initialState: {
    agents: [],
    agent: null,
    loading: false,
    error: null,
  },
  reducers: {
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setAgents: (state, action) => {
      state.agents = action.payload;
    },
    setAgent: (state, action) => {
      state.agent = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const { setLoading, setAgents, setAgent, setError, clearError } = agentSlice.actions;
export default agentSlice.reducer;