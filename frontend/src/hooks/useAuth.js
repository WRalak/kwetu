import { useDispatch, useSelector } from 'react-redux';
import { useCallback } from 'react';
import { loginStart, loginSuccess, loginFailure, logout } from '../store/slices/authSlice';
import { authService } from '../services/auth';

export const useAuth = () => {
  const dispatch = useDispatch();
  const { user, token, isAuthenticated, loading, error } = useSelector((state) => state.auth);

  const login = useCallback(async (credentials) => {
    dispatch(loginStart());
    try {
      const response = await authService.login(credentials);
      dispatch(loginSuccess(response.data));
      return response;
    } catch (error) {
      dispatch(loginFailure(error.response?.data?.message || 'Login failed'));
      throw error;
    }
  }, [dispatch]);

  const signup = useCallback(async (userData) => {
    dispatch(loginStart());
    try {
      const response = await authService.register(userData);
      dispatch(loginSuccess(response.data));
      return response;
    } catch (error) {
      dispatch(loginFailure(error.response?.data?.message || 'Registration failed'));
      throw error;
    }
  }, [dispatch]);

  const logoutUser = useCallback(() => {
    dispatch(logout());
  }, [dispatch]);

  return {
    user,
    token,
    isAuthenticated,
    loading,
    error,
    login,
    signup,
    logout: logoutUser,
  };
};