import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Minus, Plus, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  fetchProductById,
  clearCurrentProduct,
} from '../../redux/slices/productsSlice';
import { updateCartItem } from '../../redux/slices/cartSlice';
import StarRating from '../../components/StarRating/StarRating';
import Pagination from '../../components/Pagination/Pagination';
import AuthPromptModal from '../../components/AuthPromptModal/AuthPromptModal';
import Loader from '../../components/Loader/Loader';
import {
  FALLBACK_PRODUCT_IMAGE,
  formatCurrency,
  getProductFinalPrice,
} from '../../utils/formatters';
import './ProductPage.css';

const REVIEWS_PER_PAGE = 3;

const ProductPage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();

  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description');
  const [reviewPage, setReviewPage] = useState(1);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const {
    currentProduct: product,
    productReviews,
    isDetailLoading,
    detailError,
  } = useSelector((state) => state.products);
  const { isAuthenticated } = useSelector((state) => state.auth);
  const { isUpdating } = useSelector((state) => state.cart);

  useEffect(() => {
    setQuantity(1);
    setReviewPage(1);
    setActiveTab('description');
    dispatch(fetchProductById(id));

    return () => {
      dispatch(clearCurrentProduct());
    };
  }, [dispatch, id]);

  const averageRating = useMemo(() => {
    if (!productReviews.length) return 0;
    const sum = productReviews.reduce(
      (acc, review) => acc + (Number(review.rating) || 0),
      0
    );
    return sum / productReviews.length;
  }, [productReviews]);

  const totalReviewPages = Math.max(
    1,
    Math.ceil(productReviews.length / REVIEWS_PER_PAGE)
  );
  const paginatedReviews = useMemo(() => {
    const start = (reviewPage - 1) * REVIEWS_PER_PAGE;
    return productReviews.slice(start, start + REVIEWS_PER_PAGE);
  }, [productReviews, reviewPage]);

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      setIsAuthModalOpen(true);
      return;
    }

    const result = await dispatch(
      updateCartItem({ productId: product._id, quantity, action: 'add' })
    );
    if (updateCartItem.fulfilled.match(result)) {
      toast.success(`${quantity} × ${product.name} added to cart.`);
    } else {
      toast.error(result.payload || 'Could not add product to cart.');
    }
  };

  if (isDetailLoading) {
    return (
      <div className="container">
        <Loader fullHeight />
      </div>
    );
  }

  if (detailError || !product) {
    return (
      <section className="product-page">
        <div className="container">
          <div className="empty-state" role="alert">
            <p className="empty-state__title">Product not found</p>
            <p className="empty-state__text">
              {detailError || 'The requested product does not exist.'}
            </p>
            <Link to="/medicine" className="btn btn-primary">
              Back to Medicine
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const finalPrice = getProductFinalPrice(product);
  const hasDiscount = Number(product.discount) > 0;
  const maxStock = Number(product.stock) || 0;
  const outOfStock = maxStock <= 0;

  return (
    <section className="product-page">
      <div className="container">
        <Link to="/medicine" className="product-page__back">
          <ArrowLeft size={16} />
          Back to Medicine
        </Link>

        <div className="product-layout">
          {/* ProductOverview */}
          <div className="product-overview">
            <div className="product-overview__media">
              {hasDiscount && (
                <span className="product-card__discount">
                  -{product.discount}%
                </span>
              )}
              <img
                src={product.photo || FALLBACK_PRODUCT_IMAGE}
                alt={product.name}
                className="product-overview__img"
                onError={(event) => {
                  event.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                }}
              />
            </div>

            <div className="product-overview__info">
              <div className="product-overview__head">
                <div>
                  <h1 className="product-overview__title">{product.name}</h1>
                  <p className="product-overview__brand">
                    Brand: {product.suppliers}
                  </p>
                  {product.category && (
                    <span className="product-overview__category">
                      {product.category}
                    </span>
                  )}
                </div>
                <div className="product-overview__pricing">
                  <span className="product-overview__price">
                    {formatCurrency(finalPrice)}
                  </span>
                  {hasDiscount && (
                    <span className="product-overview__old-price">
                      {formatCurrency(product.price)}
                    </span>
                  )}
                </div>
              </div>

              <div className="product-overview__meta">
                <StarRating
                  rating={averageRating || 0}
                  showValue
                />
                <span className="product-overview__stock">
                  {outOfStock ? 'Out of stock' : `In stock: ${maxStock}`}
                </span>
              </div>

              <div className="product-overview__controls">
                <div className="qty-control" aria-label="Select quantity">
                  <button
                    type="button"
                    className="qty-control__btn"
                    onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                    disabled={quantity <= 1 || outOfStock}
                    aria-label="Decrease quantity"
                  >
                    <Minus size={16} />
                  </button>
                  <span className="qty-control__value">{quantity}</span>
                  <button
                    type="button"
                    className="qty-control__btn"
                    onClick={() =>
                      setQuantity((prev) => Math.min(maxStock, prev + 1))
                    }
                    disabled={quantity >= maxStock || outOfStock}
                    aria-label="Increase quantity"
                  >
                    <Plus size={16} />
                  </button>
                </div>

                <button
                  type="button"
                  className="btn btn-primary product-overview__add-btn"
                  onClick={handleAddToCart}
                  disabled={isUpdating || outOfStock}
                >
                  {outOfStock ? 'Out of stock' : 'Add to cart'}
                </button>
              </div>
            </div>
          </div>

          {/* TabsContainer */}
          <div className="product-tabs">
            <div className="product-tabs__list" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'description'}
                className={`product-tabs__trigger ${
                  activeTab === 'description'
                    ? 'product-tabs__trigger--active'
                    : ''
                }`}
                onClick={() => setActiveTab('description')}
              >
                Description
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'reviews'}
                className={`product-tabs__trigger ${
                  activeTab === 'reviews' ? 'product-tabs__trigger--active' : ''
                }`}
                onClick={() => setActiveTab('reviews')}
              >
                Reviews ({productReviews.length})
              </button>
            </div>

            {activeTab === 'description' ? (
              <div className="product-tabs__panel" role="tabpanel">
                <p className="product-desc__lead">
                  {product.description || 'No description available.'}
                </p>

                {product.details?.benefits && (
                  <p className="product-desc__item">
                    <strong>Benefits: </strong>
                    {product.details.benefits}
                  </p>
                )}
                {product.details?.howToUse && (
                  <p className="product-desc__item">
                    <strong>How to use: </strong>
                    {product.details.howToUse}
                  </p>
                )}
                {product.details?.ingredients && (
                  <p className="product-desc__item">
                    <strong>Ingredients: </strong>
                    {product.details.ingredients}
                  </p>
                )}
                {product.details?.warnings && (
                  <p className="product-desc__item">
                    <strong>Warnings: </strong>
                    {product.details.warnings}
                  </p>
                )}
              </div>
            ) : (
              <div className="product-tabs__panel" role="tabpanel">
                {productReviews.length === 0 ? (
                  <p className="product-desc__lead">
                    There are no reviews for this product yet.
                  </p>
                ) : (
                  <>
                    <div className="product-reviews-list">
                      {paginatedReviews.map((review) => (
                        <article
                          key={review._id}
                          className="product-review-card"
                        >
                          <div className="product-review-card__top">
                            <div className="product-review-card__author">
                              <span
                                className="product-review-card__avatar"
                                aria-hidden="true"
                              >
                                {review.name?.trim().charAt(0).toUpperCase()}
                              </span>
                              <div>
                                <h3 className="product-review-card__name">
                                  {review.name}
                                </h3>
                                <p className="product-review-card__date">
                                  {review.createdAt
                                    ? new Date(
                                        review.createdAt
                                      ).toLocaleDateString()
                                    : ''}
                                </p>
                              </div>
                            </div>
                            <StarRating rating={review.rating} showValue />
                          </div>
                          <p className="product-review-card__text">
                            {review.testimonial}
                          </p>
                        </article>
                      ))}
                    </div>

                    <Pagination
                      currentPage={reviewPage}
                      totalPages={totalReviewPages}
                      onPageChange={setReviewPage}
                    />
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <AuthPromptModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />
    </section>
  );
};

export default ProductPage;
