import React, { useEffect, useMemo, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { nextStatus } from './data/orders';
import { getCurrentAccount, loginAccount, logoutAccount, registerAccount } from './utils/authApi';
import { readStoredValue, removeStoredValue, saveStoredValue, STORAGE_KEYS } from './utils/storage';
import { saveUploadedFile } from './utils/fileHistory';
import Layout from './components/Layout';
import OrderModal from './components/OrderModal';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import OrdersPage from './pages/OrdersPage';
import ShopPage from './pages/ShopPage';
import ReportsPage from './pages/ReportsPage';
import SettingsPage from './pages/SettingsPage';
import { AboutPage, ContactPage, HowItWorksPage } from './pages/InfoPages';
import AdminPage from './pages/AdminPage';
import HistoryPage from './pages/HistoryPage';
import PageTransition from './components/PageTransition';

const defaultProfile = { name: 'Yash Gupta', email: 'yash@university.edu', phone: '+91 98765 43210', role: 'Student' };
const PRINT_DATA_RESET_KEY = 'printly-print-data-reset-v1';
const THEME_STORAGE_KEY = 'printly-theme';

function createOrderNumber(orders) {
  const numbers = orders.map(order => Number(order.id.replace('#PL-', ''))).filter(Number.isFinite);
  return `#PL-${Math.max(2411, ...numbers) + 1}`;
}

function loadOrders() {
  if (!readStoredValue(PRINT_DATA_RESET_KEY, false)) {
    removeStoredValue(STORAGE_KEYS.orders);
    removeStoredValue(STORAGE_KEYS.notifications);
    saveStoredValue(PRINT_DATA_RESET_KEY, true);
    return [];
  }
  return readStoredValue(STORAGE_KEYS.orders, []);
}

function getEstimate(order) {
  const colourRate = order.colorMode === 'Colour' ? 10 : 2;
  const bindingRate = order.binding === 'Spiral' ? 35 : order.binding === 'Stapled' ? 20 : 0;
  return Math.round(order.pages * colourRate + bindingRate);
}

export default function App() {
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authStartupError, setAuthStartupError] = useState('');
  const [authMessage, setAuthMessage] = useState('');
  const [orders, setOrders] = useState(loadOrders);
  const [notifications, setNotifications] = useState(() => readStoredValue(STORAGE_KEYS.notifications, []));
  const [modal, setModal] = useState(false);
  const [fileLinks, setFileLinks] = useState({});
  const [profile, setProfile] = useState(() => readStoredValue(STORAGE_KEYS.profile, defaultProfile));
  const [theme, setTheme] = useState(() => readStoredValue(THEME_STORAGE_KEY, 'light') === 'dark' ? 'dark' : 'light');
  const [, setClock] = useState(Date.now());
  const location = useLocation();
  const navigate = useNavigate();
  const isAdminLoginRoute = location.pathname === '/admin/login';
  const isAdminRoute = !isAdminLoginRoute && (location.pathname === '/admin' || location.pathname.startsWith('/admin/'));
  const signedIn = session?.role === 'admin';
  const signedInUser = session?.role === 'user' && typeof session.email === 'string';

  useEffect(() => {
    removeStoredValue('printly-session');
    let active = true;
    getCurrentAccount()
      .then(user => {
        if (!active) return;
        setSession(user);
        if (user?.role === 'user') {
          setProfile(current => ({ ...current, name: user.name, email: user.email }));
        }
      })
      .catch(error => {
        if (active) setAuthStartupError(error.message);
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });
    return () => { active = false; };
  }, []);
  useEffect(() => saveStoredValue(STORAGE_KEYS.orders, orders), [orders]);
  useEffect(() => saveStoredValue(STORAGE_KEYS.notifications, notifications), [notifications]);
  useEffect(() => saveStoredValue(STORAGE_KEYS.profile, profile), [profile]);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    saveStoredValue(THEME_STORAGE_KEY, theme);
  }, [theme]);
  useEffect(() => { const timer = window.setInterval(() => setClock(Date.now()), 1000); return () => window.clearInterval(timer); }, []);
  useEffect(() => {
    const readyOrders = orders.filter(order => order.status !== 'Ready to collect' && order.status !== 'Collected' && order.readyAt && new Date(order.readyAt).getTime() <= Date.now());
    if (!readyOrders.length) return;
    setOrders(current => current.map(order => readyOrders.some(ready => ready.id === order.id) ? { ...order, status: 'Ready to collect', eta: 'Now' } : order));
    setNotifications(current => [...readyOrders.map(order => ({ id: `${order.id}-ready`, title: 'Your print is ready', body: `${order.file} is ready to collect.`, recipient: order.customerEmail, read: false })), ...current.filter(note => !readyOrders.some(order => note.id === `${order.id}-ready`))]);
  }, [orders]);

  const activeOrders = useMemo(() => orders.filter(order => order.status !== 'Collected'), [orders]);

  function addNotification(title, body, recipient = 'admin') {
    setNotifications(current => [{ id: Date.now(), title, body, recipient, read: false }, ...current]);
  }

  async function newOrder(details) {
    const { fileObject, ...orderDetails } = details;
    const id = createOrderNumber(orders);
    const storedFileName = await saveUploadedFile(fileObject, id);
    const newOrder = {
      id,
      ...orderDetails,
      storedFileName,
      status: 'Queued',
      eta: `${orderDetails.requestedMinutes || 45} min`,
      color: '#8d7cb8',
      customerName: profile.name,
      customerEmail: profile.email,
      created: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      createdAt: new Date().toISOString(),
      estimate: orderDetails.estimate ?? getEstimate(orderDetails)
    };
    setOrders(current => [newOrder, ...current]);
    if (fileObject) setFileLinks(current => ({ ...current, [newOrder.id]: URL.createObjectURL(fileObject) }));
    addNotification('New order received', `${profile.email} uploaded ${orderDetails.file}. It is #${activeOrders.length + 1} in the print queue.`);
    setModal(false);
    navigate('/orders');
  }

  function advanceOrder(id) {
    const item = orders.find(order => order.id === id);
    if (!item || !nextStatus[item.status]) return;
    const updatedStatus = nextStatus[item.status];
    setOrders(current => current.map(order => order.id === id ? {
      ...order,
      status: updatedStatus,
      eta: updatedStatus === 'Ready to collect' ? 'Now' : updatedStatus === 'Collected' ? 'Complete' : '12 min'
    } : order));
    if (updatedStatus === 'Ready to collect') addNotification('Your print is ready', `${item.file} is ready to collect.`, item.customerEmail);
  }

  function markNotificationsRead() {
    setNotifications(current => current.map(notification => ({ ...notification, read: true })));
  }

  function toggleTheme() {
    setTheme(current => current === 'light' ? 'dark' : 'light');
  }

  function markReady(id) {
    const item = orders.find(order => order.id === id);
    if (!item || item.status === 'Ready to collect' || item.status === 'Collected') return;
    setOrders(current => current.map(order => order.id === id ? { ...order, status: 'Ready to collect', eta: 'Now' } : order));
    addNotification('Your print is ready', `${item.file} has been printed and is ready to collect.`, item.customerEmail);
  }

  function resetDemoData() {
    setOrders([]);
    setNotifications([]);
    removeStoredValue(STORAGE_KEYS.orders);
    removeStoredValue(STORAGE_KEYS.notifications);
  }

  async function authenticate({ accountType, email, password }) {
    try {
      const user = await loginAccount({ accountType, email, password });
      setAuthStartupError('');
      setSession(user);
      if (user.role === 'user') {
        setProfile({ ...defaultProfile, name: user.name, email: user.email });
      }
      navigate(user.role === 'admin' ? '/admin' : '/dashboard', { replace: true });
      return { ok: true };
    } catch (error) {
      return { ok: false, message: error.message };
    }
  }

  async function registerUser({ name, email, password }) {
    const user = await registerAccount({ name, email, password });
    setAuthStartupError('');
    setProfile({ ...defaultProfile, name: user.name, email: user.email });
    setSession(user);
    navigate('/dashboard', { replace: true });
    return { ok: true };
  }

  async function signOut(destination) {
    setAuthMessage('');
    try {
      await logoutAccount();
    } catch (error) {
      setAuthMessage(`Sign out failed: ${error.message}`);
      return;
    }
    setSession(null);
    setModal(false);
    navigate(destination, { replace: true });
  }

  if (authLoading) {
    return <PageTransition><main className="auth-shell"><p role="status">Checking your sign-in…</p></main></PageTransition>;
  }

  if (location.pathname === '/login' || isAdminLoginRoute) {
    if (signedIn) return <Navigate to="/admin" replace />;
    if (signedInUser) return <Navigate to="/dashboard" replace />;
    return <PageTransition><AuthPage initialMode={isAdminLoginRoute ? 'admin' : 'user'} initialError={authStartupError} onLogin={authenticate} onRegister={registerUser} /></PageTransition>;
  }

  // Every product route requires the httpOnly, server-verified session cookie.
  // Browser storage is never used to determine who is authenticated or an admin.
  if (!session) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (isAdminRoute && !signedIn) return <Navigate to="/dashboard" replace />;

  return <>
    <Layout
      isAdmin={isAdminRoute && signedIn}
      isAdminSignedIn={signedIn}
      isUserSignedIn={signedInUser}
      onSignOut={() => signOut('/login')}
      onNewOrder={() => setModal(true)}
      theme={theme}
      onToggleTheme={toggleTheme}
      notifications={notifications}
      onReadNotifications={markNotificationsRead}
      profile={profile}
    >
      {authMessage && <div className="error" role="alert">{authMessage}</div>}
      <PageTransition>
        {isAdminRoute ? <Routes>
          <Route path="/admin" element={<AdminPage orders={orders} fileLinks={fileLinks} onMarkReady={markReady} />} />
          <Route path="/admin/shop" element={<ShopPage orders={orders} onAdvance={advanceOrder} />} />
          <Route path="/admin/history" element={<HistoryPage orders={orders} profile={profile} isAdmin />} />
          <Route path="/admin/reports" element={<ReportsPage orders={orders} isAdmin />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes> : <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard orders={orders} onNewOrder={() => setModal(true)} />} />
          <Route path="/orders" element={<OrdersPage orders={orders} />} />
          <Route path="/history" element={<HistoryPage orders={orders} profile={profile} />} />
          <Route path="/shop" element={<Navigate to="/dashboard" replace />} />
          <Route path="/reports" element={<ReportsPage orders={orders} />} />
          <Route path="/settings" element={<SettingsPage profile={profile} onSaveProfile={setProfile} onReset={resetDemoData} onSignOut={() => signOut('/login')} />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/how-it-works" element={<HowItWorksPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>}
      </PageTransition>
    </Layout>
    {modal && <OrderModal close={() => setModal(false)} submit={newOrder} />}
  </>;
}
