import React, { useState, useEffect, Suspense, lazy, memo, useCallback } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import { Stethoscope, Activity, Database, LayoutDashboard, Layers, LogOut, Video, Menu, X, Sun, Moon, HelpCircle, Loader2, PieChart } from 'lucide-react';
import Preloader from './components/Preloader';
import API_BASE_URL from './api';
import "./index.css";
import "./App.css";

// Route chunk loaders shared by lazy() and hover-prefetching for instant navigation
const routeLoaders = {
  '/login': () => import('./pages/Login'),
  '/signup': () => import('./pages/Signup'),
  '/': () => import('./pages/Dashboard'),
  '/analytics': () => import('./pages/Analytics'),
  '/consult': () => import('./pages/Consult'),
  '/scanner': () => import('./pages/Scanner'),
  '/triage': () => import('./pages/Triage'),
  '/database': () => import('./pages/PatientDatabase'),
  '/help': () => import('./pages/Help'),
};

const Login = lazy(routeLoaders['/login']);
const Signup = lazy(routeLoaders['/signup']);
const Scanner = lazy(routeLoaders['/scanner']);
const PatientDatabase = lazy(routeLoaders['/database']);
const Dashboard = lazy(routeLoaders['/']);
const Triage = lazy(routeLoaders['/triage']);
const Consult = lazy(routeLoaders['/consult']);
const Help = lazy(routeLoaders['/help']);
const Analytics = lazy(routeLoaders['/analytics']);

function getNavItems(username) {
  const items = [
    { to: '/', label: 'Dashboard', mobileLabel: 'Admin Dashboard', icon: LayoutDashboard },
    { to: '/analytics', label: 'Analytics', mobileLabel: 'Analytics & Insights', icon: PieChart },
    { to: '/consult', label: 'TeleConsult', mobileLabel: 'AI TeleConsult', icon: Video },
    { to: '/scanner', label: 'Imaging', mobileLabel: 'Clinical Imaging', icon: Activity },
  ];
  if (username === 'admin') {
    items.push({ to: '/triage', label: 'Workflow', mobileLabel: 'Clinical Workflow', icon: Layers });
  }
  items.push(
    { to: '/database', label: 'Records', mobileLabel: 'Patient Records', icon: Database },
    { to: '/help', label: 'Help', mobileLabel: 'About & Help', icon: HelpCircle, isHelp: true }
  );
  return items;
}

const DesktopNavbar = memo(function DesktopNavbar({ setAuth, isLightMode, toggleTheme }) {
  const location = useLocation();
  const username = sessionStorage.getItem("username");
  const navItems = getNavItems(username);

  const handleLogout = useCallback(() => {
    sessionStorage.clear();
    setAuth(false);
  }, [setAuth]);

  return (
    <header className="desktop-navbar" aria-label="Primary Navigation">
      <div className="desktop-navbar-inner">
        <Link to="/" className="dnav-brand" onMouseEnter={() => routeLoaders['/']()}>
          <div className="dnav-logo-badge">
            <Stethoscope size={18} color="var(--accent-cyan)" />
          </div>
          <div className="dnav-brand-text">
            <span className="dnav-title">Med-AI</span>
            <span className="dnav-tag">CDSS</span>
          </div>
        </Link>

        <nav className="dnav-dock">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                onMouseEnter={() => routeLoaders[item.to]?.()}
                onFocus={() => routeLoaders[item.to]?.()}
                className={`dnav-link ${active ? 'active' : ''}`}
              >
                <Icon size={16} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="dnav-actions">
          <div className="dnav-user-pill" title={`Signed in as ${username || 'Clinician'}`}>
            <span className="dnav-status-dot" />
            <span>{username === 'admin' ? 'Admin' : (username || 'Clinician')}</span>
          </div>

          <button
            type="button"
            className="dnav-icon-btn"
            onClick={toggleTheme}
            title={isLightMode ? "Switch to Dark Mode" : "Switch to Light Mode"}
            aria-label="Toggle Theme"
          >
            {isLightMode ? <Moon size={17} /> : <Sun size={17} />}
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="dnav-logout-btn"
            title="Secure Logout"
          >
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
});

const NavLinks = memo(function NavLinks({ setAuth, isOpen, setIsOpen }) {
  const location = useLocation();
  const isActive = (path) => location.pathname === path ? 'active' : '';
  const username = sessionStorage.getItem("username");
  const navItems = getNavItems(username);

  const handleLogout = () => {
    sessionStorage.clear();
    setAuth(false);
  };

  const handleNavClick = () => {
    if (window.innerWidth <= 900) {
      setIsOpen(false);
    }
  };

  return (
    <>
      {isOpen && <div className="sidebar-overlay" onClick={() => setIsOpen(false)}></div>}
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="logo" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Stethoscope color="var(--accent-cyan)" />
            <h2>Med-AI</h2>
          </div>
          <button className="mobile-close-btn" onClick={() => setIsOpen(false)}>
            <X size={24} color="var(--text-primary)" />
          </button>
        </div>
        <div className="nav-links">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={handleNavClick}
                className={`nav-item ${isActive(item.to)}`}
                style={item.isHelp ? { color: 'var(--accent-cyan)' } : undefined}
              >
                <Icon size={18} /> {item.mobileLabel}
              </Link>
            );
          })}
        </div>
        <div style={{ marginTop: 'auto', paddingTop: '20px', borderTop: '1px solid var(--border-color)' }}>
          <button onClick={handleLogout} className="nav-item" style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '16px', cursor: 'pointer', color: 'var(--danger)', background: 'rgba(255,82,82,0.05)' }}>
            <LogOut size={18} /> Secure Logout
          </button>
        </div>
      </aside>
    </>
  );
});

