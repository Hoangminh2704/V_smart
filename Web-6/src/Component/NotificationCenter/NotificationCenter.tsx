import React, { useState, useEffect } from 'react';
import type { NotificationItem, PriceChangeNotification, StateChangeNotification } from '../../Utils/wishlistUtils';
import {
  getNotificationsFromStorage,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  clearNotifications,
  formatPrice,
} from '../../Utils/wishlistUtils';
import './NotificationCenter.scss';

interface NotificationCenterProps {
  isOpen: boolean;
  onClose: () => void;
}

const NotificationCenter = ({ isOpen, onClose }: NotificationCenterProps) => {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  useEffect(() => {
    if (isOpen) {
      loadNotifications();
    }
  }, [isOpen]);

  useEffect(() => {
    const handleNotificationsUpdate = () => {
      loadNotifications();
    };

    window.addEventListener('notificationsUpdated', handleNotificationsUpdate);
    return () => window.removeEventListener('notificationsUpdated', handleNotificationsUpdate);
  }, []);

  const loadNotifications = () => {
    const notifs = getNotificationsFromStorage();
    setNotifications(notifs);
  };

  const handleNotificationClick = (notificationId: string) => {
    markNotificationAsRead(notificationId);
    loadNotifications();
  };

  const handleMarkAllAsRead = () => {
    markAllNotificationsAsRead();
    loadNotifications();
  };

  const handleClearAll = () => {
    clearNotifications();
    setNotifications([]);
  };

  const getNotificationMessage = (notification: NotificationItem): React.ReactElement => {
    if ('oldPrice' in notification) {
      // Price change notification
      const priceNotif = notification as PriceChangeNotification;
      const isPriceDecrease = priceNotif.type === 'price_decrease';
      const priceDiff = Math.abs(priceNotif.newPrice - priceNotif.oldPrice);
      const percentChange = ((priceDiff / priceNotif.oldPrice) * 100).toFixed(0);

      return (
        <div className="notification-message">
          <div className="notification-title">{priceNotif.productName}</div>
          <div className={`notification-text ${isPriceDecrease ? 'price-down' : 'price-up'}`}>
            {isPriceDecrease ? (
              <>
                <span className="icon">📉</span>
                Giá giảm {percentChange}%: {formatPrice(priceNotif.oldPrice)} → {formatPrice(priceNotif.newPrice)}
              </>
            ) : (
              <>
                <span className="icon">📈</span>
                Giá tăng {percentChange}%: {formatPrice(priceNotif.oldPrice)} → {formatPrice(priceNotif.newPrice)}
              </>
            )}
          </div>
        </div>
      );
    } else {
      // State change notification
      const stateNotif = notification as StateChangeNotification;
      let icon = '🔔';
      let message = `Trạng thái thay đổi: ${stateNotif.oldState} → ${stateNotif.newState}`;

      if (stateNotif.type === 'back_in_stock') {
        icon = '✅';
        message = 'Sản phẩm đã có hàng trở lại!';
      } else if (stateNotif.type === 'new_discount') {
        icon = '🎉';
        message = 'Sản phẩm đang có khuyến mãi mới!';
      }

      return (
        <div className="notification-message">
          <div className="notification-title">{stateNotif.productName}</div>
          <div className="notification-text state-change">
            <span className="icon">{icon}</span>
            {message}
          </div>
        </div>
      );
    }
  };

  const getRelativeTime = (timestamp: number): string => {
    const now = Date.now();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Vừa xong';
    if (minutes < 60) return `${minutes} phút trước`;
    if (hours < 24) return `${hours} giờ trước`;
    return `${days} ngày trước`;
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="notification-overlay" onClick={onClose}></div>
      <div className="notification-center">
        <div className="notification-header">
          <h3>Thông báo</h3>
          <button className="close-button" onClick={onClose}>
            ✕
          </button>
        </div>

        {notifications.length > 0 && (
          <div className="notification-actions">
            <button className="action-button" onClick={handleMarkAllAsRead}>
              Đánh dấu đã đọc tất cả
            </button>
            <button className="action-button clear" onClick={handleClearAll}>
              Xóa tất cả
            </button>
          </div>
        )}

        <div className="notification-list">
          {notifications.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🔔</div>
              <p>Không có thông báo mới</p>
            </div>
          ) : (
            notifications.map((notification) => (
              <div
                key={notification.id}
                className={`notification-item ${notification.isRead ? 'read' : 'unread'}`}
                onClick={() => handleNotificationClick(notification.id)}
              >
                {getNotificationMessage(notification)}
                <div className="notification-time">{getRelativeTime(notification.timestamp)}</div>
                {!notification.isRead && <div className="unread-indicator"></div>}
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
};

export default NotificationCenter;
