/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { usePlatform } from '../context/PlatformContext';
import { 
  Bell, 
  Menu, 
  Clock, 
  Calendar, 
  Check, 
  Languages, 
  Sun, 
  Moon, 
  LogOut 
} from 'lucide-react';

interface HeaderProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

export const Header: React.FC<HeaderProps> = ({ sidebarOpen, setSidebarOpen }) => {
  const { 
    activeTab, 
    activeRole, 
    currentUser, 
    ideas, 
    language, 
    setLanguage, 
    isDarkMode, 
    setIsDarkMode, 
    logout, 
    t,
    setSelectedIdeaId,
    setActiveTab,
    setIsProfileOpen
  } = usePlatform();
  
  const [showNotifications, setShowNotifications] = useState(false);
  const [liveDate, setLiveDate] = useState<string>('');
  const [liveTime, setLiveTime] = useState<string>('');

  useEffect(() => {
    const updateCairoTime = () => {
      const now = new Date();
      const locale = language === 'ar' ? 'ar-EG' : 'en-US';
      
      const formattedDate = now.toLocaleDateString(locale, {
        timeZone: 'Africa/Cairo',
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });

      const formattedTime = now.toLocaleTimeString(locale, {
        timeZone: 'Africa/Cairo',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      });

      setLiveDate(formattedDate);
      setLiveTime(formattedTime);
    };

    updateCairoTime();
    const timer = setInterval(updateCairoTime, 1000);
    return () => clearInterval(timer);
  }, [language]);

  const getPageTitle = () => {
    const isAr = language === 'ar';
    if (activeRole === 'IdeaOwner') {
      return {
        title: isAr ? 'بوابة صاحب الفكرة' : 'Idea Owner Portal',
        subtitle: isAr 
          ? 'تتبع حركي متكامل لأفكارك ومقترحاتك الابتكارية.' 
          : 'Interactive pipeline tracking for your individual innovation proposals.',
      };
    }
    switch (activeTab) {
      case 'dashboard':
        return {
          title: isAr ? 'مركز ذكاء ومعلومات الابتكار' : 'Innovation Intelligence Hub',
          subtitle: isAr 
            ? 'مراقبة مؤشرات الأداء، مخططات المواءمة الاستراتيجية، ومسار المشاريع.' 
            : 'KPI monitors, strategic alignment charts, and pipeline funnels.',
        };
      case 'ideas':
        return {
          title: activeRole === 'Employee' 
            ? (isAr ? 'محفظة الأفكار الابتكارية الخاصة بي' : 'My Innovation Portfolio') 
            : (isAr ? 'خط تدفق الأفكار والحلول للمؤسسة' : 'Enterprise Ideas Pipeline'),
          subtitle: activeRole === 'Employee' 
            ? (isAr 
                ? 'تابع مسوداتك وأفكارك النشطة والمكتملة التي تم تقديمها.' 
                : 'Track your draft, active, and completed innovation submissions.') 
            : (isAr 
                ? 'تقييم وتدقيق وترقية المقترحات المقدمة من القوى العاملة.' 
                : 'Evaluate, score, and transition workforce-authored proposals.'),
        };
      case 'submit':
        return {
          title: isAr ? 'تقديم ابتكار جديد للمحطة' : 'Submit New Innovation',
          subtitle: isAr 
            ? 'أطلق مقترحاً تشغيلياً مهيكلاً مباشرةً في خط تدفق تقييم وتدقيق جاسكو.' 
            : 'Launch a structured business proposal into the GASCO evaluation pipeline.',
        };
      default:
        return {
          title: isAr ? 'بوابة جاسكو للابتكار' : 'GASCO Platform',
          subtitle: isAr ? 'بيئة الابتكار والتحول الرقمي الموحدة.' : 'Internal Innovation System.',
        };
    }
  };

  const { title, subtitle } = getPageTitle();

  // Custom mock notifications based on platform events and translated
  const getMockNotifications = () => {
    const isAr = language === 'ar';
    return [
      {
        id: 'notif-1',
        title: isAr ? 'طلب مواصفات فنية ATEX' : 'ATEX Specification Request',
        body: isAr 
          ? 'طلب المنسق زايد الهاشمي تفاصيل الخوذ الذكية المعتمدة للمواقع الخطرة.' 
          : 'Zayed Al-Hashimi requested certified battery details for "Smart Safety Helmets".',
        time: isAr ? 'منذ ساعتين' : '2 hours ago',
        unread: activeRole === 'Employee',
      },
      {
        id: 'notif-2',
        title: isAr ? 'اكتمل التقييم الفني للمقترح' : 'Evaluation Completed',
        body: isAr 
          ? 'قامت الدكتورة إيلينا بتقييم "تحسين استخلاص الكربون بمحطة حبشان" (٨.٣ / ١٠).' 
          : 'Dr. Elena Rostova scored "Carbon Capture Optimization" (8.3 / 10).',
        time: isAr ? 'منذ يوم' : '1 day ago',
        unread: activeRole === 'Committee' || activeRole === 'Employee',
      },
      {
        id: 'notif-3',
        title: isAr ? 'فكرة ابتكار جديدة بالانتظار' : 'New Idea Submission',
        body: isAr 
          ? 'قدمت عائشة المنصوري مقترح "روبوت فحص خطوط الأنابيب بالموجات فوق الصوتية".' 
          : 'Aisha Al-Mansoori submitted "Automated Pipeline Integrity Ultrasound Crawler".',
        time: isAr ? 'منذ يومين' : '2 days ago',
        unread: activeRole === 'Coordinator',
      }
    ];
  };

  const notifications = getMockNotifications();
  const unreadCount = notifications.filter(n => n.unread).length;

  return (
    <header className="relative flex h-20 items-center justify-between border-b border-slate-200 bg-white px-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 transition-colors duration-300">
      {/* Left side: Hamburger and Titles */}
      <div className="flex items-center gap-4">
        {activeRole !== 'IdeaOwner' && (
          <button
            id="sidebar-toggle-btn"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden"
          >
            <Menu className="h-6 w-6 text-slate-600 dark:text-slate-300" />
          </button>
        )}

        <div>
          <h1 id="header-page-title" className="font-sans text-lg font-bold tracking-tight text-slate-900 dark:text-white sm:text-xl">
            {title}
          </h1>
          <p id="header-page-subtitle" className="hidden text-xs text-slate-500 dark:text-slate-400 sm:block font-medium mt-0.5">
            {subtitle}
          </p>
        </div>
      </div>

      {/* Right side: DateTime, Controls, User Badge */}
      <div className="flex items-center gap-3 md:gap-4">
        {/* Date and Time telemetry */}
        <div className="hidden items-center gap-3 border-r border-slate-150 pr-4 text-slate-500 dark:border-slate-800 dark:pr-4 lg:flex">
          <div className="flex items-center gap-1.5 text-xs font-semibold dark:text-slate-300">
            <Calendar className="h-4 w-4 text-gasco-green shrink-0" />
            <span className="text-[13px] w-[129px] text-center inline-block">{liveDate}</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs leading-[16px] h-[28px] font-bold text-gasco-blue dark:text-emerald-400 bg-slate-50 dark:bg-slate-850 px-2.5 py-1 rounded-lg border border-slate-200/60 dark:border-slate-800">
            <Clock className="h-4 w-4 text-gasco-green shrink-0 animate-pulse text-xs" />
            <span dir="ltr" className="text-[13px] font-mono" style={{ fontFamily: "'Times New Roman', serif" }}>{liveTime}</span>
            <span className="text-[11px] font-normal text-slate-400">({language === 'ar' ? 'توقيت القاهرة' : 'Cairo Time'})</span>
          </div>
        </div>

        {/* Translation Switcher Toggle */}
        <button
          id="lang-switcher-btn"
          onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')}
          className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-600 shadow-sm hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800 transition"
          title="Switch Language"
        >
          <Languages className="h-4 w-4 text-gasco-green" />
          <span className="hidden sm:inline">{t('languageToggle')}</span>
        </button>

        {/* Theme Switcher Toggle */}
        <button
          id="theme-switcher-btn"
          onClick={() => setIsDarkMode(!isDarkMode)}
          className="flex h-8.5 w-8.5 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800 transition"
          title={t('themeToggle')}
        >
          {isDarkMode ? <Sun className="h-4.5 w-4.5 text-amber-500" /> : <Moon className="h-4.5 w-4.5 text-gasco-blue" />}
        </button>

        {/* Notifications Icon and Popover */}
        <div className="relative">
          <button
            id="notifications-bell"
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative rounded-full p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors"
          >
            <Bell className="h-5.5 w-5.5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gasco-green px-1 text-[9px] font-bold text-white ring-2 ring-white dark:ring-slate-900">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setShowNotifications(false)}
              />
              <div
                id="notifications-panel"
                className={`absolute ${language === 'ar' ? 'left-0' : 'right-0'} mt-2.5 z-50 w-80 sm:w-[450px] rounded-2xl border border-slate-150 bg-white p-2 shadow-xl ring-1 ring-black/5 dark:border-slate-800 dark:bg-slate-950`}
              >
                <div className="flex items-center justify-between px-4 py-2 border-b border-slate-100 dark:border-slate-800">
                  <span className="font-sans text-xs font-bold text-slate-800 dark:text-white">
                    {language === 'ar' ? 'التنبيهات والعمليات الموقعية' : 'Operational Updates'}
                  </span>
                  <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                    {unreadCount} {language === 'ar' ? 'جديد' : 'Unread'}
                  </span>
                </div>
                <div className="max-h-96 overflow-y-auto py-1">
                  {notifications.map((notif) => (
                    <div
                      key={notif.id}
                      onClick={() => {
                        const targetIdeaId = notif.id === 'notif-1' ? 'idea-3' : notif.id === 'notif-2' ? 'idea-1' : 'idea-4';
                        setSelectedIdeaId(targetIdeaId);
                        setActiveTab('ideas');
                        setShowNotifications(false);
                      }}
                      className={`flex gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors duration-150 cursor-pointer ${
                        notif.unread ? 'bg-blue-50/20' : ''
                      }`}
                    >
                      <div className="mt-1">
                        {notif.unread ? (
                          <span className="flex h-2 w-2 rounded-full bg-gasco-green" />
                        ) : (
                          <Check className="h-4 w-4 text-slate-350" />
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="font-sans text-xs font-bold text-slate-800 dark:text-white">{notif.title}</p>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                          {notif.body}
                        </p>
                        <span className="mt-1.5 block text-[10px] text-slate-400 dark:text-slate-500">{notif.time}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* User Card & Logout Button */}
        <div className="flex items-center gap-2.5 sm:gap-3 pl-2 border-l border-slate-150 dark:border-slate-800">
          <button
            id="header-user-profile-trigger"
            onClick={() => setIsProfileOpen(true)}
            className="flex items-center gap-2.5 sm:gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/40 p-1 rounded-xl transition text-left cursor-pointer focus:outline-none"
            title={language === 'ar' ? 'تعديل الملف الشخصي' : 'Edit Profile'}
          >
            <img
              id="header-user-avatar"
              src={currentUser.avatar}
              alt={currentUser.name}
              referrerPolicy="no-referrer"
              className="h-9 w-9 rounded-full object-cover ring-2 ring-slate-100 border border-slate-300 dark:ring-slate-800 dark:border-slate-700"
            />
            <div className="hidden text-left md:block">
              <span id="header-user-name" className="block text-xs font-bold text-slate-800 dark:text-white leading-tight">
                {currentUser.name}
              </span>
              <span id="header-user-role" className="block text-[10px] font-semibold text-gasco-green leading-none mt-0.5">
                {activeRole === 'Committee' ? t('Committee') : t(activeRole)}
              </span>
            </div>
          </button>

          {/* Secure Logout CTA Button */}
          <button
            id="header-logout-btn"
            onClick={logout}
            className="rounded-xl p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/20 dark:text-slate-400 dark:hover:text-rose-400 transition"
            title={t('logOut')}
          >
            <LogOut className="h-4.5 w-4.5" />
          </button>
        </div>
      </div>
    </header>
  );
};
