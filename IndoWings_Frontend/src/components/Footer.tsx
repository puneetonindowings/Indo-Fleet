import React from 'react';
import { ArrowRight, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { DeliveryUser } from '../types';

interface FooterProps {
  currentUser?: DeliveryUser | null;
  onNavigate?: (page: string) => void;
  onOpenFeedback?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, currentUser }) => {
  const navTo = (page: string, url: string, hash?: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    if (onNavigate) onNavigate(page);
    window.history.pushState({}, '', hash ? `${url}#${hash}` : url);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const rolePortal = (() => {
    if (!currentUser) return { label: 'Operations Login', page: 'login', url: '/login' };
    if (currentUser.role === 'admin') return { label: 'Admin Console', page: 'admin', url: '/admin' };
    if (currentUser.role === 'dispatcher') return { label: 'Dispatch Desk', page: 'drone-dispatch', url: '/drone-dispatch' };
    if (currentUser.role === 'fleet_manager') return { label: 'Fleet Manager', page: 'fleet', url: '/fleet' };
    if (currentUser.role === 'support') return { label: 'Support Desk', page: 'support-desk', url: '/support-desk' };
    return { label: 'My Consignments', page: 'track', url: '/track' };
  })();

  return (
    <footer className="relative bg-[#110d1b] text-slate-300 overflow-hidden border-t border-white/10">
      {/* Unified Seamless Background — continuous gradient & dot-matrix across the entire footer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_95%_85%_at_50%_100%,#2b1254_0%,#19102b_48%,#110d1b_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.11) 1px, transparent 1px)',
          backgroundSize: '14px 14px',
        }}
      />

      {/* Upper Content */}
      <div className="relative z-10">
        {/* Subtle left IndoFleet aerodynamic mark watermark */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-full max-w-[540px] overflow-hidden opacity-45"
        >
          <svg
            viewBox="0 0 60 32"
            className="h-full w-full -translate-x-10 scale-110 text-white/[0.03]"
            fill="currentColor"
            preserveAspectRatio="xMinYMid slice"
          >
            <path d="M55.862,7.511,50.919,22.646c-.949,2.9-2,7.6-9.565,7.6H5.81c-2.736,0-7.343-1.618-5.307-7.6L4.6,10.607c.243-.712.9-2.551,2.893-2.552l4.017,0c1.623.083,2.231.58,1.693,2.591L8.783,23.76c-.715,2.876,1.31,4.138,3.925,4.138H40.464c3.3,0,5.224-2.23,5.988-5.094l4.687-14c1.544-4.612-.893-6.312-5.21-6.312H24.086C21.6,2.491,16.361.129,19.238.125,27.956.112,38.8.133,47.513.127c8.612-.006,9.225,4.7,8.348,7.384Z" />
          </svg>
        </div>

        <div className="relative max-w-7xl mx-auto px-6 sm:px-8 lg:px-10 pt-14 pb-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10">
            {/* Left Brand + Headline + Primary CTA */}
            <div className="lg:col-span-5 flex flex-col justify-between">
              <div>
                <a
                  href="/"
                  onClick={navTo('home', '/')}
                  className="inline-flex items-center group"
                >
                  <img
                    src="/indofleet-logo-white.svg"
                    alt="IndoFleet"
                    className="h-9 w-auto object-contain transition-transform duration-200 group-hover:scale-[1.02]"
                  />
                </a>

                <h2 className="mt-8 text-3xl sm:text-4xl font-semibold tracking-tight text-white leading-[1.15] max-w-sm">
                  Smart Drone Fleet. Live Road Tracking.
                </h2>
                <p className="mt-3 text-sm text-slate-400 max-w-sm leading-relaxed">
                  Drone order dispatch, QR drone checks, multi-driver handover &amp; live GPS tracking across India.
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <a
                    href="/store"
                    onClick={navTo('shop', '/store')}
                    className="inline-flex items-center gap-2 rounded-full bg-[#3b0080] hover:bg-[#4b00a3] text-white px-5 py-2.5 text-sm font-semibold transition-colors shadow-md shadow-black/30 border border-white/10"
                  >
                    Book Drones
                    <ArrowRight className="w-4 h-4 text-slate-200" />
                  </a>
                  <a
                    href={rolePortal.url}
                    onClick={navTo(rolePortal.page, rolePortal.url)}
                    className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] text-slate-200 px-4 py-2.5 text-sm font-medium hover:bg-white/10 hover:text-white transition-colors"
                  >
                    {rolePortal.label}
                  </a>
                </div>
              </div>

              <div className="mt-10 flex items-center gap-2.5 text-xs text-slate-400">
                <span className="inline-flex h-2 w-2 rounded-full bg-emerald-400/90" />
                <span>A-21, Sector 60, Noida, UP 201301 &bull; 24/7 Mission Control Active</span>
              </div>
            </div>

            {/* Right 2x3 Structured Link Grid */}
            <div className="lg:col-span-7">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-8 gap-y-10">
                {/* 1. Platform */}
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">
                    Platform
                  </h3>
                  <ul className="space-y-2.5 text-sm text-slate-400">
                    <li>
                      <a href="/" onClick={navTo('home', '/')} className="hover:text-white transition-colors">
                        Home Overview
                      </a>
                    </li>
                    <li>
                      <a href="/store" onClick={navTo('shop', '/store')} className="hover:text-white transition-colors">
                        Drone Catalog
                      </a>
                    </li>
                    <li>
                      <a href="/track" onClick={navTo('track', '/track')} className="hover:text-white transition-colors">
                        Live Tracking
                      </a>
                    </li>
                    <li>
                      <a href="/delivery-app" onClick={navTo('delivery-app', '/delivery-app')} className="hover:text-white transition-colors">
                        Pilot Android App
                      </a>
                    </li>
                  </ul>
                </div>

                {/* 2. Operations */}
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">
                    Operations
                  </h3>
                  <ul className="space-y-2.5 text-sm text-slate-400">
                    <li>
                      <a href="/drone-dispatch" onClick={navTo('drone-dispatch', '/drone-dispatch')} className="hover:text-white transition-colors">
                        Dispatch Control
                      </a>
                    </li>
                    <li>
                      <a href="/fleet" onClick={navTo('fleet', '/fleet')} className="hover:text-white transition-colors">
                        Fleet &amp; QC Hub
                      </a>
                    </li>
                    <li>
                      <a href="/admin" onClick={navTo('admin', '/admin')} className="hover:text-white transition-colors">
                        Admin Console
                      </a>
                    </li>
                    <li>
                      <a href="/support-desk" onClick={navTo('support-desk', '/support-desk')} className="hover:text-white transition-colors">
                        Support Desk
                      </a>
                    </li>
                  </ul>
                </div>

                {/* 3. Resources */}
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">
                    Resources
                  </h3>
                  <ul className="space-y-2.5 text-sm text-slate-400">
                    <li>
                      <a href="/docs" onClick={navTo('docs', '/docs')} className="hover:text-white transition-colors">
                        API &amp; Ops Docs
                      </a>
                    </li>
                    <li>
                      <a href="/support" onClick={navTo('support', '/support')} className="hover:text-white transition-colors">
                        Help Center
                      </a>
                    </li>
                    <li>
                      <a href="/login" onClick={navTo('login', '/login')} className="hover:text-white transition-colors">
                        Staff Sign In
                      </a>
                    </li>
                    <li>
                      <a href="/legal#aup-ai" onClick={navTo('legal', '/legal', 'aup-ai')} className="hover:text-white transition-colors">
                        AI &amp; Acceptable Use
                      </a>
                    </li>
                  </ul>
                </div>

                {/* 4. Capabilities */}
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">
                    Capabilities
                  </h3>
                  <ul className="space-y-2.5 text-sm text-slate-400">
                    <li>
                      <a href="/fleet" onClick={navTo('fleet', '/fleet')} className="hover:text-white transition-colors">
                        QR Drone Check
                      </a>
                    </li>
                    <li>
                      <a href="/drone-dispatch" onClick={navTo('drone-dispatch', '/drone-dispatch')} className="hover:text-white transition-colors">
                        Multi-Truck Split
                      </a>
                    </li>
                    <li>
                      <a href="/track" onClick={navTo('track', '/track')} className="hover:text-white transition-colors">
                        Email OTP Handover
                      </a>
                    </li>
                    <li>
                      <a href="/admin" onClick={navTo('admin', '/admin')} className="hover:text-white transition-colors">
                        Live SOS Alerts
                      </a>
                    </li>
                  </ul>
                </div>

                {/* 5. Legal & Compliance */}
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">
                    Legal
                  </h3>
                  <ul className="space-y-2.5 text-sm text-slate-400">
                    <li>
                      <a href="/legal#privacy" onClick={navTo('legal', '/legal', 'privacy')} className="hover:text-white transition-colors">
                        Privacy Policy
                      </a>
                    </li>
                    <li>
                      <a href="/legal#terms" onClick={navTo('legal', '/legal', 'terms')} className="hover:text-white transition-colors">
                        Terms &amp; Conditions
                      </a>
                    </li>
                    <li>
                      <a href="/legal#cookies" onClick={navTo('legal', '/legal', 'cookies')} className="hover:text-white transition-colors">
                        Cookie Notice
                      </a>
                    </li>
                    <li>
                      <a href="/legal#data-protection" onClick={navTo('legal', '/legal', 'data-protection')} className="hover:text-white transition-colors">
                        DPDP Act 2023
                      </a>
                    </li>
                    <li>
                      <a href="/legal#grievance" onClick={navTo('legal', '/legal', 'grievance')} className="hover:text-white transition-colors">
                        Grievance Officer
                      </a>
                    </li>
                  </ul>
                </div>

                {/* 6. Contact */}
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">
                    Contact
                  </h3>
                  <ul className="space-y-2.5 text-sm text-slate-400">
                    <li>
                      <a
                        href="tel:+917669478937"
                        className="inline-flex items-center gap-2 hover:text-white transition-colors"
                      >
                        <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>+91 7669478937</span>
                      </a>
                    </li>
                    <li>
                      <a
                        href="tel:18005727363"
                        className="inline-flex items-center gap-2 hover:text-white transition-colors"
                      >
                        <ShieldCheck className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>1800 572 7363</span>
                      </a>
                    </li>
                    <li>
                      <a
                        href="mailto:connect@indowings.com"
                        className="inline-flex items-center gap-2 hover:text-white transition-colors break-all"
                      >
                        <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>connect@indowings.com</span>
                      </a>
                    </li>
                    <li className="inline-flex items-center gap-2 text-slate-500">
                      <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      <span>A-21, Sector 60, Noida, Gautam Buddha Nagar, Uttar Pradesh 201301</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Copyright & Quick Utility Bar */}
          <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="font-mono tracking-wide text-slate-400">
                &copy; {new Date().getFullYear()} INDOFLEET BY INDOWINGS. ALL RIGHTS RESERVED.
              </span>
              <span className="hidden sm:inline text-white/20">|</span>
              <span>IT Act 2000 &amp; DPDP Compliant</span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href="/legal#grievance"
                onClick={navTo('legal', '/legal', 'grievance')}
                className="px-3 py-1.5 rounded-md border border-white/10 bg-white/[0.03] text-slate-300 hover:text-white hover:border-white/25 transition-colors"
              >
                Grievance Redressal
              </a>
              <a
                href="/delivery-app"
                onClick={navTo('delivery-app', '/delivery-app')}
                className="px-3 py-1.5 rounded-md border border-white/15 bg-[#3b0080]/40 text-slate-200 hover:bg-[#3b0080]/70 hover:text-white transition-colors"
              >
                Pilot APK v1.0 &rarr;
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Merged Giant IndoFleet Display Wordmark — seamless, no dividing line */}
      <div className="relative z-10 pt-2 pb-10 sm:pb-12 w-full select-none flex items-center justify-center">

        {/* Clean Frosted IndoFleet Logo + Wordmark */}
        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-8 flex items-center justify-center gap-3 sm:gap-5">
          <svg
            viewBox="0 0 58 31"
            className="h-[clamp(2.1rem,8vw,6.2rem)] w-auto shrink-0 opacity-85"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M433.185.01h7.072a.541.541,0,0,1,.55.748l-.262.811a1.158,1.158,0,0,1-1.032.749h-7.072a.541.541,0,0,1-.55-.749l.262-.811A1.156,1.156,0,0,1,433.185.01Z"
              transform="translate(-424.348 -0.01)"
              fill="#ef7f1a"
              fillOpacity="0.85"
            />
            <path
              d="M55.862,7.511,50.919,22.646c-.949,2.9-2,7.6-9.565,7.6H5.81c-2.736,0-7.343-1.618-5.307-7.6L4.6,10.607c.243-.712.9-2.551,2.893-2.552l4.017,0c1.623.083,2.231.58,1.693,2.591L8.783,23.76c-.715,2.876,1.31,4.138,3.925,4.138H40.464c3.3,0,5.224-2.23,5.988-5.094l4.687-14c1.544-4.612-.893-6.312-5.21-6.312H24.086C21.6,2.491,16.361.129,19.238.125,27.956.112,38.8.133,47.513.127c8.612-.006,9.225,4.7,8.348,7.384ZM43.655,22.649c-.8,2.719-2.166,4.155-5.542,4.175H30c-2.335,0-3.007-1.492-2.6-2.9l4.323-12.879c.283-.816-1.1-.9-1.4.055L26.014,23.817c-.728,2.389-2,2.954-3.858,3.006H13.845c-2.313,0-2.471-1.895-1.978-3.716L16.317,9.953c.572-1.691,1.243-1.9,2.274-1.9h.769c1.764,0,1.631.981,1.234,2.172L16.527,22.369c-.266.8.1,1.44.831,1.44h1.933A1.528,1.528,0,0,0,20.9,22.568l4.089-12.035c.758-2.231,2.045-2.559,3.375-2.559h4.611c2.19,0,2.058,1.569,1.722,2.56L30.75,22.182c-.309.916.1,1.595.97,1.609l1.712.028c.715.012,1.278-.239,1.659-1.355L38.543,12.35c1.068-3.129,1.623-6.442-2.656-6.442H27.17c-2.487,0-7.625-2.366-4.848-2.366H44.669c3.115,0,4.778,1.962,3.836,4.668l-4.85,14.44Z"
              transform="translate(0.001 -0.118)"
              fill="#ffffff"
              fillOpacity="0.82"
            />
            <path
              d="M363.23,197.13h7.149a.541.541,0,0,1,.55.748l-.262.811a1.158,1.158,0,0,1-1.032.749h-7.149a.541.541,0,0,1-.55-.749l.262-.811A1.156,1.156,0,0,1,363.23,197.13Z"
              transform="translate(-355.608 -193.703)"
              fill="#ef7f1a"
              fillOpacity="0.85"
            />
          </svg>
          <p
            aria-label="IndoFleet"
            className="font-black uppercase tracking-[-0.03em] leading-[0.85] text-[clamp(2.6rem,11.5vw,9.25rem)]"
          >
            <span className="bg-gradient-to-b from-white/90 via-slate-200/80 to-slate-400/55 bg-clip-text text-transparent">
              INDOFLEET
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
};
