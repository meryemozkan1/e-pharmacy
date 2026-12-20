import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Toaster } from 'react-hot-toast';
import SharedLayout from './components/SharedLayout/SharedLayout';
import ProtectedRoute from './components/ProtectedRoute/ProtectedRoute';
import RegisterPage from './pages/AuthPages/RegisterPage';
import LoginPage from './pages/AuthPages/LoginPage';
import HomePage from './pages/HomePage/HomePage';
import MedicineStorePage from './pages/MedicineStorePage/MedicineStorePage';
import MedicinePage from './pages/MedicinePage/MedicinePage';
import ProductPage from './pages/ProductPage/ProductPage';
import CartPage from './pages/CartPage/CartPage';
import axiosInstance from './api/axiosInstance';
import { fetchCurrentUser, forceLogout } from './redux/slices/authSlice';
import { fetchCart, resetCart } from './redux/slices/cartSlice';

const App = () => {
  const dispatch = useDispatch();
  const { token, isAuthenticated } = useSelector((state) => state.auth);

  useEffect(() => {
    const interceptorId = axiosInstance.interceptors.response.use(
      (response) => response,
      (error) => {
        const requestUrl = error?.config?.url || '';
        const isAuthEndpoint =
          requestUrl.includes('/user/login') ||
          requestUrl.includes('/user/register') ||
          requestUrl.includes('/user/logout');

        if (error?.response?.status === 401 && !isAuthEndpoint) {
          dispatch(forceLogout());
          dispatch(resetCart());
        }
        return Promise.reject(error);
      }
    );

    return () => {
      axiosInstance.interceptors.response.eject(interceptorId);
    };
  }, [dispatch]);

  useEffect(() => {
    if (token) {
      dispatch(fetchCurrentUser());
    }
  }, [dispatch, token]);

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchCart());
    }
  }, [dispatch, isAuthenticated]);

  return (
    <>
      <Routes>
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<LoginPage />} />

        <Route path="/" element={<SharedLayout />}>
          <Route index element={<Navigate to="/home" replace />} />
          <Route path="home" element={<HomePage />} />
          <Route path="medicine-store" element={<MedicineStorePage />} />
          <Route path="medicine" element={<MedicinePage />} />
          <Route path="product/:id" element={<ProductPage />} />
          <Route
            path="cart"
            element={
              <ProtectedRoute>
                <CartPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/home" replace />} />
        </Route>
      </Routes>

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            borderRadius: '14px',
            fontFamily: 'Inter, sans-serif',
            fontSize: '14px',
          },
          success: {
            iconTheme: {
              primary: '#59B17A',
              secondary: '#FFFFFF',
            },
          },
        }}
      />
    </>
  );
};

export default App;
