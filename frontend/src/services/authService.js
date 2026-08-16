import apiClient from './apiClient';

export const authService = {
  // Sign up a new user
  signup: async (name, email, password) => {
    try {
      const response = await apiClient.post('/auth/signup', {
        name,
        email,
        password,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { success: false, message: 'Signup failed' };
    }
  },

  // Login user
  login: async (email, password) => {
    try {
      const response = await apiClient.post('/auth/login', {
        email,
        password,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { success: false, message: 'Login failed' };
    }
  },

  // Google login (receives the token from Google OAuth)
  googleLogin: async (googleToken) => {
    try {
      const response = await apiClient.post('/auth/google-login', {
        token: googleToken,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { success: false, message: 'Google login failed' };
    }
  },

  // Forgot password
  forgotPassword: async (email) => {
    try {
      const response = await apiClient.post('/auth/forgot-password', {
        email,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { success: false, message: 'Failed to send reset email' };
    }
  },

  // Reset password with token
  resetPassword: async (token, password) => {
    try {
      const response = await apiClient.post(`/auth/reset-password/${token}`, {
        password,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { success: false, message: 'Failed to reset password' };
    }
  },

  // Logout
  logout: async () => {
    try {
      const response = await apiClient.post('/auth/logout');
      return response.data;
    } catch (error) {
      throw error.response?.data || { success: false, message: 'Logout failed' };
    }
  },

  // Get current user
  getMe: async () => {
    try {
      const response = await apiClient.get('/auth/me');
      return response.data;
    } catch (error) {
      throw error.response?.data || { success: false, message: 'Failed to fetch user' };
    }
  },
};

export default authService;
