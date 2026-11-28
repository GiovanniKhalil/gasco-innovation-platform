/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { usePlatform } from '../context/PlatformContext';
import { TabType, RoleType } from '../types';
import { LayoutDashboard, Lightbulb, PenTool, ClipboardCheck, Settings, Shield, LogOut } from 'lucide-react';
import { GascoLogo } from './GascoLogo';

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, setIsOpen }) => {
  const { activeRole, currentUser, activeTab, setActiveTab, ideas, language, t, logout, setIsProfileOpen } = usePlatform();

  // Navigation configurations based on role
  const getNavItems = () => {
    const items = [
      {
        id: 'dashboard' as TabType,
        label: t('dashboard'),
        icon: LayoutDashboard,
        roles: ['Employee', 'Coordinator', 'Evaluator', 'Committee', 'DeptManager'],
        badge: null,
      },
      {
        id: 'ideas' as TabType,
        label: activeRole === 'Employee' ? t('myDrafts') : t('ideasPortfolio'),
        icon: Lightbulb,
        roles: ['Employee', 'Coordinator', 'Evaluator', 'Committee', 'DeptManager'],
        // Dynamic badge with count of actionable items
        badge: (() => {
          if (activeRole === 'Coordinator') {
            const count = ideas.filter((i) => i.status === 'Submitted').length;
            return count > 0 ? count : null;
          }
          if (activeRole === 'Evaluator') {
            const count = ideas.filter((i) => i.status === 'Under Review' && i.assignedEvaluator === 'Dr. Elena Rostova').length;
            return count > 0 ? count : null;
          }
          if (activeRole === 'Committee') {
            const count = ideas.filter((i) => i.status === 'Approved for Trial').length;
            return count > 0 ? count : null;
          }
          return null;
        })(),
      },
      {
        id: 'submit' as TabType,
        label: t('submitNewIdea'),
        icon: PenTool,
        roles: ['Employee'], // Only Employee can submit new ideas in this prototype
        badge: null,
      },
    ];

    return items.filter((item) => item.roles.includes(activeRole));
  };

  const navItems = getNavItems();

  const getRoleColorClass = (role: RoleType) => {
    switch (role) {
      case 'Employee':
        return 'bg-blue-500/15 text-blue-400 border-blue-500/30';
      case 'Coordinator':
        return 'bg-amber-500/15 text-amber-400 border-amber-500/30';
      case 'Evaluator':
        return 'bg-purple-500/15 text-purple-400 border-purple-500/30';
      case 'Committee':
        return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
      case 'DeptManager':
        return 'bg-teal-500/15 text-teal-400 border-teal-500/30';
    }
  };

  const isRTL = language === 'ar';

  return (
    <>
      {/* Mobile Sidebar Overlay */}
      {isOpen && (
        <div
          id="sidebar-overlay"
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside
        id="app-sidebar"
        className={`fixed inset-y-0 z-40 flex w-72 flex-col border-r border-[#002D62]/20 bg-gasco-dark text-slate-100 transition-transform duration-300 lg:static lg:translate-x-0 ${
          isRTL ? 'right-0 border-l border-r-0' : 'left-0 border-r'
        } ${
          isOpen 
            ? 'translate-x-0' 
            : isRTL ? 'translate-x-full' : '-translate-x-full'
        }`}
      >
        {/* Header Branding */}
        <div className="flex h-20 items-center justify-between border-b border-[#002D62]/20 px-5">
          <button
            id="logo-home-link"
            onClick={() => {
              setActiveTab('dashboard');
              setIsOpen(false);
            }}
            className="flex items-center gap-2.5 text-left rtl:text-right focus:outline-none focus:ring-2 focus:ring-gasco-green/30 rounded-xl p-1 transition hover:opacity-80 cursor-pointer"
          >
            <GascoLogo className="h-10 w-auto" showText={false} />
            <div>
              <div className="flex items-center gap-1">
                <span className="font-sans font-extrabold tracking-wider text-white text-sm">{language === 'ar' ? 'جاسكو للابتكار' : 'GASCO IN'}</span>
              </div>
              <p className="text-[9px] font-medium tracking-tight text-slate-400">{t('innovationPlatform')}</p>
            </div>
          </button>
          <button
            id="sidebar-close-btn"
            onClick={() => setIsOpen(false)}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 lg:hidden"
          >
            &times;
          </button>
        </div>

        {/* Current Active Role Highlight */}
        <div className="px-6 py-4">
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5 shadow-sm">
            <div className="flex items-center gap-2.5">
              <Shield className="h-4.5 w-4.5 text-slate-400" />
              <span className="text-xs font-semibold text-slate-300">{language === 'ar' ? 'مستوى الوصول الميداني' : 'Active Access Level'}</span>
            </div>
            <div className={`mt-2.5 flex items-center justify-center rounded-lg border px-2 py-1.5 text-xs font-bold ${getRoleColorClass(activeRole)}`}>
              {activeRole === 'Committee' ? t('Committee') : `${t(activeRole)}`}
            </div>
          </div>
        </div>

        {/* Sidebar Navigation */}
        <nav id="sidebar-nav" className="flex-1 space-y-1.5 px-4 py-4">
          {navItems.map((item) => {
            const IconComponent = item.icon;
            const isSelected = activeTab === item.id;
            return (
              <button
                id={`nav-${item.id}`}
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setIsOpen(false);
                }}
                className={`group flex w-full items-center justify-between rounded-xl px-4 py-3.5 text-sm font-medium transition-all duration-150 ${
                  isSelected
                    ? isRTL
                      ? 'bg-gradient-to-l from-gasco-green/15 to-gasco-green/5 text-white border-r-4 border-gasco-green border-l-0'
                      : 'bg-gradient-to-r from-gasco-green/15 to-gasco-green/5 text-white border-l-4 border-gasco-green'
                    : isRTL
                      ? 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200 border-r-4 border-transparent'
                      : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200 border-l-4 border-transparent'
                }`}
              >
                <div className="flex items-center gap-3">
                  <IconComponent
                    className={`h-5 w-5 transition-colors ${
                      isSelected ? 'text-gasco-green' : 'text-slate-400 group-hover:text-slate-300'
                    }`}
                  />
                  <span>{item.label}</span>
                </div>
                {item.badge !== null && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-gasco-green px-1 text-[10px] font-bold text-white shadow-sm animate-pulse">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* User Profile Footer */}
        <div className="border-t border-slate-800 p-4">
          <div className="flex items-center gap-3 rounded-xl bg-slate-900/30 p-2 border border-slate-800/30">
            <button
              id="sidebar-profile-trigger"
              onClick={() => {
                setIsProfileOpen(true);
                setIsOpen(false);
              }}
              className="flex items-center gap-3 min-w-0 flex-1 hover:bg-slate-800/30 p-1 rounded-xl transition text-left rtl:text-right focus:outline-none cursor-pointer"
              title={language === 'ar' ? 'تعديل الملف الشخصي' : 'Edit Profile'}
            >
              <img
                id="sidebar-user-avatar"
                src={currentUser.avatar}
                alt={currentUser.name}
                referrerPolicy="no-referrer"
                className="h-10 w-10 rounded-full border border-slate-700 object-cover shrink-0"
              />
              <div className="min-w-0 flex-1">
                <h4 id="sidebar-user-name" className="truncate text-xs font-semibold text-white">{currentUser.name}</h4>
                <p id="sidebar-user-dept" className="truncate text-[10px] text-slate-400">{currentUser.department}</p>
              </div>
            </button>
            {/* Log Out Icon Button */}
            <button
              id="sidebar-logout-btn"
              onClick={logout}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-850 hover:text-rose-400 transition cursor-pointer"
              title={language === 'ar' ? 'تسجيل الخروج' : 'Log Out'}
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