function AppContent() {
  const [isAppLoading, setIsAppLoading] = useState(() => {
    // Skip preloader on mobile devices (width <= 900px) for instant load
    return window.innerWidth > 900;
  });
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return sessionStorage.getItem("isAuthenticated") === "true";
  });
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isLightMode, setIsLightMode] = useState(
    document.documentElement.getAttribute('data-theme') === 'light'
  );
  const location = useLocation();

  useEffect(() => {
    // 1. Warm up backend in the background (non-blocking cold-start mitigation)
    console.log("🚀 Warming up neural core in background...");
    fetch(`${API_BASE_URL}/api/ping`)
      .then(res => {
        if (res.ok) console.log("✅ Neural core online!");
      })
      .catch(e => {
        console.warn("⚠️ Neural core background warm-up failed or timed out.");
      });
    
    // 2. Hide preloader after a fixed branding delay (1.5 seconds) on desktop only
    if (window.innerWidth > 900) {
      const timer = setTimeout(() => {
        setIsAppLoading(false);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setIsLightMode(prev => {
      const newMode = !prev;
      document.documentElement.setAttribute('data-theme', newMode ? 'light' : 'dark');
      return newMode;
    });
  }, []);

  // Determine if the current page is an authentication page
  const isAuthPage = location.pathname === '/login' || location.pathname === '/signup';

  return (
    <>
      {isAppLoading && <Preloader />}
      <div className="app-container" style={{ display: isAppLoading ? 'none' : 'flex' }}>
        {/* Desktop Top Navbar (> 900px) & Mobile Drawer (<= 900px) */}
      {!isAuthPage && isAuthenticated && (
        <>
          <DesktopNavbar setAuth={setIsAuthenticated} isLightMode={isLightMode} toggleTheme={toggleTheme} />
          <NavLinks setAuth={setIsAuthenticated} isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
        </>
      )}

      <main className={isAuthPage ? "auth-main" : "main-content"}>
        {!isAuthPage && isAuthenticated && (
          <div className="top-bar">
            <button className="mobile-menu-btn" onClick={() => setIsSidebarOpen(true)}>
              <Menu size={24} />
            </button>
            <button 
              className="theme-toggle-btn" 
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                toggleTheme();
              }} 
              title="Toggle Theme"
            >
              {isLightMode ? <Moon size={20} /> : <Sun size={20} />}
            </button>
          </div>
        )}
        
        <Suspense fallback={
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', width: '100%', background: 'var(--bg-primary)' }}>
            <div style={{ textAlign: 'center' }}>
              <Loader2 className="spin-anim" size={40} color="var(--accent-cyan)" />
              <p style={{ marginTop: '16px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Synchronizing Neural Pathways...</p>
            </div>
          </div>
        }>
          <Routes>
            {/* Public Auth Routes */}
            <Route path="/login" element={!isAuthenticated ? <Login setAuth={setIsAuthenticated} /> : <Navigate to="/" />} />
            <Route path="/signup" element={!isAuthenticated ? <Signup setAuth={setIsAuthenticated} /> : <Navigate to="/" />} />

            {/* Protected Routes - Redirect to Login if not authenticated */}
            <Route path="/" element={isAuthenticated ? <Dashboard /> : <Navigate to="/login" />} />
            <Route path="/analytics" element={isAuthenticated ? <Analytics /> : <Navigate to="/login" />} />
            <Route path="/consult" element={isAuthenticated ? <Consult /> : <Navigate to="/login" />} />
            <Route path="/scanner" element={isAuthenticated ? <Scanner /> : <Navigate to="/login" />} />
            <Route 
              path="/triage" 
              element={
                isAuthenticated && sessionStorage.getItem("username") === 'admin' 
                  ? <Triage /> 
                  : <Navigate to="/" />
              } 
            />
            <Route path="/database" element={isAuthenticated ? <PatientDatabase /> : <Navigate to="/login" />} />
            <Route path="/help" element={isAuthenticated ? <Help /> : <Navigate to="/login" />} />

            {/* Catch-all redirect */}
            <Route path="*" element={<Navigate to={isAuthenticated ? "/" : "/login"} />} />
          </Routes>
        </Suspense>

        {!isAuthPage && location.pathname !== '/help' && (
          <footer className="global-footer">
            © 2026 Med-AI Laboratory | Lead Architect: Utkarsh Srivastav
          </footer>
        )}
      </main>
    </div>
    </>
  );
}

export default function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}