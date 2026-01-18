
import React from 'react';
import { User } from '../types';
import { VENUE_NAME } from '../constants';

interface HeaderProps {
  user: User | null;
  onLogout: () => void;
}

const Header: React.FC<HeaderProps> = ({ user, onLogout }) => {
  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="bg-emerald-600 text-white p-2 rounded-lg shadow-md">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <div className="flex flex-col -space-y-1">
            <span className="text-lg font-black text-slate-900 tracking-tight leading-none">{VENUE_NAME}</span>
            <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">Badminton Arena</span>
          </div>
        </div>

        {user && (
          <div className="flex items-center space-x-4">
            <div className="hidden sm:block text-right">
              <p className="text-sm font-bold text-slate-700">{user.name}</p>
              <p className="text-[10px] text-slate-400 font-medium">{user.email}</p>
            </div>
            <button 
              onClick={onLogout}
              className="text-xs font-bold text-rose-500 hover:bg-rose-50 px-3 py-1.5 border border-rose-100 rounded-lg transition-all"
            >
              LOGOUT
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
