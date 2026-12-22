import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Footer } from './components/Footer';
import { LoginPage } from './pages/LoginPage';
import { CommandCenterModal } from './components/CommandCenterModal';
import { DemoBookingModal } from './components/DemoBookingModal';
import { API_BASE_URL } from './config/api';
import { SEOHead } from './components/SEOHead';
import { Chatbot } from './components/Chatbot';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { Analytics } from '@vercel/analytics/react';
import { UserProfile, DeliveryUser } from './types';

const PlatformPage = React.lazy(() => import('./pages/PlatformPage').then(m => ({ default: m.PlatformPage })));
const CommandCenterPage = React.lazy(() => import('./pages/CommandCenterPage').then(m => ({ default: m.CommandCenterPage })));
const GcsPage = React.lazy(() => import('./pages/GcsPage').then(m => ({ default: m.GcsPage })));
const DownloadsPage = React.lazy(() => import('./pages/DownloadsPage').then(m => ({ default: m.DownloadsPage })));
const VersionsPage = React.lazy(() => import('./pages/VersionsPage').then(m => ({ default: m.VersionsPage })));
const TrackOrderPage = React.lazy(() => import('./pages/TrackOrderPage').then(m => ({ default: m.TrackOrderPage })));
const DroneDispatchModule = React.lazy(() => import('./pages/DroneDispatchModule').then(m => ({ default: m.DroneDispatchModule })));
const ProfilePage = React.lazy(() => import('./pages/ProfilePage').then(m => ({ default: m.ProfilePage })));
const SupportPage = React.lazy(() => import('./pages/SupportPage').then(m => ({ default: m.SupportPage })));
const DocsPage = React.lazy(() => import('./pages/DocsPage').then(m => ({ default: m.DocsPage })));
const CompanyPage = React.lazy(() => import('./pages/CompanyPage').then(m => ({ default: m.CompanyPage })));
const FeedbackPage = React.lazy(() => import('./pages/FeedbackPage').then(m => ({ default: m.FeedbackPage })));
const LegalPage = React.lazy(() => import('./pages/LegalPage').then(m => ({ default: m.LegalPage })));
const AdminDashboardPage = React.lazy(() => import('./pages/AdminDashboardPage').then(m => ({ default: m.AdminDashboardPage })));
const FleetManagerPage = React.lazy(() => import('./pages/FleetManagerPage').then(m => ({ default: m.FleetManagerPage })));
const SupportDeskPage = React.lazy(() => import('./pages/SupportDeskPage').then(m => ({ default: m.SupportDeskPage })));
const StorePage = React.lazy(() => import('./pages/StorePage').then(m => ({ default: m.StorePage })));
const NotFoundPage = React.lazy(() => import('./pages/NotFoundPage').then(m => ({ default: m.NotFoundPage })));
const DeliveryTrackingModule = React.lazy(() => import('./pages/DeliveryTrackingModule').then(m => ({ default: m.DeliveryTrackingModule })));
const DeliveryAppPage = React.lazy(() => import('./pages/DeliveryAppPage').then(m => ({ default: m.DeliveryAppPage })));
const PublicDroneQRPage = React.lazy(() => import('./pages/PublicDroneQRPage').then(m => ({ default: m.PublicDroneQRPage })));

type Page = 'home' | 'platform' | 'command-center' | 'gcs' | 'downloads' | 'versions' | 'track' | 'dispatch' | 'drone-dispatch' | 'delivery-tracking' | 'delivery-app' | 'drone' | 'login' | 'profile' | 'orders' | 'support' | 'docs' | 'company' | 'feedback' | 'legal' | 'admin' | 'fleet' | 'support-desk' | 'shop' | 'store' | 'cart' | '404';

