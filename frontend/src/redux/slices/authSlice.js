import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance, {
  TOKEN_STORAGE_KEY,
  setAuthToken,
  getErrorMessage,
} from '../../api/axiosInstance';

const initialToken = localStorage.getItem(TOKEN_STORAGE_KEY);

export const registerUser = createAsyncThunk(
  'auth/register',
  async (credentials, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.post('/user/register', credentials);
      setAuthToken(data.token);
      return data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Registration failed.'));
    }
  }
);

export const loginUser = createAsyncThunk(
  'auth/login',
  async (credentials, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.post('/user/login', credentials);
      setAuthToken(data.token);
      return data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Login failed.'));
    }
  }
);

export const logoutUser = createAsyncThunk(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    try {
      await axiosInstance.get('/user/logout');
    } catch (error) {
      if (error?.response?.status !== 401) {
        return rejectWithValue(getErrorMessage(error, 'Logout failed.'));
      }
    } finally {
      setAuthToken(null);
    }
    return true;
  }
);

export const fetchCurrentUser = createAsyncThunk(
  'auth/fetchCurrentUser',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.get('/user/user-info');
      return data;
    } catch (error) {
      setAuthToken(null);
      return rejectWithValue(getErrorMessage(error, 'Session expired.'));
    }
  }
);

const initialState = {
  user: null,
  token: initialToken || null,
  isAuthenticated: Boolean(initialToken),
  isRefreshing: Boolean(initialToken),
  isLoading: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError: (state) => {
      state.error = null;
    },
    forceLogout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.isRefreshing = false;
      state.error = null;
      setAuthToken(null);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(registerUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(logoutUser.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.isLoading = false;
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
        state.error = null;
      })
      .addCase(logoutUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(fetchCurrentUser.pending, (state) => {
        state.isRefreshing = true;
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.isRefreshing = false;
        state.user = {
          ...(state.user || {}),
          name: action.payload.name,
          email: action.payload.email,
        };
        state.isAuthenticated = true;
      })
      .addCase(fetchCurrentUser.rejected, (state) => {
        state.isRefreshing = false;
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
      });
  },
});

export const { clearAuthError, forceLogout } = authSlice.actions;
export default authSlice.reducer;
