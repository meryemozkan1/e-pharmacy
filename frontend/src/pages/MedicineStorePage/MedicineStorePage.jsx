import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAllStores } from '../../redux/slices/storesSlice';
import StoreCard from '../../components/StoreCard/StoreCard';
import Loader from '../../components/Loader/Loader';
import './MedicineStorePage.css';

const MedicineStorePage = () => {
  const dispatch = useDispatch();
  const { all: stores, isAllLoading, error } = useSelector((state) => state.stores);

  useEffect(() => {
    dispatch(fetchAllStores());
  }, [dispatch]);

  return (
    <section className="store-page">
      <div className="container">
        <h1 className="page-title">Medicine store</h1>

        {isAllLoading ? (
          <Loader fullHeight />
        ) : error ? (
          <div className="empty-state" role="alert">
            <p className="empty-state__title">Could not load stores</p>
            <p className="empty-state__text">{error}</p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => dispatch(fetchAllStores())}
            >
              Try again
            </button>
          </div>
        ) : stores.length === 0 ? (
          <div className="empty-state">
            <p className="empty-state__title">No pharmacies found</p>
            <p className="empty-state__text">
              Please check back later or seed the database.
            </p>
          </div>
        ) : (
          <div className="stores-grid">
            {stores.map((store) => (
              <StoreCard key={store._id} store={store} showVisitButton />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default MedicineStorePage;
