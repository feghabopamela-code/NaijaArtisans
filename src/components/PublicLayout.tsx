import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { isSafeExternalUrl } from '../lib/utils';

export function PublicLayout({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { firebaseUser, role, logout } = useAuth();
  const navigate = useNavigate();

  const dashboardPath =
    role === 'admin'
      ? '/admin/dashboard'
      : role === 'artisan'
        ? '/artisan/dashboard'
        : '/customer/dashboard';

  const socialLinks = [
    { label: 'Facebook', url: import.meta.env.VITE_SOCIAL_FACEBOOK },
    { label: 'Instagram', url: import.meta.env.VITE_SOCIAL_INSTAGRAM },
    { label: 'X', url: import.meta.env.VITE_SOCIAL_X },
    { label: 'LinkedIn', url: import.meta.env.VITE_SOCIAL_LINKEDIN },
  ].filter((item) => isSafeExternalUrl(item.url));

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
      isActive ? 'text-navy-900 underline underline-offset-8 decoration-2 decoration-teal-600' : 'text-slate-600 hover:text-navy-900'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Clean single-element brand logo */}
          <Link
            to="/"
            className="flex items-center shrink-0"
            aria-label="NaijaArtisans Home"
          >
            <img
              src="/assets/images/naijaartisans_logo_teal.png"
              alt="NaijaArtisans — Find, Connect, Hire"
              className="h-12 w-auto object-contain"
            />
          </Link>

          {/* Zone 2: Concise single-line navigation links */}
          <nav className="hidden lg:flex items-center gap-6" aria-label="Primary">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/find-artisans" className={navLinkClass}>
              Find Artisans
            </NavLink>
            <NavLink to="/categories" className={navLinkClass}>
              Categories
            </NavLink>
            <NavLink to="/about" className={navLinkClass}>
              About Us
            </NavLink>
            <NavLink to="/contact" className={navLinkClass}>
              Contact
            </NavLink>
          </nav>

          {/* Zone 3: Auth & Primary CTA */}
          <div className="hidden lg:flex items-center gap-4 shrink-0">
            {firebaseUser ? (
              <>
                <button
                  type="button"
                  onClick={() => void logout().then(() => navigate('/'))}
                  className="text-sm font-medium text-slate-600 hover:text-navy-900 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Sign Out
                </button>
                <Link
                  to={dashboardPath}
                  className="px-4 py-2 text-xs font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  My Dashboard
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-sm font-medium text-slate-700 hover:text-navy-900 whitespace-nowrap shrink-0"
                >
                  Login
                </Link>
                <Link
                  to="/register?role=artisan"
                  className="px-4 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Register as an Artisan
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden p-2 text-slate-700 hover:text-navy-900 rounded-lg cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3">
            <nav className="flex flex-col space-y-2.5" aria-label="Mobile Navigation">
              <Link
                to="/"
                onClick={() => setMobileOpen(false)}
                className="text-sm font-medium text-slate-700 py-1.5"
              >
                Home
              </Link>
              <Link
                to="/find-artisans"
                onClick={() => setMobileOpen(false)}
                className="text-sm font-medium text-slate-700 py-1.5"
              >
                Find Artisans
              </Link>
              <Link
                to="/categories"
                onClick={() => setMobileOpen(false)}
                className="text-sm font-medium text-slate-700 py-1.5"
              >
                Categories
              </Link>
              <Link
                to="/about"
                onClick={() => setMobileOpen(false)}
                className="text-sm font-medium text-slate-700 py-1.5"
              >
                About Us
              </Link>
              <Link
                to="/contact"
                onClick={() => setMobileOpen(false)}
                className="text-sm font-medium text-slate-700 py-1.5"
              >
                Contact
              </Link>
            </nav>
            <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
              {firebaseUser ? (
                <>
                  <Link
                    to={dashboardPath}
                    onClick={() => setMobileOpen(false)}
                    className="w-full text-center px-4 py-2.5 text-sm font-semibold text-white bg-navy-900 rounded-lg"
                  >
                    My Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      void logout().then(() => navigate('/'));
                    }}
                    className="w-full px-4 py-2 text-sm font-medium text-slate-700 border border-slate-200 rounded-lg cursor-pointer"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="w-full text-center px-4 py-2 text-sm font-medium text-navy-900 border border-slate-200 rounded-lg"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register?role=artisan"
                    onClick={() => setMobileOpen(false)}
                    className="w-full text-center px-4 py-2.5 text-sm font-semibold text-white bg-teal-600 rounded-lg"
                  >
                    Register as an Artisan
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="bg-navy-950 text-slate-300 border-t border-navy-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <Link
              to="/"
              className="inline-flex items-center bg-white rounded-lg px-3 py-1.5"
              aria-label="NaijaArtisans Home"
            >
              <img
                src="/assets/images/naijaartisans_logo_teal.png"
                alt="NaijaArtisans — Find, Connect, Hire"
                className="h-11 w-auto object-contain"
              />
            </Link>
            <p className="mt-3 text-sm text-slate-400 leading-relaxed">
              Find Skilled Artisans Around You, Anytime, Anywhere. Built for Port Harcourt, Rivers
              State, and expanding across Nigeria.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-3">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/find-artisans" className="hover:text-white transition-colors">
                  Find Artisans
                </Link>
              </li>
              <li>
                <Link to="/categories" className="hover:text-white transition-colors">
                  Service Categories
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  About NaijaArtisans
                </Link>
              </li>
              <li>
                <Link to="/faq" className="hover:text-white transition-colors">
                  Frequently Asked Questions
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-3">For Artisans & Legal</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/register?role=artisan" className="hover:text-white transition-colors">
                  Register as an Artisan
                </Link>
              </li>
              <li>
                <Link to="/register?role=customer" className="hover:text-white transition-colors">
                  Create Customer Account
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white transition-colors">
                  Account Login
                </Link>
              </li>
              <li>
                <Link to="/privacy-policy" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-white transition-colors">
                  Terms &amp; Conditions
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-3">Contact Information</h3>
            <div className="space-y-2 text-sm text-slate-400">
              <p>Port Harcourt, Rivers State, Nigeria</p>
              <p>
                Telephone:{' '}
                <a href="tel:08062721616" className="hover:text-white transition-colors">
                  08062721616
                </a>
              </p>
              <p>Support: support@naijaartisans.ng</p>
              <p>Hours: Mon – Sat, 8:00 AM – 6:00 PM WAT</p>
            </div>
            {socialLinks.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-3">
                {socialLinks.map((s) => (
                  <a
                    key={s.label}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-medium text-teal-400 hover:text-teal-300"
                  >
                    {s.label}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="border-t border-navy-900">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
            <p>&copy; {new Date().getFullYear()} NaijaArtisans. All rights reserved.</p>
            <p>Connecting neighbourhoods with vetted tradespeople across Nigeria.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
