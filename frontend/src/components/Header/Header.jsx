import { useState, useEffect } from 'react';
import { NavLink, Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Menu, X, ShoppingCart } from 'lucide-react';
import toast from 'react-hot-toast';
import Logo from '../Logo/Logo';
import { logoutUser } from '../../redux/slices/authSlice';
import { resetCart } from '../../redux/slices/cartSlice';
import './Header.css';

const NAV_ITEMS = [
  { label: 'Home', to: '/home' },
  { label: 'Medicine store', to: '/medicine-store' },
  { label: 'Medicine', to: '/medicine' },
];

const Header = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { isAuthenticated, user, isLoading } = useSelector((state) => state.auth);
  const { totalItems } = useSelector((state) => state.cart);

  const isHome = pathname === '/home' || pathname === '/';

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const handleLogout = async () => {
    const result = await dispatch(logoutUser());
    dispatch(resetCart());
    setMenuOpen(false);
    if (logoutUser.fulfilled.match(result)) {
      toast.success('Successfully logged out.');
      navigate('/home');
    } else {
      toast.error(result.payload || 'Logout failed.');
    }
  };

  const userInitial = user?.name ? user.name.trim().charAt(0).toUpperCase() : 'U';

  return (
    <header className={`ep-header ${isHome ? 'ep-header--home' : 'ep-header--light'}`}>
      <div className="container ep-header__inner">
        <Logo variant={isHome ? 'light' : 'dark'} />

        <nav className="ep-nav" aria-label="Main navigation">
          <ul className="ep-nav__list">
            {NAV_ITEMS.map((item) => (
              <li key={item.to} className="ep-nav__item">
                <NavLink
                  to={item.to}
                  className={({ isActive }) =>
                    `ep-nav__link ${isActive ? 'ep-nav__link--active' : ''}`
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ep-header__actions">
          {isAuthenticated ? (
            <div className="ep-header__auth-group">
              <Link to="/cart" className="ep-cart-btn" aria-label={`Cart (${totalItems} items)`}>
                <ShoppingCart size={18} />
                <span className="ep-cart-btn__badge">{totalItems}</span>
              </Link>
              <span className="ep-user-avatar" title={user?.name || user?.email || 'Account'}>
                {userInitial}
              </span>
              <button
                type="button"
                className={`btn ep-header__logout ${isHome ? 'btn-outline-light' : 'btn-outline'}`}
                onClick={handleLogout}
                disabled={isLoading}
              >
                Log out
              </button>
            </div>
          ) : (
            <div className="ep-header__guest-group">
              <Link
                to="/register"
                className={`btn ep-header__register ${isHome ? 'btn-outline-light' : 'btn-outline'}`}
              >
                Register
              </Link>
              <Link
                to="/login"
                className={`ep-header__login ${isHome ? 'ep-header__login--home' : ''}`}
              >
                Login
              </Link>
            </div>
          )}

          <button
            type="button"
            className="ep-burger"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            aria-expanded={menuOpen}
          >
            <Menu size={26} />
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Drawer */}
      {menuOpen && (
        <div
          className="ep-drawer-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setMenuOpen(false);
          }}
        >
          <aside className="ep-drawer" aria-label="Mobile navigation">
            <div className="ep-drawer__top">
              <button
                type="button"
                className="ep-drawer__close"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
              >
                <X size={26} />
              </button>
            </div>

            <nav className="ep-drawer__nav">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `ep-drawer__link ${isActive ? 'ep-drawer__link--active' : ''}`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>

            <div className="ep-drawer__actions">
              {isAuthenticated ? (
                <>
                  <Link to="/cart" className="btn btn-outline-light ep-drawer__btn">
                    <ShoppingCart size={18} />
                    Cart ({totalItems})
                  </Link>
                  <button
                    type="button"
                    className="btn ep-drawer__solid-btn"
                    onClick={handleLogout}
                    disabled={isLoading}
                  >
                    Log out
                  </button>
                </>
              ) : (
                <>
                  <Link to="/register" className="btn btn-outline-light ep-drawer__btn">
                    Register
                  </Link>
                  <Link to="/login" className="ep-drawer__login-link">
                    Login
                  </Link>
                </>
              )}
            </div>
          </aside>
        </div>
      )}
    </header>
  );
};

export default Header;
