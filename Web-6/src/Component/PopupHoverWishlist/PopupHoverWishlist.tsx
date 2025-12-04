import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { WishlistItem } from '../../Utils/wishlistUtils';
import { getWishlistFromStorage, formatPrice } from '../../Utils/wishlistUtils';
import './PopupHoverWishlist.scss';

const PopupHoverWishlist = () => {
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    loadWishlist();
  }, []);

  useEffect(() => {
    const handleWishlistUpdate = () => {
      loadWishlist();
    };

    window.addEventListener('wishlistUpdated', handleWishlistUpdate);
    return () => window.removeEventListener('wishlistUpdated', handleWishlistUpdate);
  }, []);

  const loadWishlist = () => {
    const items = getWishlistFromStorage();
    setWishlistItems(items.slice(0, 5)); // Show only first 5 items
  };

  const handleProductClick = (productId: number) => {
    navigate(`/product/${productId}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getRelativeTime = (timestamp: number): string => {
    const now = Date.now();
    const diff = now - timestamp;
    const days = Math.floor(diff / 86400000);

    if (days < 1) return 'Hôm nay';
    if (days === 1) return 'Hôm qua';
    if (days < 7) return `${days} ngày trước`;
    return `${Math.floor(days / 7)} tuần trước`;
  };

  return (
    <div className="popup-hover-wishlist">
      <div className="popup-hover-wishlist__header">
        <h3>Sản phẩm yêu thích</h3>
        <Link to="/wishlist" className="view-all-link">
          Xem tất cả
        </Link>
      </div>
      <div className="popup-hover-wishlist__content">
        {wishlistItems.length === 0 ? (
          <div className="empty-wishlist">
            <div className="empty-icon">❤️</div>
            <p>Chưa có sản phẩm yêu thích</p>
            <Link to="/production" className="browse-link">
              Khám phá sản phẩm
            </Link>
          </div>
        ) : (
          <>
            <div className="wishlist-items">
              {wishlistItems.map((item) => (
                <div
                  key={item.id}
                  className="wishlist-item"
                  onClick={() => handleProductClick(item.id)}
                >
                  <div className="item-image">
                    <img src={item.imageUrl} alt={item.productName} />
                  </div>
                  <div className="item-info">
                    <div className="item-name">{item.productName}</div>
                    <div className="item-brand">{item.brand}</div>
                    <div className="item-footer">
                      <div className="item-price">{formatPrice(item.price)}</div>
                      <div className="item-time">{getRelativeTime(item.addedAt)}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {wishlistItems.length >= 5 && (
              <div className="popup-footer">
                <Link to="/wishlist" className="view-all-button">
                  Xem tất cả {getWishlistFromStorage().length} sản phẩm
                </Link>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default PopupHoverWishlist;
