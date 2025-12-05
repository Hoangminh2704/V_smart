import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useState, useEffect } from "react";
import "./index.css";
import Home from "./Pages/Home/Home";
import About from "./Pages/About/About";
import Contact from "./Pages/Contact/Contact";
import Production from "./Pages/Production/Production";
import ProductDetail from "./Pages/ProductDetail/ProductDetail";
import Cart from "./Pages/Cart/Cart";
import OrderPage from "./Pages/Order/Order";
import Promotion from "./Pages/Promotion/Promotion";
import Wishlist from "./Pages/Wishlist/Wishlist";
import { ChatProvider } from "./context/ChatContext";
import ChatButton from "./Component/ChatButton/ChatButton";
import ChatBox from "./Component/ChatBox/ChatBox";
import ChatList from "./Component/ChatList/ChatList";
import NotificationCenter from "./Component/NotificationCenter/NotificationCenter";
import NotificationTester from "./Component/NotificationTester/NotificationTester";
import type { ProductDataType } from "./Data/productsDataType";
import { checkProductChanges, getUnreadNotificationsCount } from "./Utils/wishlistUtils";

function App() {
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    // Load products and check for changes periodically
    const checkForChanges = async () => {
      try {
        const response = await fetch('/src/Data/products.json');
        const products: ProductDataType[] = await response.json();
        checkProductChanges(products);
        updateUnreadCount();
      } catch (error) {
        console.error('Error checking product changes:', error);
      }
    };

    // Initial check
    checkForChanges();

    // Check every 30 minutes
    const interval = setInterval(checkForChanges, 30 * 60 * 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleNotificationsUpdate = () => {
      updateUnreadCount();
    };

    window.addEventListener('notificationsUpdated', handleNotificationsUpdate);
    return () => window.removeEventListener('notificationsUpdated', handleNotificationsUpdate);
  }, []);

  const updateUnreadCount = () => {
    const count = getUnreadNotificationsCount();
    setUnreadCount(count);
  };

  const handleNotificationToggle = () => {
    setIsNotificationOpen(!isNotificationOpen);
  };

  return (
    <ChatProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/production" element={<Production />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/order" element={<OrderPage />} />
          <Route path="/promotion" element={<Promotion />} />
          <Route path="/wishlist" element={<Wishlist />} />
        </Routes>
        <ChatButton />
        <ChatBox />
        <ChatList />
        <NotificationCenter 
          isOpen={isNotificationOpen} 
          onClose={() => setIsNotificationOpen(false)} 
        />
        <NotificationTester />
        
        {/* Notification Bell Button */}
        <button 
          className="notification-bell-button"
          onClick={handleNotificationToggle}
          aria-label="Notifications"
        >
          🔔
          {unreadCount > 0 && (
            <span className="notification-badge">{unreadCount}</span>
          )}
        </button>
      </BrowserRouter>
    </ChatProvider>
  );
}
export default App;
