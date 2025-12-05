import { useState, useEffect } from 'react';
import type { ProductDataType } from '../../Data/productsDataType';
import { toggleWishlist, isInWishlist } from '../../Utils/wishlistUtils';
import './WishlistButton.scss';

interface WishlistButtonProps {
  product: ProductDataType;
  size?: 'small' | 'medium' | 'large';
  showLabel?: boolean;
  className?: string;
}

const WishlistButton = ({ 
  product, 
  size = 'medium', 
  showLabel = false,
  className = '' 
}: WishlistButtonProps) => {
  const [isFavorite, setIsFavorite] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    setIsFavorite(isInWishlist(product.id));
  }, [product.id]);

  useEffect(() => {
    const handleWishlistUpdate = () => {
      setIsFavorite(isInWishlist(product.id));
    };

    window.addEventListener('wishlistUpdated', handleWishlistUpdate);
    return () => window.removeEventListener('wishlistUpdated', handleWishlistUpdate);
  }, [product.id]);

  const handleToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const newState = toggleWishlist(product);
    setIsFavorite(newState);
    setIsAnimating(true);

    setTimeout(() => setIsAnimating(false), 600);

    // Show toast notification
    const message = newState 
      ? 'Đã thêm vào danh sách yêu thích' 
      : 'Đã xóa khỏi danh sách yêu thích';
    
    showToast(message);
  };

  const showToast = (message: string) => {
    const toast = document.createElement('div');
    toast.className = 'wishlist-toast';
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('show');
    }, 10);

    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => {
        document.body.removeChild(toast);
      }, 300);
    }, 2000);
  };

  return (
    <button
      className={`wishlist-button ${size} ${isFavorite ? 'favorite' : ''} ${isAnimating ? 'animating' : ''} ${className}`}
      onClick={handleToggle}
      aria-label={isFavorite ? 'Xóa khỏi yêu thích' : 'Thêm vào yêu thích'}
      title={isFavorite ? 'Xóa khỏi yêu thích' : 'Thêm vào yêu thích'}
    >
      <svg
        className="heart-icon"
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
          fill={isFavorite ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth="2"
        />
      </svg>
      {showLabel && (
        <span className="wishlist-label">
          {isFavorite ? 'Đã thích' : 'Yêu thích'}
        </span>
      )}
    </button>
  );
};

export default WishlistButton;
