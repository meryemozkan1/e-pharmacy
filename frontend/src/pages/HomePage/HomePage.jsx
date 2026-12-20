import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Zap, ShieldCheck, PackageCheck, Pill } from 'lucide-react';
import { fetchNearestStores } from '../../redux/slices/storesSlice';
import { fetchCustomerReviews } from '../../redux/slices/reviewsSlice';
import StoreCard from '../../components/StoreCard/StoreCard';
import StarRating from '../../components/StarRating/StarRating';
import Loader from '../../components/Loader/Loader';
import './HomePage.css';

const PROMO_BANNERS = [
  {
    number: '1',
    title: 'Huge Sale',
    value: '70%',
    actionLabel: 'Shop now',
    to: '/medicine?discount=true',
  },
  {
    number: '2',
    title: 'Secure delivery',
    value: '100%',
    actionLabel: 'Read more',
    href: '#add-pharmacy',
  },
  {
    number: '3',
    title: 'Off',
    value: '35%',
    actionLabel: 'Shop now',
    to: '/medicine?discount=35',
  },
];

const FEATURE_ITEMS = [
  'Take user orders form online',
  'Create your shop profile',
  'Manage your store',
  'Get more orders',
  'Storage shed',
];

const HomePage = () => {
  const dispatch = useDispatch();
  const { nearest, isNearestLoading } = useSelector((state) => state.stores);
  const { items: reviews, isLoading: isReviewsLoading } = useSelector(
    (state) => state.reviews
  );

  useEffect(() => {
    dispatch(fetchNearestStores());
    dispatch(fetchCustomerReviews(3));
  }, [dispatch]);

  return (
    <div className="home-page">
      {/* Main Banner */}
      <section className="hero-banner">
        <div className="container hero-banner__inner">
          <div className="hero-banner__visual">
            <div className="hero-banner__capsule" aria-hidden="true">
              <div className="hero-banner__capsule-half hero-banner__capsule-half--top">
                <Pill size={56} strokeWidth={1.6} />
              </div>
              <div className="hero-banner__capsule-half hero-banner__capsule-half--bottom">
                <ShieldCheck size={48} strokeWidth={1.6} />
              </div>
            </div>

            <div className="hero-banner__content">
              <h1 className="hero-banner__title">
                Your medication delivered
              </h1>
              <p className="hero-banner__subtitle">
                Say goodbye to all your healthcare worries with us
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Promo Banners */}
      <section className="section-block promo-section" aria-label="Promotions">
        <div className="container">
          <div className="promo-grid">
            {PROMO_BANNERS.map((banner) => (
              <article key={banner.number} className="promo-card">
                <div className="promo-card__head">
                  <span className="promo-card__num">{banner.number}</span>
                  <h2 className="promo-card__title">{banner.title}</h2>
                </div>
                <div className="promo-card__bottom">
                  <span className="promo-card__value">{banner.value}</span>
                  {banner.to ? (
                    <Link to={banner.to} className="promo-card__link">
                      {banner.actionLabel}
                    </Link>
                  ) : (
                    <a href={banner.href} className="promo-card__link">
                      {banner.actionLabel}
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Your Nearest Medicine Store (6 cards) */}
      <section className="section-block">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Your Nearest Medicine Store</h2>
            <p className="section-subtitle">
              Search for Medicine, Filter by your location
            </p>
          </div>

          {isNearestLoading ? (
            <Loader />
          ) : nearest.length > 0 ? (
            <div className="stores-grid">
              {nearest.slice(0, 6).map((store) => (
                <StoreCard key={store._id} store={store} showVisitButton={false} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <p className="empty-state__title">No stores available yet</p>
              <p className="empty-state__text">
                Start the backend and run the seed script to populate stores.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Add Pharmacy Promo Section */}
      <section id="add-pharmacy" className="section-block">
        <div className="container">
          <div className="pharmacy-promo">
            <div className="pharmacy-promo__content">
              <h2 className="pharmacy-promo__title">
                Add the medicines you need online now
              </h2>
              <p className="pharmacy-promo__text">
                Enjoy the convenience of having your prescriptions filled from
                home by connecting with your community pharmacy through our
                online platform.
              </p>
              <Link
                to="/medicine"
                className="btn btn-outline-light pharmacy-promo__btn"
              >
                Buy medicine
              </Link>
            </div>

            <div className="pharmacy-promo__art" aria-hidden="true">
              <div className="pharmacy-promo__card-mock">
                <div className="pharmacy-promo__mock-icon">
                  <PackageCheck size={34} />
                </div>
                <span className="pharmacy-promo__mock-label">
                  Fast &amp; Verified
                </span>
                <span className="pharmacy-promo__mock-sub">
                  Same-day dispatch from trusted pharmacies
                </span>
              </div>
            </div>
          </div>

          <ul className="features-strip" aria-label="Platform benefits">
            {FEATURE_ITEMS.map((item) => (
              <li key={item} className="features-strip__item">
                <Zap size={18} className="features-strip__icon" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Reviews Section */}
      <section className="section-block">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Reviews</h2>
            <p className="section-subtitle">
              Search for Medicine, Filter by your location
            </p>
          </div>

          {isReviewsLoading ? (
            <Loader />
          ) : reviews.length > 0 ? (
            <div className="reviews-grid">
              {reviews.map((review) => (
                <article key={review._id} className="review-card">
                  <div className="review-card__avatar" aria-hidden="true">
                    {review.avatar ? (
                      <img src={review.avatar} alt={review.name} />
                    ) : (
                      <span>{review.name?.trim().charAt(0).toUpperCase()}</span>
                    )}
                  </div>
                  <h3 className="review-card__name">{review.name}</h3>
                  <div className="review-card__rating">
                    <StarRating rating={review.rating} showValue={false} />
                  </div>
                  <p className="review-card__text">{review.testimonial}</p>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <p className="empty-state__title">No customer reviews yet</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default HomePage;
