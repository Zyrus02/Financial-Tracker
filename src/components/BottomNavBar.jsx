'use client';
import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function BottomNavBar() {
  const pathname = usePathname();

  const navItems = [
    { name: 'Dashboard', path: '/', icon: 'dashboard' },
    { name: 'Planner', path: '/planner', icon: 'event_repeat' },
    { name: 'Goals', path: '/goals', icon: 'savings' },
    { name: 'Ledger', path: '/ledger', icon: 'receipt_long' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 w-full z-50 bg-surface-container/90 backdrop-blur-2xl border-t border-white/5 shadow-2xl flex justify-around items-center px-4 pb-6 pt-3 rounded-t-xl">
      {navItems.map((item) => {
        const isActive = pathname === item.path;
        return (
          <Link
            key={item.name}
            href={item.path}
            className={`flex flex-col items-center gap-1 transition-all active:scale-90 duration-300 ease-out ${
              isActive ? 'text-primary' : 'text-on-surface-variant hover:text-primary/70'
            }`}
          >
            <span 
              className="material-symbols-outlined"
              style={{ fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0" }}
            >
              {item.icon}
            </span>
            <span className="text-[12px] font-semibold tracking-wider uppercase leading-none">
              {item.name}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
