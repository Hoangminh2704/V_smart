import type { ProductDataType } from '../Data/productsDataType';

export interface WishlistItem {
  id: number;
  productName: string;
  productType: string;
  imageUrl: string;
  price: number;
  oldPrice: number;
  brand: string;
  addedAt: number;
  lastPrice: number; // To track price changes
  lastState: string; // To track state changes
  notifyOnPriceChange: boolean;
  notifyOnStateChange: boolean;
}

export interface PriceChangeNotification {
  id: string;
  productId: number;
  productName: string;
  oldPrice: number;
  newPrice: number;
  timestamp: number;
  isRead: boolean;
  type: 'price_decrease' | 'price_increase';
}

export interface StateChangeNotification {
  id: string;
  productId: number;
  productName: string;
  oldState: string;
  newState: string;
  timestamp: number;
  isRead: boolean;
  type: 'back_in_stock' | 'new_discount' | 'state_change';
}

export type NotificationItem = PriceChangeNotification | StateChangeNotification;

const WISHLIST_STORAGE_KEY = 'v_smart_wishlist';
const NOTIFICATIONS_STORAGE_KEY = 'v_smart_notifications';

// Get wishlist from localStorage
export const getWishlistFromStorage = (): WishlistItem[] => {
  const data = localStorage.getItem(WISHLIST_STORAGE_KEY);
  if (!data) return [];
  try {
    return JSON.parse(data);
  } catch {
    return [];
  }
};

// Save wishlist to localStorage
export const saveWishlistToStorage = (wishlist: WishlistItem[]): void => {
  localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
  window.dispatchEvent(new CustomEvent('wishlistUpdated'));
};

// Add product to wishlist
export const addToWishlist = (product: ProductDataType): WishlistItem[] => {
  const wishlist = getWishlistFromStorage();
  
  // Check if already in wishlist
  if (wishlist.find(item => item.id === product.id)) {
    return wishlist;
  }

  const wishlistItem: WishlistItem = {
    id: product.id,
    productName: product.productName,
    productType: product.productType,
    imageUrl: product.imageUrl,
    price: product.price,
    oldPrice: product.oldPrice,
    brand: product.brand,
    addedAt: Date.now(),
    lastPrice: product.price,
    lastState: product.state,
    notifyOnPriceChange: true,
    notifyOnStateChange: true,
  };

  const updatedWishlist = [wishlistItem, ...wishlist];
  saveWishlistToStorage(updatedWishlist);
  return updatedWishlist;
};

// Remove product from wishlist
export const removeFromWishlist = (productId: number): WishlistItem[] => {
  const wishlist = getWishlistFromStorage();
  const updatedWishlist = wishlist.filter(item => item.id !== productId);
  saveWishlistToStorage(updatedWishlist);
  return updatedWishlist;
};

// Toggle wishlist
export const toggleWishlist = (product: ProductDataType): boolean => {
  const wishlist = getWishlistFromStorage();
  const isInWishlist = wishlist.find(item => item.id === product.id);
  
  if (isInWishlist) {
    removeFromWishlist(product.id);
    return false;
  } else {
    addToWishlist(product);
    return true;
  }
};

// Check if product is in wishlist
export const isInWishlist = (productId: number): boolean => {
  const wishlist = getWishlistFromStorage();
  return wishlist.some(item => item.id === productId);
};

// Get wishlist count
export const getWishlistCount = (): number => {
  return getWishlistFromStorage().length;
};

// Update wishlist item notification preferences
export const updateNotificationPreferences = (
  productId: number,
  notifyOnPriceChange: boolean,
  notifyOnStateChange: boolean
): void => {
  const wishlist = getWishlistFromStorage();
  const updatedWishlist = wishlist.map(item => {
    if (item.id === productId) {
      return { ...item, notifyOnPriceChange, notifyOnStateChange };
    }
    return item;
  });
  saveWishlistToStorage(updatedWishlist);
};

// Notifications management
export const getNotificationsFromStorage = (): NotificationItem[] => {
  const data = localStorage.getItem(NOTIFICATIONS_STORAGE_KEY);
  if (!data) return [];
  try {
    return JSON.parse(data);
  } catch {
    return [];
  }
};

export const saveNotificationsToStorage = (notifications: NotificationItem[]): void => {
  localStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(notifications));
  window.dispatchEvent(new CustomEvent('notificationsUpdated'));
};

export const addNotification = (notification: NotificationItem): void => {
  const notifications = getNotificationsFromStorage();
  const updatedNotifications = [notification, ...notifications].slice(0, 50); // Keep only last 50
  saveNotificationsToStorage(updatedNotifications);
};

export const markNotificationAsRead = (notificationId: string): void => {
  const notifications = getNotificationsFromStorage();
  const updatedNotifications = notifications.map(notif => {
    if (notif.id === notificationId) {
      return { ...notif, isRead: true };
    }
    return notif;
  });
  saveNotificationsToStorage(updatedNotifications);
};

