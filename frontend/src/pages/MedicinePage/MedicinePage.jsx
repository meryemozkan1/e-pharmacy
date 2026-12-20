import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Filter, Search, RotateCcw } from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchProducts, setProductFilters } from '../../redux/slices/productsSlice';
import { updateCartItem } from '../../redux/slices/cartSlice';
import ProductCard from '../../components/ProductCard/ProductCard';
import Pagination from '../../components/Pagination/Pagination';
import AuthPromptModal from '../../components/AuthPromptModal/AuthPromptModal';
import Loader from '../../components/Loader/Loader';
import { PRODUCT_CATEGORIES } from '../../utils/formatters';
import './MedicinePage.css';

const MedicinePage = () => {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();

  const urlCategory = searchParams.get('category') || '';
  const urlSearch = searchParams.get('search') || '';
  const urlDiscount = searchParams.get('discount') || '';
  const urlPage = Math.max(1, Number(searchParams.get('page')) || 1);

  const [categoryInput, setCategoryInput] = useState(urlCategory);
  const [searchInput, setSearchInput] = useState(urlSearch);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const { items, page, total, totalPages, isLoading, error } = useSelector(
    (state) => state.products
  );
  const { isAuthenticated } = useSelector((state) => state.auth);
  const { isUpdating } = useSelector((state) => state.cart);

  useEffect(() => {
    setCategoryInput(urlCategory);
    setSearchInput(urlSearch);
    dispatch(
      setProductFilters({
        category: urlCategory,
        search: urlSearch,
        discount: urlDiscount,
      })
    );
    dispatch(
      fetchProducts({
        category: urlCategory,
        search: urlSearch,
        discount: urlDiscount,
        page: urlPage,
        limit: 12,
      })
    );
  }, [dispatch, urlCategory, urlSearch, urlDiscount, urlPage]);

  const handleFilterSubmit = (event) => {
    event.preventDefault();
    const nextParams = new URLSearchParams();
    if (categoryInput) nextParams.set('category', categoryInput);
    if (searchInput.trim()) nextParams.set('search', searchInput.trim());
    if (urlDiscount) nextParams.set('discount', urlDiscount);
    nextParams.set('page', '1');
    setSearchParams(nextParams);
  };

  const handleReset = () => {
    setCategoryInput('');
    setSearchInput('');
    setSearchParams({});
  };

  const handlePageChange = (nextPage) => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('page', String(nextPage));
    setSearchParams(nextParams);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddToCart = async (product) => {
    if (!isAuthenticated) {
      setIsAuthModalOpen(true);
      return;
    }

    const result = await dispatch(
      updateCartItem({ productId: product._id, quantity: 1, action: 'add' })
    );
    if (updateCartItem.fulfilled.match(result)) {
      toast.success(`${product.name} added to cart.`);
    } else {
      toast.error(result.payload || 'Could not add product to cart.');
    }
  };

  const hasActiveFilters = Boolean(urlCategory || urlSearch || urlDiscount);

  return (
    <section className="medicine-page">
      <div className="container">
        <div className="medicine-page__header">
          <h1 className="page-title">Medicine</h1>
          {urlDiscount && (
            <span className="medicine-page__promo-chip">
              {urlDiscount === 'true'
                ? 'Discounted products'
                : `${urlDiscount}%+ discount`}
            </span>
          )}
        </div>

        <form className="medicine-filters" onSubmit={handleFilterSubmit}>
          <div className="medicine-filters__field medicine-filters__field--select">
            <label htmlFor="category-select" className="sr-only">
              Product category
            </label>
            <select
              id="category-select"
              className="select"
              value={categoryInput}
              onChange={(event) => setCategoryInput(event.target.value)}
            >
              <option value="">Product category</option>
              {PRODUCT_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="medicine-filters__field medicine-filters__field--search">
            <label htmlFor="medicine-search" className="sr-only">
              Search medicine
            </label>
            <input
              id="medicine-search"
              type="text"
              className="input medicine-filters__search-input"
              placeholder="Search medicine"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
            />
            <Search
              size={16}
              className="medicine-filters__search-icon"
              aria-hidden="true"
            />
          </div>

          <div className="medicine-filters__actions">
            <button type="submit" className="btn btn-primary medicine-filters__btn">
              <Filter size={16} aria-hidden="true" />
              Filter
            </button>
            {hasActiveFilters && (
              <button
                type="button"
                className="btn btn-outline medicine-filters__reset"
                onClick={handleReset}
                aria-label="Reset filters"
              >
                <RotateCcw size={16} aria-hidden="true" />
                Reset
              </button>
            )}
          </div>
        </form>

        {!isLoading && !error && total > 0 && (
          <p className="medicine-page__count">
            Showing {items.length} of {total} products
          </p>
        )}

        {isLoading ? (
          <Loader fullHeight />
        ) : error ? (
          <div className="empty-state" role="alert">
            <p className="empty-state__title">Could not load medicines</p>
            <p className="empty-state__text">{error}</p>
          </div>
        ) : items.length === 0 ? (
          <div className="empty-state">
            <p className="empty-state__title">
              Nothing was found for your request
            </p>
            <p className="empty-state__text">
              Try changing the category or search keywords.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleReset}
              >
                Show all medicines
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="products-grid">
              {items.map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  onAddToCart={handleAddToCart}
                  isUpdating={isUpdating}
                />
              ))}
            </div>

            <Pagination
              currentPage={page}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          </>
        )}
      </div>

      <AuthPromptModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />
    </section>
  );
};

export default MedicinePage;
