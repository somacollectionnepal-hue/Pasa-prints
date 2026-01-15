
import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Catalog from './pages/Catalog';
import Customizer from './pages/Customizer';
import Cart from './pages/Cart';
import Auth from './pages/Auth';
import Account from './pages/Account';
import Admin from './pages/Admin';
import TrackOrder from './pages/TrackOrder';
import ProductDetail from './pages/ProductDetail';
import { CartItem, Order, User, OrderStatus, Product, Design, CMSContent, PaymentStatus, NotificationRecord } from './types';
import { MOCK_ORDERS, PRODUCTS } from './constants';

const App: React.FC = () => {
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('passaprints_products');
    return saved ? JSON.parse(saved) : PRODUCTS;
  });

  const [cms, setCms] = useState<CMSContent>(() => {
    const saved = localStorage.getItem('passaprints_cms');
    return saved ? JSON.parse(saved) : {
      heroTitle: "Premium Prints. AI Design. Infinite Customization.",
      heroSubtitle: "Transform your ideas into physical products in minutes. Use generative AI to create unique merchandise or upload your own vision.",
      heroImageUrl: "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&q=80&w=2000",
      announcement: "Summer Drop: 15% OFF all T-Shirts with code PASSA-SUMMER",
      isAnnouncementActive: true,
      promoCode: "PASSA-SUMMER",
      discountPercentage: 15,
      isPromoActive: true,
      promoBannerUrl: "https://images.unsplash.com/photo-1557683316-973673baf926?auto=format&fit=crop&q=80&w=1600",
      specificPromoCode: "EXCLUSIVE-MUG",
      specificPromoDiscount: 25,
      specificProductId: "mug-ceramic",
      isSpecificPromoActive: true
    };
  });

  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('passaprints_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [allUsers, setAllUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('passaprints_all_users');
    if (saved) return JSON.parse(saved);
    return [
      { id: 'admin-1', email: 'admin@passaprints.com', name: 'System Admin', role: 'super_admin', joinDate: '2024-01-01', totalSpent: 2450, savedDesigns: [] },
      { id: 'user-1', email: 'customer@example.com', name: 'Demo Customer', role: 'user', joinDate: '2024-03-15', totalSpent: 86.96, savedDesigns: [] }
    ];
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('passaprints_cart');
    return saved ? JSON.parse(saved) : [];
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('passaprints_orders');
    if (saved) return JSON.parse(saved);
    return MOCK_ORDERS.map(o => ({ 
      ...o, 
      paymentStatus: 'Paid' as PaymentStatus,
      notifications: [] as NotificationRecord[]
    }));
  });

  useEffect(() => {
    localStorage.setItem('passaprints_products', JSON.stringify(products));
    localStorage.setItem('passaprints_cart', JSON.stringify(cart));
    localStorage.setItem('passaprints_orders', JSON.stringify(orders));
    localStorage.setItem('passaprints_all_users', JSON.stringify(allUsers));
    localStorage.setItem('passaprints_cms', JSON.stringify(cms));
    if (user) localStorage.setItem('passaprints_user', JSON.stringify(user));
    else localStorage.removeItem('passaprints_user');
  }, [products, cart, orders, allUsers, user, cms]);

  const handleUpdateOrderStatus = (orderId: string, newStatus: OrderStatus, note?: string, trackingNumber?: string, carrier?: string) => {
    setOrders(prev => prev.map(o => {
      if (o.id === orderId) {
        const autoCarrier = (newStatus === 'Shipped' && !carrier) ? 'FedEx Express' : carrier || o.carrier;
        const autoTracking = (newStatus === 'Shipped' && !trackingNumber) ? `PASSA-${Math.random().toString(36).substr(2, 9).toUpperCase()}` : trackingNumber || o.trackingNumber;

        const newNotification: NotificationRecord = {
          id: `NOTIF-${Date.now()}`,
          type: 'Email',
          subject: `Order Update: Your package is now ${newStatus}`,
          content: `Hello ${o.customerName}, your order ${o.id} has been moved to ${newStatus}. ${newStatus === 'Shipped' ? `Tracking: ${autoTracking} via ${autoCarrier}` : ''}`,
          timestamp: new Date().toLocaleString(),
          status: 'Sent'
        };

        const update: Partial<Order> = { 
          status: newStatus,
          history: [...o.history, { status: newStatus, timestamp: new Date().toLocaleString(), note: note || `Logistics Engine: ${newStatus}` }],
          trackingNumber: autoTracking,
          carrier: autoCarrier,
          notifications: [...(o.notifications || []), newNotification]
        };
        return { ...o, ...update };
      }
      return o;
    }));
  };

  const handleApproveOrder = (orderId: string) => {
    handleUpdateOrderStatus(orderId, 'Processing', 'Design approved by studio technician.');
  };

  const handleAddToCart = (item: CartItem) => setCart(prev => [...prev, item]);
  const handleRemoveItem = (cartId: string) => setCart(prev => prev.filter(item => item.cartId !== cartId));
  const handleUpdateQuantity = (cartId: string, delta: number) => {
    setCart(prev => prev.map(item => item.cartId === cartId ? { ...item, quantity: Math.max(1, item.quantity + delta) } : item));
  };

  const handleLogin = (userData: User) => {
    const existing = allUsers.find(u => u.email === userData.email);
    const currentUser = existing || { ...userData, joinDate: new Date().toISOString().split('T')[0], totalSpent: 0, savedDesigns: [] };
    setUser(currentUser);
    if (!existing) setAllUsers(prev => [...prev, currentUser]);
  };

  const handleUpdateUser = (updatedUser: User) => {
    setUser(updatedUser);
    setAllUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
  };

  const handleLogout = () => setUser(null);

  const handlePlaceOrder = (newOrder: Order) => {
    const deliveryDate = new Date();
    deliveryDate.setDate(deliveryDate.getDate() + 7);
    
    const initialNotification: NotificationRecord = {
      id: `NOTIF-${Date.now()}`,
      type: 'Email',
      subject: "Order Received - Passa Prints Studio",
      content: `We've received your request! Our design team is currently reviewing your AI assets.`,
      timestamp: new Date().toLocaleString(),
      status: 'Sent'
    };

    const orderWithDetails: Order = { 
      ...newOrder, 
      estimatedDelivery: deliveryDate.toLocaleDateString(), 
      status: 'Reviewing',
      paymentStatus: 'Paid',
      invoiceId: `INV-${Date.now().toString().slice(-6)}`,
      notifications: [initialNotification],
      history: [{ status: 'Placed', timestamp: new Date().toLocaleString(), note: 'Order submitted' }]
    };
    setOrders(prev => [orderWithDetails, ...prev]);
    setCart([]);
  };

  const handleSaveDesign = (design: Design) => {
    if (!user) return;
    const updatedUser = { ...user, savedDesigns: [design, ...(user.savedDesigns || [])] };
    handleUpdateUser(updatedUser);
  };

  return (
    <Router>
      <Layout cartCount={cart.length} user={user} onLogout={handleLogout} announcement={cms.isAnnouncementActive ? cms.announcement : null}>
        <Routes>
          <Route path="/" element={<Home products={products} cms={cms} />} />
          <Route path="/catalog" element={<Catalog products={products} cms={cms} />} />
          <Route path="/product/:productId" element={<ProductDetail products={products} cms={cms} onAddReview={(id, rev) => setProducts(p => p.map(prod => prod.id === id ? {...prod, reviews: [rev, ...prod.reviews]} : prod))} />} />
          <Route path="/design" element={<Customizer products={products} user={user} onAddToCart={handleAddToCart} onSaveDesign={handleSaveDesign} />} />
          <Route path="/auth" element={<Auth onLogin={handleLogin} />} />
          <Route path="/track" element={<TrackOrder allOrders={orders} />} />
          <Route path="/cart" element={<Cart items={cart} cms={cms} onRemoveItem={handleRemoveItem} onUpdateQuantity={handleUpdateQuantity} onPlaceOrder={handlePlaceOrder} isAuthenticated={!!user} user={user} />} />
          <Route path="/account" element={user ? <Account user={user} orders={orders.filter(o => o.customerEmail === user.email)} onAddToCart={handleAddToCart} onUpdateUser={handleUpdateUser} /> : <Navigate to="/auth" />} />
          <Route path="/admin/*" element={user && ['super_admin', 'order_manager', 'support', 'designer'].includes(user.role) ? <Admin orders={orders} products={products} users={allUsers} cms={cms} currentUser={user} onUpdateStatus={handleUpdateOrderStatus} onUpdateProducts={setProducts} onUpdateUsers={setAllUsers} onApproveOrder={handleApproveOrder} onUpdateCMS={setCms} /> : <Navigate to="/" />} />
        </Routes>
      </Layout>
    </Router>
  );
};

export default App;
