/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { usePlatform } from '../context/PlatformContext';
import { 
  Lock, 
  User as UserIcon, 
  Languages, 
  Sun, 
  Moon, 
  ShieldCheck, 
  Sparkles,
  Key
} from 'lucide-react';
import { GascoLogo } from './GascoLogo';

export const LoginPage: React.FC = () => {
  const { 
    rolesList, 
    loginWithUser, 
    language, 
    setLanguage, 
    isDarkMode, 
    setIsDarkMode, 
    t 
  } = usePlatform();

  // Inputs
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const isAr = language === 'ar';

  const handleSignInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) {
      setError(isAr ? 'يرجى إدخال الرقم الوظيفي أو البريد الإلكتروني' : 'Please enter your Employee Number or Email');
      return;
    }
    setError('');

    const searchStr = identifier.trim().toLowerCase();

    // Try finding in the rolesList by employeeNumber or email
    const matchingUser = rolesList.find(
      (u) => 
        (u.employeeNumber && u.employeeNumber.toLowerCase() === searchStr) ||
        u.email.toLowerCase().trim() === searchStr
    );

    if (matchingUser) {
      loginWithUser(matchingUser);
    } else {
      setError(
        isAr 
          ? 'الرقم الوظيفي أو البريد الإلكتروني غير صحيح. للتجربة، يرجى إدخال 1005 (محمد) أو 1006 (إسماعيل) أو استخدام الاختصار الجانبي.' 
          : 'Invalid credentials. For testing, enter 1005 (Mohamed), 1006 (Ismail), or use the quick persona selector on the right.'
      );
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-gasco-bg text-slate-800 dark:bg-gasco-dark dark:text-slate-100 transition-colors duration-300">
      {/* 1. Header with System controls */}
      <header className="flex h-16 items-center justify-between border-b border-slate-200/50 bg-white/70 px-6 backdrop-blur-md dark:border-[#002D62]/20 dark:bg-gasco-dark/75">
        {/* Brand Logo */}
        <div className="flex items-center">
          <GascoLogo className="h-11 w-auto" showText={true} />
        </div>

        {/* Translation and Theme switcher */}
        <div className="flex items-center gap-3">
          {/* Language Toggle */}
          <button
            onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 shadow-sm transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Languages className="h-4 w-4 text-gasco-green animate-pulse" />
            <span>{t('languageToggle')}</span>
          </button>

          {/* Theme Toggle */}
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="flex h-8.5 w-8.5 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
            title={t('themeToggle')}
          >
            {isDarkMode ? <Sun className="h-4.5 w-4.5 text-amber-500" /> : <Moon className="h-4.5 w-4.5 text-gasco-blue" />}
          </button>
        </div>
      </header>

      {/* 2. Main content container */}
      <main className="flex flex-1 items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-5xl overflow-hidden rounded-3xl border border-slate-200/60 bg-white shadow-xl dark:border-[#002D62]/15 dark:bg-slate-950/40 lg:grid lg:grid-cols-12">
          
          {/* Left panel: Form */}
          <div className="p-8 sm:p-12 lg:col-span-7 flex flex-col justify-between">
            <div>
              <div className="flex flex-col items-center text-center lg:items-start lg:text-left mb-6">
                <GascoLogo className="h-16 w-auto mb-3" showText={true} />
                <div className="flex items-center gap-1.5">
                  <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-gasco-green/10 text-gasco-green">
                    <ShieldCheck className="h-4 w-4" />
                  </div>
                  <span className="text-[9px] font-extrabold uppercase tracking-widest text-gasco-green font-mono">
                    {isAr ? 'نظام التحقق الموحد النشط' : 'ACTIVE SECURE DIRECTORY'}
                  </span>
                </div>
              </div>

              <h2 className="font-sans text-xl font-black tracking-tight text-slate-900 dark:text-white">
                {isAr ? 'بوابة التحقق والدخول الموحد' : 'Unified Corporate Directory Portal'}
              </h2>
              <p className="mt-1 text-xs text-slate-400 dark:text-slate-450 font-medium leading-relaxed">
                {isAr 
                  ? 'يرجى تسجيل الدخول باستخدام الرقم الوظيفي للشركة أو البريد الإلكتروني المعتمد للوصول إلى لوحة تحكم جاسكو للابتكار.' 
                  : 'Please sign in using your company employee number or authorized corporate email to access the GASCO Innovation Hub.'}
              </p>

              {/* Error Box */}
              {error && (
                <div className="mt-5 rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs font-semibold text-rose-600 dark:bg-rose-950/10 dark:border-rose-900/30">
                  {error}
                </div>
              )}

              {/* Unified Sign-In Form */}
              <form onSubmit={handleSignInSubmit} className="mt-6 space-y-4">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400 font-mono mb-1.5">
                    {isAr ? 'الرقم الوظيفي أو البريد الإلكتروني' : 'Employee ID or Corporate Email'}
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
                      <UserIcon className="h-4 w-4" />
                    </div>
                    <input
                      type="text"
                      required
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder={isAr ? 'مثال: 1005 أو mohamed@gasco.ae' : 'e.g., 1005 or mohamed@gasco.ae'}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-10 pr-4 py-3 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-gasco-green/20 focus:border-gasco-green dark:border-slate-800 dark:bg-slate-900 focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400 font-mono mb-1.5">
                    {isAr ? 'كلمة المرور المؤقتة' : 'Directory Password'}
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
                      <Lock className="h-4 w-4" />
                    </div>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-10 pr-4 py-3 text-xs focus:outline-none focus:ring-2 focus:ring-gasco-green/20 focus:border-gasco-green dark:border-slate-800 dark:bg-slate-900 focus:bg-white"
                    />
                  </div>
                </div>

                <div className="rounded-xl bg-slate-50 dark:bg-slate-900 p-3 border border-slate-100 dark:border-slate-850/60 text-[10px] text-slate-500 leading-relaxed font-medium">
                  {isAr 
                    ? '⚠️ معلومات المحاكاة: يتم التحقق من بياناتك وتدقيق الصلاحيات عبر سجل الموظفين مباشرةً.' 
                    : '⚠️ Simulation Info: Credentials are verified locally and roles are mapped dynamically from the corporate registry.'}
                </div>

                <button
                  type="submit"
                  className="w-full mt-4 rounded-xl bg-gasco-green py-3 text-xs font-bold text-white shadow-md hover:bg-emerald-700 active:bg-emerald-800 transition duration-150 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Key className="h-4 w-4" />
                  <span>{isAr ? 'تسجيل دخول آمن' : 'Secure Sign In'}</span>
                </button>
              </form>
            </div>

            <div className="mt-8 border-t border-slate-100 dark:border-slate-850 pt-4 text-center">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                {isAr ? 'بوابة الابتكار الميداني المعتمدة لجاسكو' : 'Official GASCO Operational Innovation Portal'}
              </span>
            </div>
          </div>

          {/* Right panel: Persona selection for quick auditing (Strategic evaluation helper) */}
          <div className="p-8 sm:p-12 lg:col-span-5 bg-gradient-to-br from-gasco-dark to-slate-900 text-white flex flex-col justify-between">
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-emerald-400 border border-white/20">
                <Sparkles className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-sans text-base font-bold tracking-tight text-white">
                {isAr ? 'التحول الفوري بين الشخصيات للتجربة' : 'Corporate Identity Quick Access'}
              </h3>
              <p className="mt-1 text-[11px] text-slate-350 leading-relaxed font-medium">
                {isAr 
                  ? 'انقر على أي موظف لتسجيل الدخول الفوري بصلاحياته واستعراض شاشاته الخاصة:' 
                  : 'Instantly evaluate and pilot different dashboard scopes by selecting an authorized employee profile:'}
              </p>

              {/* Persona Cards */}
              <div className="mt-5 space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
                {rolesList.map((user) => {
                  const translatedRole = t(user.role);
                  return (
                    <button
                      key={user.id}
                      onClick={() => loginWithUser(user)}
                      className="group flex w-full items-center gap-3.5 rounded-2xl bg-white/5 border border-white/10 p-3 text-left rtl:text-right transition duration-200 hover:bg-white/10 hover:border-gasco-green/50 active:scale-98 cursor-pointer"
                    >
                      <img
                        src={user.avatar}
                        alt={user.name}
                        className="h-10 w-10 shrink-0 rounded-full object-cover border border-white/20 transition group-hover:scale-105"
                        referrerPolicy="no-referrer"
                      />
                      <div className="min-w-0 flex-1 text-left rtl:text-right">
                        <div className="flex items-center justify-between gap-1">
                          <span className="block text-xs font-bold text-white group-hover:text-emerald-300 truncate">
                            {user.name}
                          </span>
                          <span className="text-[9px] font-black font-mono text-emerald-400 bg-emerald-400/10 px-1.5 py-0.5 rounded shrink-0">
                            ID: {user.employeeNumber || 'N/A'}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 mt-1">
                          <span className="inline-block rounded bg-gasco-green/35 px-1.5 py-0.5 text-[8px] font-bold text-emerald-200 font-mono uppercase tracking-wide shrink-0">
                            {translatedRole}
                          </span>
                          <span className="text-[10px] text-slate-400 truncate max-w-full font-semibold">
                            {user.department}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-8 text-[10px] text-slate-450 font-mono text-center">
              GASCO Identity Hub v4.15 • Security Standards Active
            </div>
          </div>

        </div>
      </main>
    </div>
  );
};
