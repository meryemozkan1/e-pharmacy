import { Link } from 'react-router-dom';
import {
  FALLBACK_PRODUCT_IMAGE,
  formatCurrency,
  getProductFinalPrice,
} from '../../utils/formatters';
import './ProductCard.css';

const ProductCard = ({ product, onAddToCart, isUpdating }) => {
  const finalPrice = getProductFinalPrice(product);
  const hasDiscount = Number(product.discount) > 0;
  const outOfStock = Number(product.stock) <= 0;

  return (
    <article className="product-card">
      <Link to={`/product/${product._id}`} className="product-card__media">
        {hasDiscount && (
          <span className="product-card__discount">-{product.discount}%</span>
        )}
        <img
          src={product.photo || FALLBACK_PRODUCT_IMAGE}
          alt={product.name}
          className="product-card__img"
          loading="lazy"
          onError={(event) => {
            event.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
          }}
        />
      </Link>

      <div className="product-card__body">
        <div className="product-card__top">
          <div className="product-card__info">
            <Link to={`/product/${product._id}`} className="product-card__name">
              {product.name}
            </Link>
            <p className="product-card__supplier">{product.suppliers}</p>
          </div>
          <div className="product-card__price-col">
            <span className="product-card__price">{formatCurrency(finalPrice)}</span>
            {hasDiscount && (
              <span className="product-card__old-price">
                {formatCurrency(product.price)}
              </span>
            )}
          </div>
        </div>

        <div className="product-card__actions">
          <button
            type="button"
            className="btn btn-primary product-card__add-btn"
            onClick={() => onAddToCart(product)}
            disabled={isUpdating || outOfStock}
          >
            {outOfStock ? 'Out of stock' : 'Add to cart'}
          </button>
          <Link to={`/product/${product._id}`} className="product-card__details-link">
            Details
          </Link>
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