const getInitialPage = (): Page => {
  if (typeof window === 'undefined') return 'home';
  const p = window.location.pathname;
  if (p.includes('/drone')) return 'drone';
  if (p.includes('/admin')) return 'admin';
  if (p.includes('/fleet')) return 'fleet';
  if (p.includes('/support-desk') || p.includes('/support_desk')) return 'support-desk';
  if (p.includes('/drone-dispatch')) return 'drone-dispatch';
  if (p.includes('/delivery-tracking')) return 'delivery-tracking';
  if (p.includes('/delivery-app') || p.includes('/pilot-app')) return 'delivery-app';
  if (p.includes('/cart')) return 'cart';
  if (p.includes('/shop') || p.includes('/store')) return 'shop';
  if (p.includes('/command-center')) return 'command-center';
  if (p.includes('/platform')) return 'platform';
  if (p.includes('/gcs')) return 'gcs';
  if (p.includes('/downloads')) return 'downloads';
  if (p.includes('/versions') || p.includes('/release-notes') || p.includes('/release_notes')) return 'versions';
  if (p.includes('/order') || p.includes('/track')) return 'track';
  if (p.includes('/dispatch')) return 'dispatch';
  if (p.includes('/login')) return 'login';
  if (p.includes('/orders')) return 'orders';
  if (p.includes('/profile')) return 'profile';
  if (p.includes('/docs') || p.includes('/documentation')) return 'docs';
  if (p.includes('/company')) return 'company';
  if (p.includes('/feedback')) return 'feedback';
  if (p.includes('/legal') || p.includes('/privacy') || p.includes('/terms') || p.includes('/cookies') || p.includes('/refund-policy') || p.includes('/shipping-policy') || p.includes('/grievance') || p.includes('/aup') || p.includes('/acceptable-use') || p.includes('/security-disclosure') || p.includes('/data-protection')) return 'legal';
  if (p.includes('/support') || p.includes('/guide') || p.includes('/fix')) return 'support';
  if (p.includes('/404') || p.includes('/not-found')) return '404';
  if (p === '/' || p === '') return 'home';
  return '404';
};

const isTokenValid = (token: string | null): boolean => {
  if (!token) return false;
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return false;
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
    if (!payload || typeof payload !== 'object') return false;
    if (payload.exp && typeof payload.exp === 'number') {
      const nowInSeconds = Math.floor(Date.now() / 1000);
      if (payload.exp < nowInSeconds) {
        return false;
      }
    }
    return true;
  } catch {
    return false;
  }
};

