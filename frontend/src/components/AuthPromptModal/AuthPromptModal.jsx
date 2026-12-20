import { Link } from 'react-router-dom';
import Modal from '../Modal/Modal';

const AuthPromptModal = ({ isOpen, onClose }) => (
  <Modal isOpen={isOpen} onClose={onClose} title="Sign in required">
    <h2 className="auth-modal__title">Log in to your account</h2>
    <p className="auth-modal__text">
      Please sign in or create an account to add medicines to your cart and place
      orders.
    </p>
    <div className="auth-modal__actions">
      <Link to="/login" className="btn btn-primary" onClick={onClose}>
        Log in
      </Link>
      <Link to="/register" className="btn btn-outline" onClick={onClose}>
        Register
      </Link>
    </div>
  </Modal>
);

export default AuthPromptModal;
