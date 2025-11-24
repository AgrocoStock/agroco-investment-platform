
import React, { useState } from 'react';
import { Leaf, Menu, X, AlertTriangle, LogOut, Shield, ShoppingBag } from 'lucide-react';
import { Dashboard } from './views/Dashboard';
import { AdminDashboard } from './views/AdminDashboard';
import { Home } from './views/Home';
import { Marketplace } from './views/Marketplace';
import { AuthModal } from './components/AuthModal';
import { User, Plan } from './types';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [activeView, setActiveView] = useState<'home' | 'dashboard' | 'admin' | 'marketplace'>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showWarning, setShowWarning] = useState(true);

  const plans: Plan[] = [
    {
      id: 'harvest-plan',
      name: "Harvest Plan",
      minAmount: 25000,
      maxAmount: 99999,
      dailyRate: '2% / 2 Months',
      dailyRateNum: 0.02, // Represents the rate factor for calculation
      description: 'Automated returns of 2% over a 2-month period.',
      features: ['2% Return', 'Duration: 2 Months', 'Min. $25,000', 'Includes 1 Mom Earth NFT']
    },
    {
      id: 'traders-plan',
      name: "Traders Plan",
      minAmount: 100000,
      maxAmount: 599999,
      dailyRate: '2.5% / 2 Months',
      dailyRateNum: 0.025,
      description: 'Enhanced returns of 2.5% over a 2-month period.',
      features: ['2.5% Return', 'Duration: 2 Months', 'Min. $100,000', 'Includes 5 Mom Earth NFTs'],
      recommended: true
    },
    {
      id: 'agroco-farm-plan',
      name: 'Agroco Farm Plan',
      minAmount: 600000,
      dailyRate: '3.5% / 3 Months',
      dailyRateNum: 0.035,
      description: 'Premium returns of 3.5% over a 3-month period.',
      features: ['3.5% Return', 'Duration: 3 Months', 'Min. $600,000', 'Includes 10 Mom Earth NFTs']
    }
  ];

  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser);
    if (loggedInUser.role === 'admin') {
      setActiveView('admin');
    } else {
      setActiveView('dashboard');
    }
  };

  const handleLogout = () => {
    setUser(null);
    setActiveView('home');
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
      {/* Scam Warning Banner */}
      {showWarning && (
        <div className="bg-red-600 text-white py-3 px-4 sticky top-0 z-[60]">
          <div className="container mx-auto flex items-start justify-between">
            <div className="flex items-start space-x-3">
              <AlertTriangle className="flex-shrink-0 mt-0.5" size={20} />
              <div className="text-sm">
                <strong className="font-bold uppercase tracking-wide">⚠️ Educational Demo Warning:</strong> This application is a demonstration of React development capabilities. It simulates a High-Yield Investment Program (HYIP). Real platforms promising high fixed returns are invariably Ponzi schemes. Do not invest real money in such platforms.
              </div>
            </div>
            <button onClick={() => setShowWarning(false)} className="text-white/80 hover:text-white ml-4">
              <X size={20} />
            </button>
          </div>
        </div>
      )}

      {/* Navigation */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 h-20 flex items-center justify-between">
          {/* Logo */}
          <div 
            className="flex items-center space-x-3 cursor-pointer group" 
            onClick={() => setActiveView('home')}
          >
            {/* Custom Logo Recreation */}
            <div className="w-12 h-12 bg-white rounded-full border-[3px] border-yellow-500 flex flex-col items-center justify-center shadow-md relative box-border transition-transform group-hover:scale-105">
               <div className="absolute inset-0 rounded-full border border-yellow-200 opacity-50"></div>
               <Leaf className="text-green-600 fill-green-600 drop-shadow-sm" size={20} strokeWidth={2.5} />
               <span className="text-[9px] font-black text-green-700 leading-none mt-0.5 tracking-tighter drop-shadow-[0_1px_0_rgba(255,255,255,1)]">AGROCO</span>
            </div>
            <span className="text-2xl font-bold text-gray-900 tracking-tight">Agroco</span>
          </div>

          {/* Desktop Menu */}
          <nav className="hidden md:flex items-center space-x-8">
            <button 
              onClick={() => setActiveView('home')}
              className={`text-sm font-medium transition hover:text-green-600 ${activeView === 'home' ? 'text-green-600' : 'text-gray-600'}`}
            >
              Home
            </button>
            
            {/* Show Plans only if not logged in or standard user */}
            {(!user || user.role !== 'admin') && (
              <a href="#plans" className="text-sm font-medium text-gray-600 hover:text-green-600 transition">
                Plans
              </a>
            )}

            {/* Marketplace Link */}
            <button 
              onClick={() => {
                if (!user) {
                  setIsAuthModalOpen(true);
                } else {
                  setActiveView('marketplace');
                }
              }}
              className={`text-sm font-medium transition flex items-center hover:text-green-600 ${activeView === 'marketplace' ? 'text-green-600' : 'text-gray-600'}`}
            >
              <ShoppingBag size={16} className="mr-1.5" /> Marketplace
            </button>
            
            {/* Standard User Dashboard Link */}
            {user && user.role !== 'admin' && (
              <button 
                onClick={() => setActiveView('dashboard')}
                className={`text-sm font-medium transition hover:text-green-600 ${activeView === 'dashboard' ? 'text-green-600' : 'text-gray-600'}`}
              >
                Dashboard
              </button>
            )}

            {/* Admin Dashboard Link */}
            {user && user.role === 'admin' && (
              <button 
                onClick={() => setActiveView('admin')}
                className={`flex items-center text-sm font-bold transition hover:text-green-600 ${activeView === 'admin' ? 'text-green-600' : 'text-gray-600'}`}
              >
                <Shield size={16} className="mr-1.5" /> Admin Panel
              </button>
            )}
            
            {user ? (
              <div className="flex items-center space-x-4 pl-4 border-l border-gray-200">
                <div className="flex flex-col items-end">
                  <span className="text-sm font-bold text-gray-900 flex items-center">
                    {user.name}
                    {user.role === 'admin' && <Shield size={12} className="ml-1 text-green-600" />}
                  </span>
                  <span className="text-xs text-green-600">${user.mainBalance.toLocaleString()}</span>
                </div>
                <button 
                  onClick={handleLogout}
                  className="p-2 text-gray-400 hover:text-red-600 transition"
                  title="Logout"
                >
                  <LogOut size={20} />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <button 
                  onClick={() => setIsAuthModalOpen(true)}
                  className="text-sm font-bold text-gray-900 hover:text-green-600 transition"
                >
                  Login
                </button>
                <button 
                  onClick={() => setIsAuthModalOpen(true)}
                  className="bg-green-600 text-white px-5 py-2.5 rounded-lg text-sm font-bold hover:bg-green-700 transition shadow-lg shadow-green-600/20"
                >
                  Get Started
                </button>
              </div>
            )}
          </nav>

          {/* Mobile Menu Button */}
          <button 
            className="md:hidden p-2 text-gray-600"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X /> : <Menu />}
          </button>
        </div>

        {/* Mobile Menu Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-gray-100 absolute w-full shadow-lg">
            <div className="px-4 py-4 space-y-4">
              <button 
                onClick={() => { setActiveView('home'); setMobileMenuOpen(false); }}
                className="block w-full text-left text-gray-600 font-medium"
              >
                Home
              </button>

              <button 
                onClick={() => {
                  if (!user) {
                    setIsAuthModalOpen(true);
                  } else {
                    setActiveView('marketplace');
                  }
                  setMobileMenuOpen(false);
                }}
                className="block w-full text-left text-gray-600 font-medium flex items-center"
              >
                <ShoppingBag size={16} className="mr-2" /> Marketplace
              </button>
              
              {user && user.role !== 'admin' && (
                <button 
                  onClick={() => { setActiveView('dashboard'); setMobileMenuOpen(false); }}
                  className="block w-full text-left text-gray-600 font-medium"
                >
                  Dashboard
                </button>
              )}

              {user && user.role === 'admin' && (
                <button 
                  onClick={() => { setActiveView('admin'); setMobileMenuOpen(false); }}
                  className="block w-full text-left text-green-600 font-bold flex items-center"
                >
                  <Shield size={16} className="mr-2" /> Admin Panel
                </button>
              )}

              <div className="pt-4 border-t border-gray-100">
                {user ? (
                  <button 
                    onClick={handleLogout}
                    className="w-full bg-red-50 text-red-600 py-3 rounded-lg font-bold"
                  >
                    Logout ({user.name})
                  </button>
                ) : (
                  <button 
                    onClick={() => { setIsAuthModalOpen(true); setMobileMenuOpen(false); }}
                    className="w-full bg-green-600 text-white py-3 rounded-lg font-bold"
                  >
                    Login / Sign Up
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      <main>
        {activeView === 'marketplace' && user ? (
          <Marketplace user={user} />
        ) : activeView === 'dashboard' && user && user.role !== 'admin' ? (
          <Dashboard user={user} />
        ) : activeView === 'admin' && user && user.role === 'admin' ? (
          <AdminDashboard />
        ) : (
          <Home onGetStarted={() => {
            if (user) {
              setActiveView(user.role === 'admin' ? 'admin' : 'dashboard');
            } else {
              setIsAuthModalOpen(true);
            }
          }} plans={plans} />
        )}
      </main>

      <footer className="bg-gray-900 text-gray-400 py-12 border-t border-gray-800">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center space-x-3 mb-4">
                {/* Footer Logo Version */}
                <div className="w-10 h-10 bg-white rounded-full border-2 border-yellow-500 flex flex-col items-center justify-center shadow-sm relative box-border">
                   <Leaf className="text-green-600 fill-green-600" size={16} strokeWidth={2.5} />
                   <span className="text-[7px] font-black text-green-700 leading-none mt-0.5 tracking-tighter">AGROCO</span>
                </div>
                <span className="text-2xl font-bold text-white">Agroco</span>
              </div>
              <p className="max-w-sm text-sm leading-relaxed">
                Leading the revolution in agricultural finance through blockchain technology and sustainable farming practices.
              </p>
            </div>
            <div>
              <h4 className="text-white font-bold mb-4">Platform</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-green-500 transition">About Us</a></li>
                <li><a href="#" className="hover:text-green-500 transition">Investments</a></li>
                <li><a href="#" className="hover:text-green-500 transition">Sustainability</a></li>
                <li><a href="#" className="hover:text-green-500 transition">Security</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-bold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-green-500 transition">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-green-500 transition">Terms of Service</a></li>
                <li><a href="#" className="hover:text-green-500 transition">Risk Disclosure</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-xs text-center md:text-left flex flex-col md:flex-row justify-between items-center">
            <p>&copy; 2024 Agroco Investment Platform. All rights reserved.</p>
            <p className="mt-2 md:mt-0 text-gray-600">This is a demo application.</p>
          </div>
        </div>
      </footer>

      <AuthModal 
        isOpen={isAuthModalOpen} 
        onClose={() => setIsAuthModalOpen(false)} 
        onLogin={handleLogin}
      />
    </div>
  );
}
