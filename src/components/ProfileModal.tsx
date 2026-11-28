/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { usePlatform } from '../context/PlatformContext';
import { motion, AnimatePresence } from 'motion/react';
import { X, Lock, Phone, MapPin, User as UserIcon, ShieldAlert, Sparkles, Check } from 'lucide-react';

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200', // Female corporate
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200', // Male corporate
  'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=200', // Female tech
  'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=200', // Male VP
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200', // Female young
];

export const ProfileModal: React.FC = () => {
  const { 
    currentUser, 
    updateCurrentUser, 
    isProfileOpen, 
    setIsProfileOpen, 
    language,
    activeRole,
    t
  } = usePlatform();

  const [name, setName] = useState(currentUser.name);
  const [avatar, setAvatar] = useState(currentUser.avatar);
  const [phone, setPhone] = useState(currentUser.phone || '');
  const [address, setAddress] = useState(currentUser.address || '');
  const [isSavedSuccessfully, setIsSavedSuccessfully] = useState(false);

  const isRTL = language === 'ar';

  if (!isProfileOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateCurrentUser({
      name,
      avatar,
      phone,
      address
    });
    
    setIsSavedSuccessfully(true);
    setTimeout(() => {
      setIsSavedSuccessfully(false);
      setIsProfileOpen(false);
    }, 1500);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
        {/* Backdrop overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setIsProfileOpen(false)}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
        />

        {/* Modal Content */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          transition={{ type: 'spring', duration: 0.4 }}
          className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-slate-150 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0b1e36] text-slate-850 dark:text-slate-100 z-10"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-150 dark:border-slate-800/80 px-6 py-5 bg-gradient-to-r from-gasco-green/5 to-transparent">
            <div>
              <h3 className="font-sans text-lg font-bold text-slate-900 dark:text-white">
                {isRTL ? 'تعديل الملف الشخصي' : 'Edit Profile Settings'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {isRTL 
                  ? 'قم بتحديث معلومات الاتصال وصورة حسابك بمرونة' 
                  : 'Update your contact information and profile picture fluidly.'}
              </p>
            </div>
            <button
              onClick={() => setIsProfileOpen(false)}
              className="rounded-full p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-white transition"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {isSavedSuccessfully ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center justify-center py-12 text-center"
              >
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gasco-green/15 text-gasco-green mb-4">
                  <Check className="h-8 w-8 stroke-[3]" />
                </div>
                <h4 className="text-lg font-bold text-slate-950 dark:text-white">
                  {isRTL ? 'تم حفظ التغييرات بنجاح!' : 'Profile Saved Successfully!'}
                </h4>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
                  {isRTL ? 'تجري الآن مزامنة تحديثات الملف الشخصي عبر البوابة.' : 'Your profile updates are now synchronized across the platform.'}
                </p>
              </motion.div>
            ) : (
              <>
                {/* Profile Picture / Avatar Section */}
                <div className="space-y-3">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-350 block">
                    {isRTL ? 'صورة الملف الشخصي' : 'Profile Picture'}
                  </label>
                  
                  <div className="flex flex-col sm:flex-row items-center gap-5 bg-slate-50 dark:bg-slate-900/40 p-4 rounded-2xl border border-slate-150 dark:border-slate-800">
                    <img
                      src={avatar}
                      alt={currentUser.name}
                      referrerPolicy="no-referrer"
                      className="h-16 w-16 rounded-full object-cover border border-slate-200 dark:border-slate-700 ring-4 ring-gasco-green/10"
                    />
                    
                    <div className="flex-1 space-y-3 w-full">
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {isRTL 
                          ? 'اختر صورة من النماذج المعتمدة أو الصق رابط صورة مخصص:' 
                          : 'Select an approved preset, or paste a custom image URL below:'}
                      </div>
                      
                      {/* Presets */}
                      <div className="flex flex-wrap gap-2.5">
                        {PRESET_AVATARS.map((url, idx) => (
                          <button
                            type="button"
                            key={idx}
                            onClick={() => setAvatar(url)}
                            className={`relative h-10 w-10 rounded-full overflow-hidden border-2 transition hover:scale-105 active:scale-95 ${
                              avatar === url ? 'border-gasco-green ring-2 ring-gasco-green/20' : 'border-transparent'
                            }`}
                          >
                            <img src={url} alt="Preset" className="h-full w-full object-cover" />
                            {avatar === url && (
                              <div className="absolute inset-0 bg-gasco-green/30 flex items-center justify-center">
                                <Check className="h-4 w-4 text-white stroke-[3]" />
                              </div>
                            )}
                          </button>
                        ))}
                      </div>

                      {/* URL input */}
                      <input
                        type="url"
                        placeholder={isRTL ? 'رابط صورة مخصصة (https://...)' : 'Custom image URL (https://...)'}
                        value={avatar}
                        onChange={(e) => setAvatar(e.target.value)}
                        className="w-full text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-gasco-green/30 dark:text-white"
                      />
                    </div>
                  </div>
                </div>

                {/* Grid for Editable and Read-only fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Editable Fields */}
                  <div className="space-y-4">
                    <div className="border-b border-slate-100 dark:border-slate-800 pb-1">
                      <span className="text-xs font-bold text-gasco-green uppercase tracking-wider">
                        {isRTL ? 'معلومات قابلة للتعديل' : 'Editable Information'}
                      </span>
                    </div>

                    {/* Name */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-350 flex items-center gap-1.5">
                        <UserIcon className="h-3.5 w-3.5 text-slate-400" />
                        <span>{isRTL ? 'الاسم الكامل' : 'Full Name'}</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-gasco-green/30 dark:text-white font-medium"
                      />
                    </div>

                    {/* Phone */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-350 flex items-center gap-1.5">
                        <Phone className="h-3.5 w-3.5 text-slate-400" />
                        <span>{isRTL ? 'رقم التليفون' : 'Phone Number'}</span>
                      </label>
                      <input
                        type="tel"
                        placeholder={isRTL ? 'مثال: +971 50 123 4567' : 'e.g. +971 50 123 4567'}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-gasco-green/30 dark:text-white font-medium"
                      />
                    </div>

                    {/* Address */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-350 flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" />
                        <span>{isRTL ? 'العنوان' : 'Address'}</span>
                      </label>
                      <input
                        type="text"
                        placeholder={isRTL ? 'المدينة، الإمارات العربية المتحدة' : 'City, United Arab Emirates'}
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        className="w-full text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-gasco-green/30 dark:text-white font-medium"
                      />
                    </div>
                  </div>

                  {/* Secure Read-only Fields */}
                  <div className="space-y-4">
                    <div className="border-b border-slate-100 dark:border-slate-800 pb-1 flex items-center gap-1.5">
                      <Lock className="h-3.5 w-3.5 text-slate-400" />
                      <span className="text-xs font-bold text-amber-500 uppercase tracking-wider">
                        {isRTL ? 'بيانات مؤمنة وثابتة' : 'Secure Read-Only Data'}
                      </span>
                    </div>

                    {/* Email */}
                    <div className="space-y-1.5 opacity-75">
                      <label className="text-xs font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                        <Lock className="h-3 w-3" />
                        <span>{isRTL ? 'البريد الإلكتروني للشركة' : 'Corporate Email'}</span>
                        <span className="text-[9px] text-amber-600 dark:text-amber-400 font-semibold">({isRTL ? 'ثابت' : 'Fixed'})</span>
                      </label>
                      <div className="w-full text-xs rounded-xl border border-slate-200 dark:border-slate-800/80 bg-slate-100 dark:bg-slate-900/60 px-3 py-2.5 text-slate-500 dark:text-slate-400 font-mono select-none cursor-not-allowed">
                        {currentUser.email}
                      </div>
                    </div>

                    {/* Password */}
                    <div className="space-y-1.5 opacity-75">
                      <label className="text-xs font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                        <Lock className="h-3 w-3" />
                        <span>{isRTL ? 'الرمز السري' : 'Password'}</span>
                        <span className="text-[9px] text-amber-600 dark:text-amber-400 font-semibold">({isRTL ? 'ثابت ومحمي' : 'Fixed & Protected'})</span>
                      </label>
                      <div className="w-full text-xs rounded-xl border border-slate-200 dark:border-slate-800/80 bg-slate-100 dark:bg-slate-900/60 px-3 py-2.5 text-slate-500 dark:text-slate-400 font-mono select-none cursor-not-allowed">
                        ••••••••••••
                      </div>
                    </div>

                    {/* Job / Role & Dept */}
                    <div className="space-y-1.5 opacity-75">
                      <label className="text-xs font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                        <Lock className="h-3 w-3" />
                        <span>{isRTL ? 'القسم والوظيفة المؤسسية' : 'Corporate Job Title & Dept'}</span>
                        <span className="text-[9px] text-amber-600 dark:text-amber-400 font-semibold">({isRTL ? 'غير قابل للتعديل' : 'Non-editable'})</span>
                      </label>
                      <div className="w-full text-xs rounded-xl border border-slate-200 dark:border-slate-800/80 bg-slate-100 dark:bg-slate-900/60 px-3 py-2.5 text-slate-500 dark:text-slate-400 font-medium select-none cursor-not-allowed space-y-1">
                        <div><strong className="text-[10px] text-slate-400 uppercase">{isRTL ? 'الدور:' : 'Role:'}</strong> {currentUser.role}</div>
                        {currentUser.employeeNumber && (
                          <div className="border-t border-slate-200/50 dark:border-slate-800/50 pt-1 mt-1">
                            <strong className="text-[10px] text-slate-400 uppercase">{isRTL ? 'الرقم الوظيفي:' : 'Employee ID:'}</strong> {currentUser.employeeNumber}
                          </div>
                        )}
                        <div className="border-t border-slate-200/50 dark:border-slate-800/50 pt-1 mt-1">
                          <strong className="text-[10px] text-slate-400 uppercase">{isRTL ? 'القسم:' : 'Dept:'}</strong> {currentUser.department}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer Buttons */}
                <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-150 dark:border-slate-800/60">
                  <button
                    type="button"
                    onClick={() => setIsProfileOpen(false)}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-transparent px-4 py-2.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 transition cursor-pointer"
                  >
                    {isRTL ? 'إلغاء' : 'Cancel'}
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-gasco-green hover:bg-gasco-green/90 px-5 py-2.5 text-xs font-bold text-white shadow-md transition cursor-pointer flex items-center gap-1.5"
                  >
                    <Sparkles className="h-4.5 w-4.5" />
                    <span>{isRTL ? 'حفظ التغييرات' : 'Save Changes'}</span>
                  </button>
                </div>
              </>
            )}
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
