import { Link } from 'react-router-dom';
import { Facebook, Instagram, Youtube } from 'lucide-react';
import Logo from '../Logo/Logo';
import './Footer.css';

const SOCIAL_LINKS = [
  {
    name: 'Facebook',
    href: 'https://www.facebook.com/goITclub/',
    Icon: Facebook,
  },
  {
    name: 'Instagram',
    href: 'https://www.instagram.com/goitclub/',
    Icon: Instagram,
  },
  {
    name: 'YouTube',
    href: 'https://www.youtube.com/c/GoIT',
    Icon: Youtube,
  },
];

const Footer = () => (
  <footer className="ep-footer">
    <div className="container">
      <div className="ep-footer__top">
        <div className="ep-footer__brand">
          <Logo variant="light" />
          <p className="ep-footer__description">
            Get the medicine to help you feel better, get back to your active
            life, and enjoy every moment.
          </p>
        </div>

        <div className="ep-footer__right">
          <nav aria-label="Footer navigation" className="ep-footer__nav">
            <Link to="/home" className="ep-footer__link">
              Home
            </Link>
            <Link to="/medicine-store" className="ep-footer__link">
              Medicine store
            </Link>
            <Link to="/medicine" className="ep-footer__link">
              Medicine
            </Link>
          </nav>

          <ul className="ep-footer__socials" aria-label="Social media">
            {SOCIAL_LINKS.map(({ name, href, Icon }) => (
              <li key={name}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ep-footer__social-link"
                  aria-label={name}
                >
                  <Icon size={20} />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="ep-footer__bottom">
        <p>© E-Pharmacy 2023. All Rights Reserved</p>
        <span className="ep-footer__sep" aria-hidden="true">|</span>
        <a href="#privacy-policy" className="ep-footer__legal">
          Privacy Policy
        </a>
        <span className="ep-footer__sep" aria-hidden="true">|</span>
        <a href="#terms" className="ep-footer__legal">
          Terms &amp; Conditions
        </a>
      </div>
    </div>
  </footer>
);

export default Footer;
