import { useState } from 'react';
import type { WishlistItem } from '../../Utils/wishlistUtils';
import { 
  getWishlistFromStorage, 
  forceCreatePriceNotification,
  forceCreateStateNotification 
} from '../../Utils/wishlistUtils';
import './NotificationTester.scss';

const NotificationTester = () => {
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  const loadWishlist = () => {
    const items = getWishlistFromStorage();
    setWishlistItems(items);
  };

  const handleToggle = () => {
    if (!isOpen) {
      loadWishlist();
    }
    setIsOpen(!isOpen);
  };

  const simulatePriceDecrease = (productId: number) => {
    const product = wishlistItems.find(p => p.id === productId);
    if (!product) return;

    // Giảm giá 20%
    const newPrice = Math.floor(product.price * 0.8);
    simulatePriceChange(product.id, product.productName, product.price, newPrice);
  };

  const simulatePriceIncrease = (productId: number) => {
    const product = wishlistItems.find(p => p.id === productId);
    if (!product) return;

    // Tăng giá 15%
    const newPrice = Math.floor(product.price * 1.15);
    simulatePriceChange(product.id, product.productName, product.price, newPrice);
  };

  const simulatePriceChange = async (productId: number, productName: string, oldPrice: number, newPrice: number) => {
    console.log('🔧 Starting price change simulation:', { productId, productName, oldPrice, newPrice });
    
    // Tạo thông báo NGAY LẬP TỨC - không cần kiểm tra điều kiện
    forceCreatePriceNotification(productId, productName, oldPrice, newPrice);
    
    // Dispatch event để UI cập nhật
    window.dispatchEvent(new Event('notificationsUpdated'));
    
    // Lấy wishlist hiện tại và cập nhật giá
    const currentWishlist = getWishlistFromStorage();
    const updatedWishlist = currentWishlist.map(item => {
      if (item.id === productId) {
        return { ...item, price: newPrice, lastPrice: newPrice };
      }
      return item;
    });
    
    localStorage.setItem('v_smart_wishlist', JSON.stringify(updatedWishlist));
    console.log('💾 Updated wishlist saved');
    
    // Trigger event để các component khác biết
    window.dispatchEvent(new Event('wishlistUpdated'));

    // Reload lại danh sách
    setTimeout(() => {
      loadWishlist();
      alert(`✅ Đã thay đổi giá ${productName}\nGiá cũ: ${oldPrice.toLocaleString('vi-VN')}₫\nGiá mới: ${newPrice.toLocaleString('vi-VN')}₫\n\nKiểm tra thông báo ở chuông! 🔔`);
    }, 100);
  };

  const simulateBackInStock = async (productId: number) => {
    const product = wishlistItems.find(p => p.id === productId);
    if (!product) return;

    console.log('🔧 Simulating back in stock for:', product.productName);

    // Tạo thông báo ngay lập tức
    forceCreateStateNotification(productId, product.productName, 'sold', 'new');
    
    // Dispatch event
    window.dispatchEvent(new Event('notificationsUpdated'));
    
    // Update wishlist
    const currentWishlist = getWishlistFromStorage();
    const updatedWishlist = currentWishlist.map(item => {
      if (item.id === product.id) {
        return { ...item, lastState: 'new' };
      }
      return item;
    });
    localStorage.setItem('v_smart_wishlist', JSON.stringify(updatedWishlist));
    
    window.dispatchEvent(new Event('wishlistUpdated'));

    setTimeout(() => {
      loadWishlist();
      alert(`✅ ${product.productName} đã có hàng trở lại!\nKiểm tra thông báo! 🔔`);
    }, 100);
  };

  const resetProduct = (productId: number) => {
    // Reset về giá gốc từ oldPrice
    const product = wishlistItems.find(p => p.id === productId);
    if (!product || !product.oldPrice) return;

    const currentWishlist = getWishlistFromStorage();
    const updatedWishlist = currentWishlist.map(item => {
      if (item.id === product.id) {
        return { ...item, price: product.oldPrice! };
      }
      return item;
    });

    localStorage.setItem('v_smart_wishlist', JSON.stringify(updatedWishlist));
    
    setTimeout(() => {
      loadWishlist();
      alert(`🔄 Đã reset giá về ${product.oldPrice!.toLocaleString('vi-VN')}₫`);
    }, 100);
  };

  const formatPrice = (price: number) => {
    return price.toLocaleString('vi-VN') + '₫';
  };

  if (!isOpen) {
    return (
      <button className="notification-tester-button" onClick={handleToggle}>
        🧪 Test Thông Báo
      </button>
    );
  }

  return (
    <div className="notification-tester">
      <div className="tester-header">
        <h3>🧪 Test Thông Báo Wishlist</h3>
        <button className="close-btn" onClick={handleToggle}>✕</button>
      </div>

      <div className="tester-instructions">
        <p>📝 Hướng dẫn:</p>
        <ul>
          <li>Thêm sản phẩm vào Wishlist trước</li>
          <li>Click các nút dưới để thay đổi giá/trạng thái</li>
          <li>Kiểm tra thông báo ở chuông 🔔 trên header</li>
          <li>Dữ liệu test chỉ lưu trong localStorage, không ảnh hưởng file gốc</li>
        </ul>
      </div>

      <div className="tester-content">
        {wishlistItems.length === 0 ? (
          <div className="empty-state">
            <p>❌ Chưa có sản phẩm trong Wishlist</p>
            <p>Vui lòng thêm sản phẩm vào Wishlist trước!</p>
          </div>
        ) : (
          <div className="product-list">
            {wishlistItems.map(product => (
              <div key={product.id} className="product-item">
                <img src={product.imageUrl} alt={product.productName} />
                <div className="product-info">
                  <h4>{product.productName}</h4>
                  <p className="price">Giá hiện tại: {formatPrice(product.price)}</p>
                  {product.oldPrice && product.oldPrice !== product.price && (
                    <p className="old-price">Giá gốc: {formatPrice(product.oldPrice)}</p>
                  )}
                </div>
                <div className="actions">
                  <button 
                    className="btn decrease"
                    onClick={() => simulatePriceDecrease(product.id)}
                  >
                    📉 Giảm giá 20%
                  </button>
                  <button 
                    className="btn increase"
                    onClick={() => simulatePriceIncrease(product.id)}
                  >
                    📈 Tăng giá 15%
                  </button>
                  <button 
                    className="btn stock"
                    onClick={() => simulateBackInStock(product.id)}
                  >
                    ✅ Có hàng trở lại
                  </button>
                  {product.oldPrice && product.oldPrice !== product.price && (
                    <button 
                      className="btn reset"
                      onClick={() => resetProduct(product.id)}
                    >
                      🔄 Reset giá gốc
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationTester;
