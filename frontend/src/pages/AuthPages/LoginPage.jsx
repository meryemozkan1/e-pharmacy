import { useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import toast from 'react-hot-toast';
import Logo from '../../components/Logo/Logo';
import { loginUser, clearAuthError } from '../../redux/slices/authSlice';
import { fetchCart } from '../../redux/slices/cartSlice';
import './AuthPages.css';

const loginSchema = yup.object({
  email: yup
    .string()
    .trim()
    .email('Please enter a valid email address.')
    .required('Email address is required.'),
  password: yup.string().required('Password is required.'),
});

const LoginPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { isLoading, error, isAuthenticated } = useSelector((state) => state.auth);

  const redirectTo = location.state?.from?.pathname || '/home';

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(loginSchema),
    mode: 'onTouched',
  });

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectTo]);

  const onSubmit = async (values) => {
    const result = await dispatch(loginUser(values));
    if (loginUser.fulfilled.match(result)) {
      toast.success('Welcome back!');
      dispatch(fetchCart());
      navigate('/home', { replace: true });
    } else {
      toast.error(result.payload || 'Invalid email or password.');
    }
  };

  return (
    <div className="auth-page">
      <div className="container">
        <header className="auth-page__header">
          <Logo variant="dark" />
        </header>

        <div className="auth-page__grid">
          <div className="auth-page__hero">
            <h1 className="auth-page__title">
              Your medication, delivered Say goodbye to all{' '}
              <span className="auth-page__accent">your healthcare</span> worries
              with us
              <span className="auth-page__pill-art" aria-hidden="true" />
            </h1>
          </div>

          <div className="auth-page__form-wrap" style={{ maxWidth: '380px' }}>
            {error && (
              <div className="auth-form__error-banner" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} noValidate>
              <div className="auth-form">
                <div className="field-group">
                  <label htmlFor="login-email" className="sr-only">
                    Email address
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    placeholder="Email address"
                    autoComplete="email"
                    className={`input ${errors.email ? 'input-error' : ''}`}
                    {...register('email')}
                  />
                  {errors.email && (
                    <span className="field-error">{errors.email.message}</span>
                  )}
                </div>

                <div className="field-group">
                  <label htmlFor="login-password" className="sr-only">
                    Password
                  </label>
                  <input
                    id="login-password"
                    type="password"
                    placeholder="Password"
                    autoComplete="current-password"
                    className={`input ${errors.password ? 'input-error' : ''}`}
                    {...register('password')}
                  />
                  {errors.password && (
                    <span className="field-error">{errors.password.message}</span>
                  )}
                </div>
              </div>

              <div className="auth-form__actions">
                <button
                  type="submit"
                  className="btn btn-primary auth-form__submit"
                  disabled={isLoading}
                >
                  {isLoading ? 'Logging in...' : 'Log in'}
                </button>
                <Link to="/register" className="auth-form__switch">
                  Don&apos;t have an account?
                </Link>
              </div>
            </form>
          </div>
        </div>
      </div>

      <div className="auth-page__decor" aria-hidden="true" />
    </div>
  );
};

export default LoginPage;
