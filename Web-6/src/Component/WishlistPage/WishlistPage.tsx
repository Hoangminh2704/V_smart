import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import type { WishlistItem } from '../../Utils/wishlistUtils';
import type { ProductDataType } from '../../Data/productsDataType';
import {
  getWishlistFromStorage,
  formatPrice,
  removeFromWishlist,
} from '../../Utils/wishlistUtils';
import { addToCart } from '../../Utils/cartUtils';
import wishlistEmpty from '../../assets/image/CartEmpty.png';
import './WishlistPage.scss';

const WishlistPage = () => {
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);
  const [products, setProducts] = useState<ProductDataType[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedItems, setSelectedItems] = useState<Set<number>>(new Set());
  const [isAllSelected, setIsAllSelected] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    loadWishlist();
    loadProducts();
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
    setWishlistItems(items);
  };

  const loadProducts = async () => {
    try {
      const response = await fetch('/src/Data/products.json');
      const data = await response.json();
      setProducts(data);
      setLoading(false);
    } catch (error) {
      console.error('Error loading products:', error);
      setLoading(false);
    }
  };

  const handleSelectItem = (productId: number) => {
    const newSelectedItems = new Set(selectedItems);
    if (newSelectedItems.has(productId)) {
      newSelectedItems.delete(productId);
    } else {
      newSelectedItems.add(productId);
    }
    setSelectedItems(newSelectedItems);
    setIsAllSelected(newSelectedItems.size === wishlistItems.length && wishlistItems.length > 0);
  };

  const handleSelectAll = () => {
    if (isAllSelected) {
      setSelectedItems(new Set());
      setIsAllSelected(false);
    } else {
      const allIds = new Set(wishlistItems.map(item => item.id));
      setSelectedItems(allIds);
      setIsAllSelected(true);
    }
  };

  const handleRemoveSelected = () => {
    selectedItems.forEach(id => removeFromWishlist(id));
    setSelectedItems(new Set());
    setIsAllSelected(false);
    loadWishlist();
  };

  const handleAddToCart = (item: WishlistItem) => {
    const product = products.find(p => p.id === item.id);
    if (!product) return;

    const cartItem = {
      id: product.id,
      productName: product.productName,
      productType: product.productType,
      imageUrl: product.imageUrl,
      price: product.price,
      oldPrice: product.oldPrice,
      size: product.size,
      color: product.color,
      selectedColor: product.color[0] || '',
      selectedSize: product.size[0] || '',
      quantity: 1,
      totalQuantityLeft: product.quantity,
      state: product.state,
      isChecked: true,
    };

    addToCart(cartItem);
    
    // Show toast
    const toast = document.createElement('div');
    toast.className = 'wishlist-toast';
    toast.textContent = 'Đã thêm vào giỏ hàng';
    document.body.appendChild(toast);

    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => document.body.removeChild(toast), 300);
    }, 2000);
  };

  const handleAddSelectedToCart = () => {
    selectedItems.forEach(id => {
      const item = wishlistItems.find(w => w.id === id);
      if (item) handleAddToCart(item);
    });
    setSelectedItems(new Set());
    setIsAllSelected(false);
  };

  const handleProductClick = (productId: number) => {
    navigate(`/product/${productId}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const checkPriceChange = (item: WishlistItem): { changed: boolean; isDecrease: boolean; percentChange: number } => {
    const currentProduct = products.find(p => p.id === item.id);
    if (!currentProduct) return { changed: false, isDecrease: false, percentChange: 0 };

    const priceChanged = currentProduct.price !== item.lastPrice;
    const isDecrease = currentProduct.price < item.lastPrice;
    const percentChange = Math.abs(((currentProduct.price - item.lastPrice) / item.lastPrice) * 100);

    return { changed: priceChanged, isDecrease, percentChange };
  };

  const getCurrentProduct = (itemId: number): ProductDataType | undefined => {
    return products.find(p => p.id === itemId);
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

  if (loading) {
    return (
      <div className="background">
        <div className="wishlist">
          <div className="wishlist__name">Danh sách yêu thích</div>
          <div className="wishlist-loading">
            <div className="loading-spinner"></div>
            <p>Đang tải...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="background">
      <div className="wishlist">
        <div className="wishlist__name">Danh sách yêu thích</div>
        {wishlistItems.length > 0 ? (
          <div className="wishlist__content">
            <div className="wishlist__content-list">
              <div className="wishlist__header">
                <div className="wishlist__header-select">
                  <input
                    className="wishlist__header-select-checkbox"
                    type="checkbox"
                    title="Chọn tất cả"
                    checked={isAllSelected}
                    onChange={handleSelectAll}
                  />
                  <span className="wishlist__header-select-text">Sản phẩm</span>
                </div>
                <div className="wishlist__header-price">Đơn giá</div>
                <div className="wishlist__header-actions">Thao tác</div>
              </div>

              <div className="wishlist__items">
                {wishlistItems.map((item) => {
                  const currentProduct = getCurrentProduct(item.id);
                  const priceInfo = checkPriceChange(item);
                  const isSelected = selectedItems.has(item.id);

                  return (
                    <div key={item.id} className={`wishlist-item ${isSelected ? 'selected' : ''}`}>
                      <div className="wishlist-item__checkbox">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleSelectItem(item.id)}
                          title="Chọn sản phẩm"
                        />
                      </div>

                      <div className="wishlist-item__product" onClick={() => handleProductClick(item.id)}>
                        <div className="wishlist-item__image">
                          <img src={item.imageUrl} alt={item.productName} />
                          {currentProduct?.discount && (
                            <div className="discount-badge">{currentProduct.discount}</div>
                          )}
                          {priceInfo.changed && (
                            <div className={`price-change-badge ${priceInfo.isDecrease ? 'decrease' : 'increase'}`}>
                              {priceInfo.isDecrease ? '📉' : '📈'} {priceInfo.percentChange.toFixed(0)}%
                            </div>
                          )}
                        </div>
                        <div className="wishlist-item__info">
                          <div className="wishlist-item__brand">{item.brand}</div>
                          <div className="wishlist-item__name">{item.productName}</div>
                          <div className="wishlist-item__type">{item.productType}</div>
                          <div className="wishlist-item__time">Đã thích {getRelativeTime(item.addedAt)}</div>
                        </div>
                      </div>

                      <div className="wishlist-item__price">
                        <div className="current-price">{formatPrice(currentProduct?.price || item.price)}</div>
                        {currentProduct?.oldPrice && currentProduct.oldPrice > currentProduct.price && (
                          <div className="old-price">{formatPrice(currentProduct.oldPrice)}</div>
                        )}
                        {priceInfo.changed && (
                          <div className={`price-change ${priceInfo.isDecrease ? 'decrease' : 'increase'}`}>
                            {priceInfo.isDecrease ? '↓' : '↑'} {formatPrice(Math.abs((currentProduct?.price || 0) - item.lastPrice))}
                          </div>
                        )}
                      </div>

                      <div className="wishlist-item__actions">
                        <button
                          className="add-to-cart-btn"
                          onClick={() => handleAddToCart(item)}
                          disabled={currentProduct?.state === 'sold'}
                        >
                          {currentProduct?.state === 'sold' ? 'Hết hàng' : 'Thêm vào giỏ'}
                        </button>
                        <button
                          className="remove-btn"
                          onClick={() => {
                            removeFromWishlist(item.id);
                            loadWishlist();
                          }}
                        >
                          Xóa
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {selectedItems.size > 0 && (
                <div className="wishlist__footer">
                  <div className="wishlist__footer-info">
                    Đã chọn {selectedItems.size} sản phẩm
                  </div>
                  <div className="wishlist__footer-actions">
                    <button className="remove-selected-btn" onClick={handleRemoveSelected}>
                      Xóa đã chọn
                    </button>
                    <button className="add-selected-btn" onClick={handleAddSelectedToCart}>
                      Thêm vào giỏ hàng
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="wishlist__empty">
            <img src={wishlistEmpty} alt="Danh sách yêu thích trống" />
            <div className="wishlist__empty-text">
              Bạn chưa có sản phẩm yêu thích nào
            </div>
            <button
              className="wishlist__empty-button"
              onClick={() => navigate('/production')}
            >
              Khám phá sản phẩm
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default WishlistPage;
