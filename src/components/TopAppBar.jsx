'use client';
import React from 'react';
import { useApp } from '@/context/AppContext';

export default function TopAppBar() {
  const { theme, toggleTheme, resetApp } = useApp();

  return (
    <header className="fixed top-0 left-0 w-full bg-background/80 backdrop-blur-xl border-b border-white/5 shadow-sm z-50 flex justify-between items-center px-[20px] py-4 transition-colors duration-300">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full overflow-hidden border border-white/10">
          <img 
            className="w-full h-full object-cover grayscale opacity-80" 
            alt="User profile" 
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuAqsoYAHaM8TaaztC3GTn9ezBzO7C3ttcZpJ5QLAhj0Q2nCVVqqzk9X0I6G6BKu4qq1Pch0oNVzg6fytGyckIRG78z8ht4Iu-xTJpzX_FjXNfvk07HlKAZJg8nDX3whseGqAA5ONx4-6jZohB-qFu2U6Cd4q7ccsT6AJ-DRBGtWdBmqOIbxEJU8DAbTgVICIQ2FX34m4Wj09rpzcbS--BGij_zQc6lpgS3G8DuxSWEEOT-gI2m74cJ0Gg"
          />
        </div>
        <span className="font-semibold text-2xl tracking-tighter text-primary">Tabung</span>
      </div>
      <div className="flex items-center gap-4">
        <button 
          onClick={() => {
            if (confirm('Are you sure you want to completely reset the app? This will delete all your local data.')) {
              resetApp();
            }
          }}
          className="hover:text-error transition-colors active:scale-95 duration-200 text-on-surface-variant flex items-center justify-center"
          title="Reset App Data"
        >
          <span className="material-symbols-outlined text-xl">
            device_reset
          </span>
        </button>
        <button 
          onClick={toggleTheme}
          className="hover:opacity-80 transition-opacity active:scale-95 duration-200 text-on-surface-variant flex items-center justify-center"
        >
          <span className="material-symbols-outlined text-2xl">
            {theme === 'dark' ? 'light_mode' : 'dark_mode'}
          </span>
        </button>
        <button className="hover:opacity-80 transition-opacity active:scale-95 duration-200 text-primary flex items-center justify-center">
          <span className="material-symbols-outlined text-2xl">notifications</span>
        </button>
      </div>
    </header>
  );
}
