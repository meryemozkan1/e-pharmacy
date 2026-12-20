import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import toast from 'react-hot-toast';
import Logo from '../../components/Logo/Logo';
import { registerUser, clearAuthError } from '../../redux/slices/authSlice';
import { fetchCart } from '../../redux/slices/cartSlice';
import './AuthPages.css';

const registerSchema = yup.object({
  name: yup
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters.')
    .required('Name is required.'),
  email: yup
    .string()
    .trim()
    .email('Please enter a valid email address.')
    .required('Email address is required.'),
  phone: yup
    .string()
    .trim()
    .matches(/^\+?[\d\s\-()]{7,20}$/, 'Please enter a valid phone number.')
    .required('Phone number is required.'),
  password: yup
    .string()
    .min(6, 'Password must be at least 6 characters.')
    .required('Password is required.'),
});

const RegisterPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isLoading, error, isAuthenticated } = useSelector((state) => state.auth);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(registerSchema),
    mode: 'onTouched',
  });

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/home', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const onSubmit = async (values) => {
    const result = await dispatch(registerUser(values));
    if (registerUser.fulfilled.match(result)) {
      toast.success('Account created successfully!');
      dispatch(fetchCart());
      navigate('/home', { replace: true });
    } else {
      toast.error(result.payload || 'Registration failed.');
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

          <div className="auth-page__form-wrap">
            {error && (
              <div className="auth-form__error-banner" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} noValidate>
              <div className="auth-form auth-form--two-col">
                <div className="field-group">
                  <label htmlFor="reg-name" className="sr-only">
                    User Name
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    placeholder="User Name"
                    autoComplete="name"
                    className={`input ${errors.name ? 'input-error' : ''}`}
                    {...register('name')}
                  />
                  {errors.name && (
                    <span className="field-error">{errors.name.message}</span>
                  )}
                </div>

                <div className="field-group">
                  <label htmlFor="reg-email" className="sr-only">
                    Email address
                  </label>
                  <input
                    id="reg-email"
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
                  <label htmlFor="reg-phone" className="sr-only">
                    Phone number
                  </label>
                  <input
                    id="reg-phone"
                    type="tel"
                    placeholder="Phone number"
                    autoComplete="tel"
                    className={`input ${errors.phone ? 'input-error' : ''}`}
                    {...register('phone')}
                  />
                  {errors.phone && (
                    <span className="field-error">{errors.phone.message}</span>
                  )}
                </div>

                <div className="field-group">
                  <label htmlFor="reg-password" className="sr-only">
                    Password
                  </label>
                  <input
                    id="reg-password"
                    type="password"
                    placeholder="Password"
                    autoComplete="new-password"
                    className={`input ${errors.password ? 'input-error' : ''}`}
                    {...register('password')}
                  />
                  {errors.password && (
                    <span className="field-error">{errors.password.message}</span>
                  )}
                </div>
              </div>

              <div className="auth-form__actions auth-form__actions--left">
                <button
                  type="submit"
                  className="btn btn-primary auth-form__submit auth-form__submit--half"
                  disabled={isLoading}
                >
                  {isLoading ? 'Creating account...' : 'Register'}
                </button>
                <Link to="/login" className="auth-form__switch">
                  Already have account?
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

export default RegisterPage;