export const markAllNotificationsAsRead = (): void => {
  const notifications = getNotificationsFromStorage();
  const updatedNotifications = notifications.map(notif => ({ ...notif, isRead: true }));
  saveNotificationsToStorage(updatedNotifications);
};

export const getUnreadNotificationsCount = (): number => {
  const notifications = getNotificationsFromStorage();
  return notifications.filter(notif => !notif.isRead).length;
};

export const clearNotifications = (): void => {
  localStorage.removeItem(NOTIFICATIONS_STORAGE_KEY);
  window.dispatchEvent(new CustomEvent('notificationsUpdated'));
};

// Check for product changes and create notifications
export const checkProductChanges = (currentProducts: ProductDataType[]): void => {
  const wishlist = getWishlistFromStorage();
  const notifications = getNotificationsFromStorage();

  wishlist.forEach(wishlistItem => {
    const currentProduct = currentProducts.find(p => p.id === wishlistItem.id);
    if (!currentProduct) return;

    // Check price change
    if (wishlistItem.notifyOnPriceChange && currentProduct.price !== wishlistItem.lastPrice) {
      const notificationId = `price_${wishlistItem.id}_${Date.now()}`;
      
      // Don't create duplicate notification
      const hasDuplicate = notifications.some(
        n => n.productId === wishlistItem.id && 
        n.timestamp > Date.now() - 3600000 // Within last hour
      );

      if (!hasDuplicate) {
        const priceNotification: PriceChangeNotification = {
          id: notificationId,
          productId: wishlistItem.id,
          productName: wishlistItem.productName,
          oldPrice: wishlistItem.lastPrice,
          newPrice: currentProduct.price,
          timestamp: Date.now(),
          isRead: false,
          type: currentProduct.price < wishlistItem.lastPrice ? 'price_decrease' : 'price_increase',
        };
        addNotification(priceNotification);
      }

      // Update wishlist item with new price
      wishlistItem.lastPrice = currentProduct.price;
    }

    // Check state change
    if (wishlistItem.notifyOnStateChange && currentProduct.state !== wishlistItem.lastState) {
      const notificationId = `state_${wishlistItem.id}_${Date.now()}`;
      
      const hasDuplicate = notifications.some(
        n => n.productId === wishlistItem.id && 
        n.timestamp > Date.now() - 3600000
      );

      if (!hasDuplicate) {
        let notificationType: StateChangeNotification['type'] = 'state_change';
        
        if (wishlistItem.lastState === 'sold' && currentProduct.state !== 'sold') {
          notificationType = 'back_in_stock';
        } else if (currentProduct.discount && !wishlistItem.oldPrice) {
          notificationType = 'new_discount';
        }

        const stateNotification: StateChangeNotification = {
          id: notificationId,
          productId: wishlistItem.id,
          productName: wishlistItem.productName,
          oldState: wishlistItem.lastState,
          newState: currentProduct.state,
          timestamp: Date.now(),
          isRead: false,
          type: notificationType,
        };
        addNotification(stateNotification);
      }

      // Update wishlist item with new state
      wishlistItem.lastState = currentProduct.state;
    }
  });

  // Save updated wishlist
  saveWishlistToStorage(wishlist);
};

// Force create notification for testing - bypasses all checks
export const forceCreatePriceNotification = (
  productId: number,
  productName: string,
  oldPrice: number,
  newPrice: number
): void => {
  const notificationId = `price_${productId}_${Date.now()}`;
  
  const priceNotification: PriceChangeNotification = {
    id: notificationId,
    productId: productId,
    productName: productName,
    oldPrice: oldPrice,
    newPrice: newPrice,
    timestamp: Date.now(),
    isRead: false,
    type: newPrice < oldPrice ? 'price_decrease' : 'price_increase',
  };
  
  addNotification(priceNotification);
  console.log('🔔 Force created notification:', priceNotification);
};

// Force create state change notification for testing
export const forceCreateStateNotification = (
  productId: number,
  productName: string,
  oldState: string,
  newState: string
): void => {
  const notificationId = `state_${productId}_${Date.now()}`;
  
  let notificationType: StateChangeNotification['type'] = 'state_change';
  if (oldState === 'sold' && newState !== 'sold') {
    notificationType = 'back_in_stock';
  }
  
  const stateNotification: StateChangeNotification = {
    id: notificationId,
    productId: productId,
    productName: productName,
    oldState: oldState,
    newState: newState,
    timestamp: Date.now(),
    isRead: false,
    type: notificationType,
  };
  
  addNotification(stateNotification);
  console.log('🔔 Force created state notification:', stateNotification);
};

export const formatPrice = (price: number): string => {
  return price.toLocaleString('vi-VN') + 'đ';
};