class PageErrorBoundary extends React.Component<
  { resetKey: string; onGoHome: () => void; children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { resetKey: string; onGoHome: () => void; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error?.message || 'Unexpected rendering error' };
  }

  componentDidUpdate(prevProps: { resetKey: string }) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false, message: '' });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[60vh] flex items-center justify-center px-4 py-16">
          <div className="max-w-md w-full bg-white border border-slate-200 rounded-3xl p-6 text-center shadow-sm space-y-4">
            <h2 className="text-lg font-black text-slate-900">Something went wrong loading this view</h2>
            <p className="text-xs text-slate-500">{this.state.message}</p>
            <div className="flex items-center justify-center gap-2 pt-2">
              <button
                onClick={() => window.location.reload()}
                className="px-4 py-2 rounded-xl bg-[#5a00b8] text-white text-xs font-bold cursor-pointer"
              >
                Reload Page
              </button>
              <button
                onClick={() => {
                  this.setState({ hasError: false, message: '' });
                  this.props.onGoHome();
                }}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
              >
                Go Home
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [deliveryUser, setDeliveryUser] = useState<DeliveryUser | null>(null);
  const [isCommandCenterOpen, setIsCommandCenterOpen] = useState(false);
  const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);
  const [selectedDroneForDemo, setSelectedDroneForDemo] = useState<string | undefined>(undefined);
  const [currentPage, setCurrentPage] = useState<Page>(getInitialPage);

  const [cookieConsent, setCookieConsent] = useState<'all' | 'essential' | null>(() => {
    try {
      const saved = localStorage.getItem('iw_cookie_consent_v1');
      if (saved === 'all' || saved === 'essential') return saved;
    } catch {}
    return null;
  });

  const handleCookieChoice = (choice: 'all' | 'essential') => {
    try {
      localStorage.setItem('iw_cookie_consent_v1', choice);
    } catch {}
    setCookieConsent(choice);
  };

  useEffect(() => {
    const token = localStorage.getItem('iw_delivery_token');
    const userStr = localStorage.getItem('iw_delivery_user');
    if (token && userStr) {
      if (!isTokenValid(token)) {
        console.warn('[auth] Invalid or expired JWT token on application startup. Clearing session.');
        localStorage.removeItem('iw_delivery_token');
        localStorage.removeItem('iw_delivery_user');
        setDeliveryUser(null);
        return;
      }
      try {
        const user = JSON.parse(userStr) as DeliveryUser;
        setDeliveryUser(user);
      } catch {
        localStorage.removeItem('iw_delivery_token');
        localStorage.removeItem('iw_delivery_user');
      }
    }
  }, []);

  useEffect(() => {
    const protectedPages: Page[] = ['admin', 'fleet', 'support-desk', 'dispatch', 'drone-dispatch', 'delivery-tracking', 'shop', 'store', 'cart'];
    if (protectedPages.includes(currentPage)) {
      const token = localStorage.getItem('iw_delivery_token');
      const userStr = localStorage.getItem('iw_delivery_user');
      if (!token || !userStr || !isTokenValid(token)) {
        localStorage.removeItem('iw_delivery_token');
        localStorage.removeItem('iw_delivery_user');
        setDeliveryUser(null);
        setCurrentPage('login');
        window.history.pushState({}, '', '/login');
        return;
      }
      try {
        const user = JSON.parse(userStr) as DeliveryUser;
        const role = user.role;

        const routeToDesk = (targetPage: Page, path: string) => {
          setCurrentPage(targetPage);
          window.history.pushState({}, '', path);
        };

        const getAuthorizedFallback = (r?: string): { page: Page; path: string } => {
          switch (r) {
            case 'admin':
              return { page: 'admin', path: '/admin' };
            case 'fleet_manager':
              return { page: 'fleet', path: '/fleet' };
            case 'dispatcher':
              return { page: 'dispatch', path: '/dispatch' };
            case 'support':
              return { page: 'support-desk', path: '/support-desk' };
            case 'delivery_partner':
            case 'delivery':
            case 'pilot':
              return { page: 'delivery-app', path: '/delivery-app' };
            default:
              return { page: 'shop', path: '/store' };
          }
        };

        const fallback = getAuthorizedFallback(role);

        if (currentPage === 'admin' && role !== 'admin') {
          routeToDesk(fallback.page, fallback.path);
        } else if (currentPage === 'delivery-tracking' && !['admin', 'dispatcher', 'fleet_manager'].includes(role)) {
          routeToDesk(fallback.page, fallback.path);
        } else if ((currentPage === 'dispatch' || currentPage === 'drone-dispatch') && !['dispatcher', 'admin', 'fleet_manager'].includes(role)) {
          routeToDesk(fallback.page, fallback.path);
        } else if (currentPage === 'fleet' && !['fleet_manager', 'admin'].includes(role)) {
          routeToDesk(fallback.page, fallback.path);
        } else if (currentPage === 'delivery-app' && !['delivery', 'pilot', 'delivery_partner'].includes(role)) {
          routeToDesk(fallback.page, fallback.path);
        } else if (currentPage === 'support-desk' && !['support', 'admin', 'fleet_manager'].includes(role)) {
          routeToDesk(fallback.page, fallback.path);
        }
      } catch {
        setCurrentPage('login');
        window.history.pushState({}, '', '/login');
      }
    }
  }, [currentPage, deliveryUser]);

  useEffect(() => {
    const handlePopState = () => setCurrentPage(getInitialPage());
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('iw_token');
    if (token) {
      fetch('/api/auth/me', { headers: { Authorization: `Bearer ${token}` } })
        .then(res => res.ok ? res.json() : null)
        .then(data => { if (data?.user) setCurrentUser(data.user); })
        .catch(() => localStorage.removeItem('iw_token'));
    }
  }, []);

  const handleNavigate = (page: string) => {
    if (page === 'store' || page === 'shop' || page === 'cart') {
      const token = localStorage.getItem('iw_delivery_token');
      const userStr = localStorage.getItem('iw_delivery_user');
      if (!token || !userStr || !deliveryUser) {
        setCurrentPage('login');
        window.history.pushState({}, '', '/login');
        return;
      }
      setCurrentPage(page as Page);
      return;
    }
    setCurrentPage(page as Page);
  };

  const handleDeliveryLogin = (user: DeliveryUser, token: string) => {
    setDeliveryUser(user);
    localStorage.setItem('iw_delivery_token', token);
    localStorage.setItem('iw_delivery_user', JSON.stringify(user));
  };

  const handleDeliveryLogout = () => {
    setDeliveryUser(null);
    localStorage.removeItem('iw_delivery_token');
    localStorage.removeItem('iw_delivery_user');
    const protectedPages: Page[] = ['admin', 'fleet', 'support-desk', 'dispatch', 'drone-dispatch', 'delivery-tracking', 'shop', 'store'];
    if (protectedPages.includes(currentPage)) {
      setCurrentPage('login');
      window.history.pushState({}, '', '/login');
    }
  };

  const handleLoginSuccess = (user: UserProfile, token: string) => {
    setCurrentUser(user);
    localStorage.setItem('iw_token', token);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('iw_token');
  };

  const handleOpenDemoBooking = (droneName?: string) => {
    setSelectedDroneForDemo(droneName);
    setIsDemoModalOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f7f4fb] text-[#171222] font-sans antialiased w-full max-w-full">
      <SEOHead currentPage={currentPage} />
      {currentPage !== 'login' && (
        <Header
          currentUser={deliveryUser}
          onOpenCommandCenter={() => setIsCommandCenterOpen(true)}
          onOpenDemoBooking={() => handleOpenDemoBooking()}
          onNavigate={handleNavigate}
          onOpenAuth={() => { handleNavigate('login'); window.history.pushState({}, '', '/login'); }}
          onLogout={handleDeliveryLogout}
        />
      )}

      <main className="flex-1 w-full max-w-full min-w-0">
        <PageErrorBoundary resetKey={currentPage} onGoHome={() => { handleNavigate('home'); window.history.pushState({}, '', '/'); }}>
        <React.Suspense fallback={
          <div className="min-h-[70vh] flex flex-col items-center justify-center gap-3">
            <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest">Loading Module...</p>
          </div>
        }>
          {currentPage === 'drone' ? (
            <PublicDroneQRPage onNavigate={handleNavigate} />
          ) : currentPage === 'login' ? (
            <LoginPage onNavigate={handleNavigate} onSuccess={handleDeliveryLogin} />
          ) : currentPage === 'admin' ? (
            <AdminDashboardPage currentUser={deliveryUser} onUpdateUser={setDeliveryUser} onNavigate={handleNavigate} onLogout={handleDeliveryLogout} />
          ) : currentPage === 'fleet' ? (
            <FleetManagerPage currentUser={deliveryUser} onNavigate={handleNavigate} onLogout={handleDeliveryLogout} />
          ) : currentPage === 'support-desk' ? (
            <SupportDeskPage currentUser={deliveryUser} onNavigate={handleNavigate} onLogout={handleDeliveryLogout} />
          ) : (currentPage === 'shop' || currentPage === 'store' || currentPage === 'cart') ? (
            <StorePage key={currentPage + (typeof window !== 'undefined' ? window.location.pathname : '')} currentUser={deliveryUser} onNavigate={handleNavigate} />
          ) : currentPage === 'profile' ? (
            <ProfilePage onNavigate={handleNavigate} currentUser={deliveryUser} onUpdateUser={setDeliveryUser} />
          ) : currentPage === 'orders' ? (
            <ProfilePage onNavigate={handleNavigate} currentUser={deliveryUser} onUpdateUser={setDeliveryUser} initialTab="orders" />
          ) : currentPage === 'platform' ? (
            <PlatformPage onOpenCommandCenter={() => setIsCommandCenterOpen(true)} onOpenDemoBooking={() => handleOpenDemoBooking()} />
          ) : currentPage === 'command-center' ? (
            <CommandCenterPage onNavigate={handleNavigate} onOpenCommandCenter={() => setIsCommandCenterOpen(true)} onOpenDemoBooking={() => handleOpenDemoBooking()} />
          ) : currentPage === 'gcs' ? (
            <GcsPage onNavigate={handleNavigate} onOpenCommandCenter={() => setIsCommandCenterOpen(true)} onOpenDemoBooking={() => handleOpenDemoBooking()} />
          ) : currentPage === 'downloads' ? (
            <DownloadsPage onNavigate={handleNavigate} onOpenCommandCenter={() => setIsCommandCenterOpen(true)} onOpenDemoBooking={() => handleOpenDemoBooking()} />
          ) : currentPage === 'versions' ? (
            <VersionsPage onNavigate={handleNavigate} onOpenDemoBooking={() => handleOpenDemoBooking()} />
          ) : currentPage === 'track' ? (
            <TrackOrderPage onNavigate={handleNavigate} />
          ) : (currentPage === 'dispatch' || currentPage === 'drone-dispatch') ? (
            <DroneDispatchModule
              currentUser={deliveryUser}
              onNavigate={handleNavigate}
              onLogout={handleDeliveryLogout}
            />
          ) : currentPage === 'delivery-tracking' ? (
            <div className="min-h-screen bg-[#f8fafc] text-slate-900 pt-28 sm:pt-32 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
              <DeliveryTrackingModule currentUser={deliveryUser} onNavigate={handleNavigate} />
            </div>
          ) : currentPage === 'delivery-app' ? (
            <DeliveryAppPage
              user={deliveryUser}
              onLogout={handleDeliveryLogout}
              onNavigate={handleNavigate}
            />
          ) : currentPage === 'support' ? (
            <SupportPage onNavigate={handleNavigate} currentUser={deliveryUser} />
          ) : currentPage === 'docs' ? (
            <DocsPage onNavigate={handleNavigate} onOpenCommandCenter={() => setIsCommandCenterOpen(true)} onOpenDemoBooking={() => handleOpenDemoBooking()} />
          ) : currentPage === 'company' ? (
            <CompanyPage onNavigate={handleNavigate} onOpenCommandCenter={() => setIsCommandCenterOpen(true)} onOpenDemoBooking={() => handleOpenDemoBooking()} />
          ) : currentPage === 'feedback' ? (
            <FeedbackPage onNavigate={handleNavigate} currentUser={deliveryUser} />
          ) : currentPage === 'legal' ? (
            <LegalPage
              onNavigate={handleNavigate}
              section={
                window.location.hash.replace('#', '') ||
                (window.location.pathname.includes('/privacy')
                  ? 'privacy'
                  : window.location.pathname.includes('/terms')
                    ? 'terms'
                    : window.location.pathname.includes('/cookies')
                      ? 'cookies'
                      : window.location.pathname.includes('/refund') || window.location.pathname.includes('/shipping')
                        ? 'refund-shipping'
                        : window.location.pathname.includes('/grievance')
                          ? 'grievance'
                          : (window.location.pathname.includes('/aup') || window.location.pathname.includes('/acceptable-use'))
                            ? 'aup-ai'
                            : undefined)
              }
            />
          ) : currentPage === '404' ? (
            <NotFoundPage onNavigate={handleNavigate} />
          ) : (
            <>
              <Hero currentUser={deliveryUser} onOpenCommandCenter={() => setIsCommandCenterOpen(true)} onOpenDemoBooking={() => handleOpenDemoBooking()} onNavigate={handleNavigate} />
            </>
          )}
        </React.Suspense>
        </PageErrorBoundary>
      </main>

      {currentPage !== 'login' && (
        <Footer onNavigate={handleNavigate} currentUser={deliveryUser} />
      )}

      <CommandCenterModal isOpen={isCommandCenterOpen} onClose={() => setIsCommandCenterOpen(false)} currentUser={currentUser} onLoginSuccess={handleLoginSuccess} onLogout={handleLogout} />
      <DemoBookingModal isOpen={isDemoModalOpen} onClose={() => setIsDemoModalOpen(false)} preselectedDrone={selectedDroneForDemo} />

      {cookieConsent === null && (
        <div className="fixed bottom-4 left-4 right-4 sm:right-auto sm:max-w-md z-[110] bg-slate-900/95 backdrop-blur-md text-white border border-white/15 rounded-2xl p-4 shadow-2xl">
          <p className="text-xs font-bold text-white">Cookies &amp; Privacy Notice (DPDP Act 2023)</p>
          <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
            We use essential session storage for login/order tracking and optional analytics to improve performance.{' '}
            <a
              href="/legal#cookies"
              onClick={(e) => {
                e.preventDefault();
                handleNavigate('legal');
                window.history.pushState({}, '', '/legal#cookies');
              }}
              className="text-purple-300 underline hover:text-white font-semibold"
            >
              Read Cookie &amp; Privacy Policy
            </a>
          </p>
          <div className="flex items-center gap-2 mt-3">
            <button
              onClick={() => handleCookieChoice('all')}
              className="px-3.5 py-1.5 rounded-xl bg-[#5a00b8] hover:bg-[#480094] text-white text-[11px] font-bold cursor-pointer"
            >
              Accept All
            </button>
            <button
              onClick={() => handleCookieChoice('essential')}
              className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 text-[11px] font-bold cursor-pointer"
            >
              Essential Only
            </button>
          </div>
        </div>
      )}
      <Chatbot onNavigate={handleNavigate} />
      <SpeedInsights />
      <Analytics />
    </div>
  );
};

export default App;
