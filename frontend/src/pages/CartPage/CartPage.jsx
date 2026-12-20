import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Minus, Plus, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  fetchCart,
  updateCartItem,
  checkoutCart,
  clearLastOrder,
} from '../../redux/slices/cartSlice';
import Loader from '../../components/Loader/Loader';
import {
  FALLBACK_PRODUCT_IMAGE,
  formatCurrency,
} from '../../utils/formatters';
import './CartPage.css';

const checkoutSchema = yup.object({
  name: yup
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters.')
    .required('Name is required.'),
  email: yup
    .string()
    .trim()
    .email('Please enter a valid email address.')
    .required('Email is required.'),
  phone: yup
    .string()
    .trim()
    .matches(/^\+?[\d\s\-()]{7,20}$/, 'Please enter a valid phone number.')
    .required('Phone number is required.'),
  address: yup
    .string()
    .trim()
    .min(5, 'Address must be at least 5 characters.')
    .required('Address is required.'),
  paymentMethod: yup
    .string()
    .oneOf(['Cash On Delivery', 'Bank'], 'Select a valid payment method.')
    .required('Payment method is required.'),
});

const CartPage = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const {
    items,
    totalPrice,
    isLoading,
    isUpdating,
    isCheckingOut,
    lastOrder,
  } = useSelector((state) => state.cart);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(checkoutSchema),
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      address: '',
      paymentMethod: 'Cash On Delivery',
    },
  });

  useEffect(() => {
    dispatch(clearLastOrder());
    dispatch(fetchCart());
  }, [dispatch]);

  useEffect(() => {
    if (user) {
      reset((prev) => ({
        ...prev,
        name: prev.name || user.name || '',
        email: prev.email || user.email || '',
        phone: prev.phone || user.phone || '',
      }));
    }
  }, [user, reset]);

  const handleQuantityChange = async (item, nextQuantity) => {
    if (nextQuantity < 1) return;
    const result = await dispatch(
      updateCartItem({
        productId: item.product._id,
        quantity: nextQuantity,
        action: 'set',
      })
    );
    if (updateCartItem.rejected.match(result)) {
      toast.error(result.payload || 'Could not update quantity.');
    }
  };

  const handleRemove = async (productId) => {
    const result = await dispatch(
      updateCartItem({ productId, quantity: 0, action: 'remove' })
    );
    if (updateCartItem.fulfilled.match(result)) {
      toast.success('Item removed from cart.');
    } else {
      toast.error(result.payload || 'Could not remove item.');
    }
  };

  const onSubmit = async (values) => {
    const result = await dispatch(checkoutCart(values));
    if (checkoutCart.fulfilled.match(result)) {
      toast.success('Order placed successfully!');
      reset({
        name: user?.name || '',
        email: user?.email || '',
        phone: user?.phone || '',
        address: '',
        paymentMethod: 'Cash On Delivery',
      });
    } else {
      toast.error(result.payload || 'Could not place order.');
    }
  };

  if (isLoading) {
    return (
      <div className="container">
        <Loader fullHeight />
      </div>
    );
  }

  return (
    <section className="cart-page">
      <div className="container">
        <h1 className="page-title">Cart</h1>

        {lastOrder && items.length === 0 ? (
          <div className="order-success-card">
            <CheckCircle2 size={48} className="order-success-card__icon" />
            <h2 className="order-success-card__title">Order confirmed!</h2>
            <p className="order-success-card__text">
              Thank you for your purchase. Your order{' '}
              <strong>#{lastOrder._id}</strong> totaling{' '}
              <strong>{formatCurrency(lastOrder.totalPrice)}</strong> (
              {lastOrder.paymentMethod}) has been received.
            </p>
            <Link to="/medicine" className="btn btn-primary">
              Continue shopping
            </Link>
          </div>
        ) : (
          <div className="cart-layout">
            {/* Shipping & Payment Form */}
            <form
              className="cart-form-card"
              onSubmit={handleSubmit(onSubmit)}
              noValidate
            >
              <h2 className="cart-form-card__title">Enter shipping info</h2>
              <p className="cart-form-card__subtitle">
                Enter your delivery address where you get the product. You can
                also send any other location where you send the products.
              </p>

              <div className="cart-form__grid">
                <div className="field-group">
                  <label htmlFor="cart-name" className="field-label">
                    Name
                  </label>
                  <input
                    id="cart-name"
                    type="text"
                    placeholder="Enter text"
                    className={`input ${errors.name ? 'input-error' : ''}`}
                    {...register('name')}
                  />
                  {errors.name && (
                    <span className="field-error">{errors.name.message}</span>
                  )}
                </div>

                <div className="field-group">
                  <label htmlFor="cart-email" className="field-label">
                    Email
                  </label>
                  <input
                    id="cart-email"
                    type="email"
                    placeholder="Enter text"
                    className={`input ${errors.email ? 'input-error' : ''}`}
                    {...register('email')}
                  />
                  {errors.email && (
                    <span className="field-error">{errors.email.message}</span>
                  )}
                </div>

                <div className="field-group">
                  <label htmlFor="cart-phone" className="field-label">
                    Phone
                  </label>
                  <input
                    id="cart-phone"
                    type="tel"
                    placeholder="Enter text"
                    className={`input ${errors.phone ? 'input-error' : ''}`}
                    {...register('phone')}
                  />
                  {errors.phone && (
                    <span className="field-error">{errors.phone.message}</span>
                  )}
                </div>

                <div className="field-group">
                  <label htmlFor="cart-address" className="field-label">
                    Address
                  </label>
                  <input
                    id="cart-address"
                    type="text"
                    placeholder="Enter text"
                    className={`input ${errors.address ? 'input-error' : ''}`}
                    {...register('address')}
                  />
                  {errors.address && (
                    <span className="field-error">
                      {errors.address.message}
                    </span>
                  )}
                </div>
              </div>

              <div className="cart-divider" />

              <h2 className="cart-form-card__title">Payment method</h2>
              <p className="cart-form-card__subtitle">
                You can pay us in a multiple way in our payment gateway system.
              </p>

              <div className="cart-payment">
                <label className="cart-radio">
                  <input
                    type="radio"
                    value="Cash On Delivery"
                    {...register('paymentMethod')}
                  />
                  <span>Cash On Delivery</span>
                </label>
                <label className="cart-radio">
                  <input
                    type="radio"
                    value="Bank"
                    {...register('paymentMethod')}
                  />
                  <span>Bank</span>
                </label>
                {errors.paymentMethod && (
                  <span className="field-error">
                    {errors.paymentMethod.message}
                  </span>
                )}
              </div>

              <div className="cart-divider" />

              <h2 className="cart-form-card__title">Order details</h2>
              <p className="cart-form-card__subtitle">
                Shipping and additional costs are calculated based on values you
                have entered.
              </p>

              <div className="cart-total-box">
                <span>Total:</span>
                <strong>{formatCurrency(totalPrice)}</strong>
              </div>

              <button
                type="submit"
                className="btn btn-primary cart-submit-btn"
                disabled={isCheckingOut || items.length === 0}
              >
                {isCheckingOut ? 'Placing order...' : 'Place order'}
              </button>
            </form>

            {/* Cart Items List */}
            <div className="cart-items-col">
              {items.length === 0 ? (
                <div className="empty-state">
                  <p className="empty-state__title">Your cart is empty</p>
                  <p className="empty-state__text">
                    Add medicines from the catalog to proceed with your order.
                  </p>
                  <Link to="/medicine" className="btn btn-primary">
                    Browse medicines
                  </Link>
                </div>
              ) : (
                <ul className="cart-items-list">
                  {items.map((item) => (
                    <li key={item.product._id} className="cart-item">
                      <Link
                        to={`/product/${item.product._id}`}
                        className="cart-item__media"
                      >
                        <img
                          src={item.product.photo || FALLBACK_PRODUCT_IMAGE}
                          alt={item.product.name}
                          className="cart-item__img"
                          onError={(event) => {
                            event.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                          }}
                        />
                      </Link>

                      <div className="cart-item__body">
                        <div className="cart-item__top">
                          <div>
                            <Link
                              to={`/product/${item.product._id}`}
                              className="cart-item__name"
                            >
                              {item.product.name}
                            </Link>
                            <p className="cart-item__supplier">
                              {item.product.suppliers}
                            </p>
                          </div>
                          <span className="cart-item__price">
                            {formatCurrency(item.subtotal)}
                          </span>
                        </div>

                        <div className="cart-item__bottom">
                          <div className="qty-control qty-control--sm">
                            <button
                              type="button"
                              className="qty-control__btn"
                              onClick={() =>
                                handleQuantityChange(item, item.quantity - 1)
                              }
                              disabled={isUpdating || item.quantity <= 1}
                              aria-label={`Decrease ${item.product.name} quantity`}
                            >
                              <Minus size={14} />
                            </button>
                            <span className="qty-control__value">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              className="qty-control__btn"
                              onClick={() =>
                                handleQuantityChange(item, item.quantity + 1)
                              }
                              disabled={
                                isUpdating ||
                                item.quantity >= (item.product.stock || 0)
                              }
                              aria-label={`Increase ${item.product.name} quantity`}
                            >
                              <Plus size={14} />
                            </button>
                          </div>

                          <button
                            type="button"
                            className="btn btn-danger-soft cart-item__remove"
                            onClick={() => handleRemove(item.product._id)}
                            disabled={isUpdating}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default CartPage;
