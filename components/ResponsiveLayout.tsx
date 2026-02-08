'use client';

import { ReactNode, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface ResponsiveLayoutProps {
  children: ReactNode;
}

const menuItems = [
  { href: '/home', icon: 'ri-home-line', label: 'Home' },
  { href: '/templates', icon: 'ri-layout-line', label: 'Templates' },
  { href: '/create', icon: 'ri-add-circle-line', label: 'Create' },
  { href: '/history', icon: 'ri-history-line', label: 'History' },
  { href: '/profile', icon: 'ri-user-line', label: 'Profile' },
  { href: '/premium', icon: 'ri-vip-crown-line', label: 'Premium' },
  { href: '/settings', icon: 'ri-settings-line', label: 'Settings' },
  { href: '/about', icon: 'ri-information-line', label: 'About' },
  { href: '/support', icon: 'ri-customer-service-line', label: 'Support' },
];

export default function ResponsiveLayout({ children }: ResponsiveLayoutProps) {
  const pathname = usePathname();
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  // Skip layout for auth pages
  if (pathname?.startsWith('/auth/')) {
    return <>{children}</>;
  }

  // Skip layout for splash screen
  if (pathname === '/') {
    return <>{children}</>;
  }

// Check if current page is editor (hide sidebar for full-screen editors)
  const isEditorPage = pathname?.includes('/editor/') || pathname?.includes('/create/canvas-editor') || pathname?.includes('/create/photo-editor');

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Desktop Sidebar - Fixed on left, content pushes to right - HIDDEN on editor pages */}
      {!isEditorPage && (
        <aside className="hidden lg:flex flex-col bg-white border-r border-gray-200 z-40 fixed left-0 top-0 bottom-0 w-60">
        {/* Logo */}
        <div className="p-4 border-b border-gray-200">
          <Link href="/home" className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl flex items-center justify-center flex-shrink-0">
              <span className="text-sm font-bold text-white font-['Pacifico']">FPM</span>
            </div>
            <span className="text-xl font-bold text-gray-900 font-['Pacifico'] whitespace-nowrap">FPM</span>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-2 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const isActive = pathname === item.href || pathname?.startsWith(item.href + '/');
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center space-x-3 p-3 rounded-xl transition-all duration-200 ${isActive ? 'bg-blue-50 text-blue-600' : 'text-gray-700 hover:bg-gray-50'}`}
              >
                <i className={`${item.icon} text-xl ${isActive ? 'text-blue-500' : 'text-gray-500'} flex-shrink-0`}></i>
                <span className="font-medium whitespace-nowrap">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* User Section */}
        <div className="p-2 border-t border-gray-200">
          <div className="flex items-center space-x-3 p-3 rounded-xl bg-gray-50">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-sm font-bold text-white">JS</span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-gray-900 truncate">John Smith</p>
              <p className="text-xs text-gray-500 truncate">Free Plan</p>
            </div>
          </div>
        </div>
      </aside>
      )}

      {/* Main Content - Has left margin on desktop */}
      <div className={isEditorPage ? '' : 'lg:ml-60'}>
        {/* Mobile Header - Hidden for editor pages */}
        {!isEditorPage && (
          <header className="lg:hidden fixed top-0 left-0 right-0 bg-white/90 backdrop-blur-md border-b border-gray-200 z-40">
            <div className="px-4 py-3">
              <div className="flex items-center justify-between">
                <Link href="/home" className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
                    <span className="text-sm font-bold text-white font-['Pacifico']">FPM</span>
                  </div>
                  <span className="text-lg font-bold text-gray-900 font-['Pacifico']">FPM</span>
                </Link>

                <button
                  onClick={() => setShowMobileMenu(!showMobileMenu)}
                  className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-gray-100 transition-colors"
                >
                  <i className="ri-menu-line text-xl text-gray-700"></i>
                </button>
              </div>
            </div>
          </header>
        )}

        {/* Mobile Menu Overlay */}
        {showMobileMenu && (
          <div className="lg:hidden fixed inset-0 z-50">
            <div className="absolute inset-0 bg-black/50" onClick={() => setShowMobileMenu(false)}></div>
            <div className="absolute top-0 right-0 bg-white w-72 h-full shadow-2xl">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl flex items-center justify-center">
                      <span className="text-sm font-bold text-white font-['Pacifico']">FPM</span>
                    </div>
                    <span className="text-lg font-bold text-gray-900 font-['Pacifico']">FPM</span>
                  </div>
                  <button
                    onClick={() => setShowMobileMenu(false)}
                    className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100"
                  >
                    <i className="ri-close-line text-xl"></i>
                  </button>
                </div>

                <nav className="space-y-2">
                  {menuItems.map((item) => {
                    const isActive = pathname === item.href || pathname?.startsWith(item.href + '/');
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setShowMobileMenu(false)}
                        className={`flex items-center space-x-3 p-4 rounded-xl transition-colors ${isActive ? 'bg-blue-50 text-blue-600' : 'hover:bg-gray-50 text-gray-700'}`}
                      >
                        <i className={`${item.icon} text-xl ${isActive ? 'text-blue-500' : 'text-gray-500'}`}></i>
                        <span className="font-medium">{item.label}</span>
                      </Link>
                    );
                  })}
                </nav>
              </div>
            </div>
          </div>
        )}

        {/* Page Content */}
        <main className={`${isEditorPage ? '' : 'pt-16'} pb-20 lg:pb-0`}>
          {children}
        </main>

        {/* Mobile Bottom Navigation - Hidden for editor pages */}
        {!isEditorPage && (
          <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-40 safe-area-bottom">
            <div className="grid grid-cols-5 h-16">
              {menuItems.slice(0, 5).map((item) => {
                const isActive = pathname === item.href || pathname?.startsWith(item.href + '/');
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex flex-col items-center justify-center space-y-1 transition-colors ${isActive ? 'text-blue-500' : 'text-gray-500'}`}
                  >
                    <div className="w-6 h-6 flex items-center justify-center">
                      <i className={`text-xl ${isActive ? item.icon.replace('-line', '-fill') : item.icon}`}></i>
                    </div>
                    <span className="text-xs font-medium">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </nav>
        )}
      </div>
    </div>
  );
}
