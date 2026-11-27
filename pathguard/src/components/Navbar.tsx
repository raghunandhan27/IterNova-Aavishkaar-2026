import React from 'react';
import { Shield, Radio, RefreshCw, Navigation, Building2, Terminal, User, ShieldCheck } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import type { UserProfile } from '../types';

interface NavbarProps {
  activeHazardsCount: number;
  onResetDemo: () => void;
  user: UserProfile | null;
  onOpenAuthModal: () => void;
  onOpenPrivacyModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeHazardsCount,
  onResetDemo,
  user,
  onOpenAuthModal,
  onOpenPrivacyModal,
}) => {
  const location = useLocation();
  const currentPath = location.pathname;

  return (
    <header className="bg-gray-900 border-b border-gray-800 px-4 py-3 sticky top-0 z-50 shadow-md">
      <div className="max-w-7xl mx-auto flex items-center justify-between flex-wrap gap-3">
        {/* Logo and Tagline */}
        <div className="flex items-center space-x-3">
          <div className="bg-blue-600/20 p-2 rounded-xl border border-blue-500/30">
            <Shield className="w-6 h-6 text-blue-400" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xl font-bold tracking-tight text-white">PATHGUARD</span>
              <span className="bg-blue-500/10 text-blue-400 border border-blue-500/20 text-xs px-2 py-0.5 rounded-full font-medium">
                Google Powered
              </span>
            </div>
            <p className="text-xs text-gray-400 hidden sm:block">
              Decentralized Road Intelligence & Adaptive Routing
            </p>
          </div>
        </div>

        {/* Live Network Health (Center) */}
        <div className="hidden lg:flex items-center space-x-4 bg-gray-800/60 px-3 py-1.5 rounded-lg border border-gray-700/50 text-xs">
          <div className="flex items-center space-x-1.5">
            <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            <span className="text-gray-300">Mesh Telemetry:</span>
            <span className="text-emerald-400 font-semibold">Live 24ms</span>
          </div>
          <div className="h-3 w-px bg-gray-700" />
          <div className="flex items-center space-x-1.5">
            <span className="text-gray-300">Active Hazards:</span>
            <span className="text-amber-400 font-bold">{activeHazardsCount}</span>
          </div>
        </div>

        {/* 3 Independent Portal Switchers + Google Auth User Profile */}
        <div className="flex items-center space-x-2">
          <nav className="bg-gray-800 p-1 rounded-xl border border-gray-700 flex text-xs font-medium">
            <Link
              to="/driver"
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg transition-all ${
                currentPath === '/driver' || currentPath === '/'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>Driver PWA</span>
            </Link>

            <Link
              to="/authority"
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg transition-all ${
                currentPath === '/authority'
                  ? 'bg-red-600 text-white shadow-sm'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>Road Dept</span>
            </Link>

            <Link
              to="/datacenter"
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg transition-all ${
                currentPath === '/datacenter'
                  ? 'bg-cyan-600 text-white shadow-sm'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>Data Center</span>
            </Link>
          </nav>

          {/* Privacy & Data Protection Shield Button */}
          <button
            onClick={onOpenPrivacyModal}
            className="flex items-center space-x-1.5 bg-emerald-950/40 hover:bg-emerald-900/60 border border-emerald-500/40 px-2.5 py-1.5 rounded-xl transition text-xs font-semibold text-emerald-300 shadow-sm"
            title="Passenger Privacy & Data Protection Shield"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden md:inline">Privacy Shield</span>
          </button>

          {/* Google User Profile Button */}
          <button
            onClick={onOpenAuthModal}
            className="flex items-center space-x-2 bg-gray-800 hover:bg-gray-700 border border-gray-700 px-3 py-1.5 rounded-xl transition text-xs font-semibold text-white shadow-sm"
          >
            {user ? (
              <>
                <img
                  src={user.avatar_url || 'https://www.gstatic.com/images/branding/product/2x/avatar_square_blue_120dp.png'}
                  alt={user.name}
                  className="w-5 h-5 rounded-full object-cover border border-blue-400"
                />
                <span className="hidden sm:inline max-w-[100px] truncate">{user.name.split(' ')[0]}</span>
              </>
            ) : (
              <>
                <User className="w-4 h-4 text-gray-400" />
                <span className="hidden sm:inline">Sign In</span>
              </>
            )}
          </button>

          {/* Quick Demo Reset */}
          <button
            onClick={onResetDemo}
            title="Reset to Baseline Seed Scenario"
            className="p-2 text-gray-400 hover:text-white bg-gray-800 hover:bg-gray-700 rounded-lg border border-gray-700 transition"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
