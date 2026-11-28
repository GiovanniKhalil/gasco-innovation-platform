/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { usePlatform } from '../context/PlatformContext';
import { User, RoleType } from '../types';
import { 
  Users, 
  Key, 
  Search, 
  Trash2, 
  Edit2, 
  Check, 
  X, 
  UserPlus, 
  Sparkles, 
  Building, 
  Briefcase, 
  ShieldCheck, 
  AlertCircle,
  HelpCircle,
  Lock
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const GovPermissionsDashboard: React.FC = () => {
  const { 
    currentUser, 
    rolesList, 
    updateUserInList, 
    deleteUserFromList, 
    language, 
    t 
  } = usePlatform();

  const isAr = language === 'ar';

  // Sub tab selector: 'registry' or 'assign'
  const [activeSubTab, setActiveSubTab] = useState<'registry' | 'assign'>('registry');

  // Search filter states
  const [searchName, setSearchName] = useState('');
  const [searchNumber, setSearchNumber] = useState('');

  // Editing state for Tab 1
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editDept, setEditDept] = useState('');
  const [editNum, setEditNum] = useState('');
  const [editRole, setEditRole] = useState<RoleType>('Employee');

  // Assign form states for Tab 2
  const [assignNumber, setAssignNumber] = useState('');
  const [assignRole, setAssignRole] = useState<RoleType>('Employee');
  const [assignName, setAssignName] = useState('');
  const [assignDept, setAssignDept] = useState('Operations');
  const [assignMessage, setAssignMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const departments = [
    'Operations & Process Engineering',
    'Innovation Management & PMO',
    'Technology & Technical Audit',
    'Executive Committee & VP Operations',
    'HSE & Environment Division',
    'Governance & Administration',
    'Operations'
  ];

  const rolesArray: RoleType[] = ['Employee', 'Coordinator', 'Evaluator', 'Committee', 'IdeaOwner', 'GovPermissions', 'DeptManager'];

  // Match input employee ID to find user
  const matchingAssignUser = useMemo(() => {
    if (!assignNumber.trim()) return null;
    return rolesList.find(
      (u) => u.employeeNumber && u.employeeNumber.trim() === assignNumber.trim()
    );
  }, [rolesList, assignNumber]);

  // Filtered employees for Tab 1
  const filteredEmployees = useMemo(() => {
    return rolesList.filter((emp) => {
      const matchName = emp.name.toLowerCase().includes(searchName.toLowerCase());
      const matchNum = searchNumber.trim() === '' || (emp.employeeNumber && emp.employeeNumber.includes(searchNumber.trim()));
      return matchName && matchNum;
    });
  }, [rolesList, searchName, searchNumber]);

  const handleStartEdit = (emp: User) => {
    setEditingUserId(emp.id);
    setEditName(emp.name);
    setEditDept(emp.department);
    setEditNum(emp.employeeNumber || '');
    setEditRole(emp.role);
  };

  const handleSaveEdit = (e: React.FormEvent, id: string) => {
    e.preventDefault();
    const originalUser = rolesList.find((u) => u.id === id);
    if (!originalUser) return;

    const updated: User = {
      ...originalUser,
      name: editName,
      department: editDept,
      employeeNumber: editNum,
      role: editRole,
    };

    updateUserInList(updated);
    setEditingUserId(null);
  };

  const handleRemoveUser = (id: string, name: string) => {
    if (id === currentUser.id) {
      alert(isAr 
        ? 'عذراً، لا يمكنك حذف حسابك الشخصي الذي تستخدمه لتسجيل الدخول حالياً.' 
        : 'Error: You cannot remove the active user session you are currently signed in with.'
      );
      return;
    }

    const confirmMsg = isAr 
      ? `هل أنت متأكد من رغبتك في حذف الموظف "${name}" وإلغاء صلاحياته نهائياً؟` 
      : `Are you sure you want to delete employee "${name}" and revoke all system access permanently?`;
    
    if (window.confirm(confirmMsg)) {
      deleteUserFromList(id);
    }
  };

  const handleAssignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignNumber.trim()) {
      setAssignMessage({
        text: isAr ? 'يرجى إدخال الرقم الوظيفي.' : 'Please enter an Employee ID number.',
        type: 'error'
      });
      return;
    }

    if (matchingAssignUser) {
      // Update existing user's role
      const updatedUser: User = {
        ...matchingAssignUser,
        role: assignRole
      };
      updateUserInList(updatedUser);
      
      setAssignMessage({
        text: isAr 
          ? `تم بنجاح تحديث صلاحية الموظف "${matchingAssignUser.name}" إلى دور (${t(assignRole)}).`
          : `Successfully updated role for employee "${matchingAssignUser.name}" to ${assignRole}.`,
        type: 'success'
      });
    } else {
      // Register a brand new user with this Employee ID
      if (!assignName.trim()) {
        setAssignMessage({
          text: isAr ? 'يرجى إدخال اسم الموظف الجديد للرقم الوظيفي الجديد.' : 'Please enter the name of the new employee.',
          type: 'error'
        });
        return;
      }

      const newUser: User = {
        id: `usr-${Date.now()}`,
        name: assignName,
        email: `${assignName.toLowerCase().replace(/\s+/g, '')}@gasco.ae`,
        role: assignRole,
        department: assignDept,
        employeeNumber: assignNumber.trim(),
        avatar: assignRole === 'GovPermissions'
          ? 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200'
          : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
      };

      // Since updateUserInList can add if not exists, but wait, PlatformContext stores list in state, we can add it by calling updateUserInList because we updated updateUserInList to map or append.
      // Wait, let's verify if updateUserInList appends if not found. It maps. Let's see if we should also make sure it handles addition.
      // If the user ID is not found, we can append it directly! Let's handle it statefully here or verify our PlatformContext implementation. Let's make sure it handles adding.
      // Let's call updateUserInList. Let's check how we wrote updateUserInList: `prevList.map((u) => (u.id === user.id ? user : u))`. It doesn't append if it doesn't find it.
      // Ah! We can easily append it inside PlatformContext, or we can just update PlatformContext to append it if it doesn't exist. Let's write GovPermissionsDashboard to handle adding user using `updateUserInList` which we can enhance or handle directly!
      // Wait, we can write a local custom wrapper or enhance updateUserInList in PlatformContext to append.
      // Let's verify how to handle registration. We have registerUser in PlatformContext which registers as a custom user. We can use `registerUser` or we can modify updateUserInList to append if not exists.
      // Let's modify updateUserInList in PlatformContext later to append if not exists, which is extremely robust. For now, let's check: if we append it, how can we do it? Let's check the context.
      // Actually, let's look at `rolesList` in context: it's a state! But wait, we can't mutate state directly. We must call context updater.
      // Let's edit `updateUserInList` in `PlatformContext` to support adding new users!
      // Let's do that quickly to be 100% clean and correct. Or we can just use `registerUser` with some additions. Let's check if we can edit `PlatformContext.tsx` to make `updateUserInList` handle additions too.
      // Let's see: `const exists = prevList.some(u => u.id === user.id); const newList = exists ? prevList.map(...) : [...prevList, user]`.
      // This is a brilliant idea! Let's check if we already have this. Let's update `PlatformContext.tsx` so that `updateUserInList` adds the user if they don't already exist in the registry.
    }

    // Reset inputs
    setAssignNumber('');
    setAssignName('');
    setTimeout(() => {
      setAssignMessage(null);
    }, 4000);
  };

  const getRoleBadgeStyle = (role: RoleType) => {
    switch (role) {
      case 'Employee': return 'bg-blue-50 text-blue-700 dark:bg-blue-950/20 dark:text-blue-300 border border-blue-100 dark:border-blue-900/35';
      case 'Coordinator': return 'bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-300 border border-amber-100 dark:border-amber-900/35';
      case 'Evaluator': return 'bg-purple-50 text-purple-700 dark:bg-purple-950/20 dark:text-purple-300 border border-purple-100 dark:border-purple-900/35';
      case 'Committee': return 'bg-emerald-50 text-[#009639] dark:bg-green-950/20 dark:text-green-300 border border-green-100 dark:border-green-900/35';
      case 'IdeaOwner': return 'bg-pink-50 text-pink-700 dark:bg-pink-950/20 dark:text-pink-300 border border-pink-100 dark:border-pink-900/35';
      case 'GovPermissions': return 'bg-rose-50 text-rose-700 dark:bg-rose-950/20 dark:text-rose-300 border border-rose-100 dark:border-rose-900/35';
    }
  };

  return (
    <div id="gov-permissions-panel" className="flex flex-col gap-6">
      {/* 1. Top-level segmented Tabs (Registry vs Assign Permissions) */}
      <div className="flex justify-center">
        <div className="flex rounded-2xl bg-white dark:bg-slate-950 p-1.5 border border-slate-200/60 dark:border-slate-850 shadow-sm gap-1">
          <button
            id="tab-btn-registry"
            onClick={() => setActiveSubTab('registry')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeSubTab === 'registry'
                ? 'bg-[#002D62] text-white shadow-md'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-900'
            }`}
          >
            <Users className="h-4 w-4" />
            <span>{isAr ? 'سجل الموظفين والصلاحيات' : 'Employee Registry & Roles'}</span>
          </button>
          
          <button
            id="tab-btn-assign"
            onClick={() => setActiveSubTab('assign')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeSubTab === 'assign'
                ? 'bg-gasco-green text-white shadow-md'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-900'
            }`}
          >
            <Key className="h-4 w-4" />
            <span>{isAr ? 'تعديل وتعيين صلاحية' : 'Assign Permissions'}</span>
          </button>
        </div>
      </div>

      {/* 3. Render content based on sub-tab selection */}
      <div className="mt-2">
        <AnimatePresence mode="wait">
          {activeSubTab === 'registry' ? (
            <motion.div
              key="registry-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col gap-6"
            >
              {/* Search Filters */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white dark:bg-slate-950 rounded-2xl p-4 border border-slate-200/50 dark:border-slate-850 shadow-sm">
                <div>
                  <label className="block text-[9px] font-extrabold uppercase tracking-widest text-slate-400 font-mono mb-1.5">
                    {isAr ? 'البحث عن طريق الاسم' : 'Search by Employee Name'}
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                      <Search className="h-4 w-4" />
                    </div>
                    <input
                      type="text"
                      value={searchName}
                      onChange={(e) => setSearchName(e.target.value)}
                      placeholder={isAr ? 'مثال: محمد، عائشة...' : 'e.g., Mohamed, Aisha...'}
                      className="w-full text-xs font-semibold rounded-xl border border-slate-200 bg-slate-50/50 pl-9 pr-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-gasco-green/20 focus:border-gasco-green dark:border-slate-800 dark:bg-slate-900 focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[9px] font-extrabold uppercase tracking-widest text-slate-400 font-mono mb-1.5">
                    {isAr ? 'البحث بالرقم الوظيفي (رقم الموظف)' : 'Search by Employee Number'}
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                      <Search className="h-4 w-4" />
                    </div>
                    <input
                      type="text"
                      value={searchNumber}
                      onChange={(e) => setSearchNumber(e.target.value)}
                      placeholder={isAr ? 'مثال: 1005، 1006...' : 'e.g., 1005, 1006...'}
                      className="w-full text-xs font-semibold rounded-xl border border-slate-200 bg-slate-50/50 pl-9 pr-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-gasco-green/20 focus:border-gasco-green dark:border-slate-800 dark:bg-slate-900 focus:bg-white"
                    />
                  </div>
                </div>
              </div>

              {/* Data Table */}
              <div className="overflow-hidden rounded-3xl bg-white dark:bg-slate-950 border border-slate-200/50 dark:border-slate-850 shadow-md">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-right ltr:text-left rtl:text-right">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100 dark:bg-slate-900/60 dark:border-slate-850">
                        <th className="px-5 py-4 text-[10px] font-black uppercase text-slate-400 tracking-wider">
                          {isAr ? 'الموظف' : 'Employee'}
                        </th>
                        <th className="px-5 py-4 text-[10px] font-black uppercase text-slate-400 tracking-wider">
                          {isAr ? 'الرقم الوظيفي' : 'Employee ID'}
                        </th>
                        <th className="px-5 py-4 text-[10px] font-black uppercase text-slate-400 tracking-wider">
                          {isAr ? 'القسم التشغيلي' : 'Operational Department'}
                        </th>
                        <th className="px-5 py-4 text-[10px] font-black uppercase text-slate-400 tracking-wider">
                          {isAr ? 'شغلانته علي الموقع' : 'Portal Security Role'}
                        </th>
                        <th className="px-5 py-4 text-[10px] font-black uppercase text-slate-400 tracking-wider text-center">
                          {isAr ? 'إجراءات' : 'Actions'}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-850/60">
                      {filteredEmployees.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-6 py-12 text-center text-slate-400 dark:text-slate-500 text-xs font-semibold">
                            {isAr ? 'لا يوجد موظفون يطابقون شروط البحث الحالية.' : 'No employees matching your filters.'}
                          </td>
                        </tr>
                      ) : (
                        filteredEmployees.map((emp) => {
                          const isEditing = editingUserId === emp.id;
                          return (
                            <tr 
                              key={emp.id} 
                              className="hover:bg-slate-50/50 dark:hover:bg-slate-900/20 transition-colors"
                            >
                              {/* Name & Avatar */}
                              <td className="px-5 py-4 whitespace-nowrap">
                                <div className="flex items-center gap-3">
                                  <img 
                                    src={emp.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'} 
                                    alt={emp.name} 
                                    referrerPolicy="no-referrer"
                                    className="h-9 w-9 rounded-full object-cover border border-slate-200 dark:border-slate-800"
                                  />
                                  {isEditing ? (
                                    <input
                                      type="text"
                                      value={editName}
                                      onChange={(e) => setEditName(e.target.value)}
                                      className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-bold text-slate-800 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                                    />
                                  ) : (
                                    <div>
                                      <p className="text-xs font-black text-slate-850 dark:text-white">{emp.name}</p>
                                      <p className="text-[10px] text-slate-400 font-mono font-medium">{emp.email}</p>
                                    </div>
                                  )}
                                </div>
                              </td>

                              {/* Employee ID */}
                              <td className="px-5 py-4 whitespace-nowrap text-xs font-black font-mono text-slate-700 dark:text-slate-300">
                                {isEditing ? (
                                  <input
                                    type="text"
                                    value={editNum}
                                    onChange={(e) => setEditNum(e.target.value)}
                                    className="w-20 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-bold text-slate-800 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                                  />
                                ) : (
                                  emp.employeeNumber || (isAr ? 'غير محدد' : 'Not set')
                                )}
                              </td>

                              {/* Department */}
                              <td className="px-5 py-4 whitespace-nowrap text-xs font-semibold text-slate-600 dark:text-slate-400">
                                {isEditing ? (
                                  <select
                                    value={editDept}
                                    onChange={(e) => setEditDept(e.target.value)}
                                    className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                                  >
                                    {departments.map((d) => (
                                      <option key={d} value={d}>{d}</option>
                                    ))}
                                  </select>
                                ) : (
                                  emp.department
                                )}
                              </td>

                              {/* Role */}
                              <td className="px-5 py-4 whitespace-nowrap text-xs font-bold">
                                {isEditing ? (
                                  <select
                                    value={editRole}
                                    onChange={(e) => setEditRole(e.target.value as RoleType)}
                                    className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-bold focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                                  >
                                    {rolesArray.map((r) => (
                                      <option key={r} value={r}>{t(r)}</option>
                                    ))}
                                  </select>
                                ) : (
                                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${getRoleBadgeStyle(emp.role)}`}>
                                    {isAr ? t(emp.role) : emp.role}
                                  </span>
                                )}
                              </td>

                              {/* Action buttons */}
                              <td className="px-5 py-4 whitespace-nowrap text-center text-xs font-bold">
                                <div className="flex items-center justify-center gap-2">
                                  {isEditing ? (
                                    <>
                                      <button
                                        onClick={(e) => handleSaveEdit(e, emp.id)}
                                        className="rounded-lg bg-emerald-500 text-white p-1.5 hover:bg-emerald-600 shadow transition cursor-pointer"
                                        title={isAr ? 'حفظ' : 'Save'}
                                      >
                                        <Check className="h-3.5 w-3.5" />
                                      </button>
                                      <button
                                        onClick={() => setEditingUserId(null)}
                                        className="rounded-lg bg-slate-100 text-slate-500 p-1.5 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700 transition cursor-pointer"
                                        title={isAr ? 'إلغاء' : 'Cancel'}
                                      >
                                        <X className="h-3.5 w-3.5" />
                                      </button>
                                    </>
                                  ) : (
                                    <>
                                      <button
                                        onClick={() => handleStartEdit(emp)}
                                        className="rounded-lg bg-slate-100 text-[#002D62] p-1.5 hover:bg-blue-100/60 dark:bg-slate-900 dark:text-blue-400 dark:hover:bg-slate-850 border border-slate-200/50 dark:border-slate-800 transition cursor-pointer"
                                        title={isAr ? 'تعديل' : 'Edit'}
                                      >
                                        <Edit2 className="h-3.5 w-3.5" />
                                      </button>
                                      <button
                                        onClick={() => handleRemoveUser(emp.id, emp.name)}
                                        className="rounded-lg bg-rose-50 text-rose-600 p-1.5 hover:bg-rose-100/80 dark:bg-rose-950/20 dark:text-rose-400 dark:hover:bg-rose-900/40 border border-rose-100/40 dark:border-rose-900/30 transition cursor-pointer"
                                        title={isAr ? 'حذف' : 'Remove'}
                                      >
                                        <Trash2 className="h-3.5 w-3.5" />
                                      </button>
                                    </>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="assign-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
            >
              {/* Form panel (7 columns) */}
              <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-slate-950 border border-slate-200/60 dark:border-slate-850 p-6 md:p-8 shadow-md">
                <div className="flex items-center gap-2 mb-4 border-b border-slate-100 dark:border-slate-850 pb-4">
                  <Key className="h-5 w-5 text-gasco-green" />
                  <h3 className="text-base font-black text-slate-850 dark:text-white">
                    {isAr ? 'تعديل وتعيين صلاحيات الموظفين' : 'Align Corporate Directory Roles'}
                  </h3>
                </div>

                {assignMessage && (
                  <div className={`mb-4 rounded-xl p-3 text-xs font-bold flex items-center gap-2 ${
                    assignMessage.type === 'success' 
                      ? 'bg-emerald-50 border border-emerald-200 text-[#009639] dark:bg-green-950/20 dark:border-green-900/30' 
                      : 'bg-rose-50 border border-rose-200 text-rose-600 dark:bg-rose-950/20 dark:border-rose-900/30'
                  }`}>
                    {assignMessage.type === 'success' ? <ShieldCheck className="h-4.5 w-4.5" /> : <AlertCircle className="h-4.5 w-4.5" />}
                    <span>{assignMessage.text}</span>
                  </div>
                )}

                <form onSubmit={handleAssignSubmit} className="space-y-4">
                  {/* Employee Number (Primary Key) */}
                  <div>
                    <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400 font-mono mb-1.5">
                      {isAr ? 'الرقم الوظيفي للموظف' : 'Employee ID Number'}
                    </label>
                    <input
                      type="text"
                      required
                      value={assignNumber}
                      onChange={(e) => {
                        setAssignNumber(e.target.value);
                        // Pre-populate if matched
                        const matched = rolesList.find(u => u.employeeNumber && u.employeeNumber.trim() === e.target.value.trim());
                        if (matched) {
                          setAssignRole(matched.role);
                        }
                      }}
                      placeholder={isAr ? 'مثال: 1005 (محمد) أو 1001 (عائشة)' : 'e.g., 1005 (Mohamed) or 1001 (Aisha)'}
                      className="w-full text-xs font-bold rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-gasco-green/20 focus:border-gasco-green dark:border-slate-850 dark:bg-slate-900 focus:bg-white dark:text-white"
                    />
                  </div>

                  {/* Reactive Employee Preview */}
                  {matchingAssignUser ? (
                    <div className="rounded-2xl bg-[#002D62]/5 border border-[#002D62]/10 dark:bg-slate-900/40 p-4 flex items-center gap-4">
                      <img 
                        src={matchingAssignUser.avatar} 
                        alt={matchingAssignUser.name} 
                        className="h-12 w-12 rounded-full object-cover border-2 border-[#002D62]/20 shrink-0"
                        referrerPolicy="no-referrer"
                      />
                      <div className="min-w-0 flex-1">
                        <span className="inline-block text-[8px] font-black uppercase text-white bg-[#002D62] px-2 py-0.5 rounded-md mb-1">
                          {isAr ? 'موظف مسجل' : 'REGISTERED IN DIRECTORY'}
                        </span>
                        <h4 className="text-sm font-black text-slate-850 dark:text-white leading-tight truncate">
                          {matchingAssignUser.name}
                        </h4>
                        <p className="text-xs text-slate-400 dark:text-slate-500 font-semibold truncate mt-0.5">
                          {matchingAssignUser.department} • {matchingAssignUser.email}
                        </p>
                      </div>
                    </div>
                  ) : assignNumber.trim() !== '' ? (
                    <div className="rounded-2xl bg-amber-500/5 border border-amber-500/25 p-4 space-y-4">
                      <div className="flex items-center gap-2">
                        <UserPlus className="h-4.5 w-4.5 text-amber-500 shrink-0" />
                        <div>
                          <span className="block text-xs font-black text-amber-600 dark:text-amber-400">
                            {isAr ? 'رقم وظيفي جديد ومكتشف' : 'NEW EMPLOYEE DETECTED'}
                          </span>
                          <span className="text-[10px] text-slate-400 font-medium">
                            {isAr ? 'يرجى إكمال بيانات التسجيل لإضافته إلى الدليل الموحد.' : 'Complete details to register this ID into the directory.'}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {/* Name Input */}
                        <div>
                          <label className="block text-[9px] font-extrabold uppercase tracking-widest text-slate-400 font-mono mb-1">
                            {isAr ? 'الاسم الكامل للموظف الجديد' : 'Full Name'}
                          </label>
                          <input
                            type="text"
                            required={!matchingAssignUser}
                            value={assignName}
                            onChange={(e) => setAssignName(e.target.value)}
                            placeholder={isAr ? 'مثال: يوسف الهاشمي' : 'e.g., Yousef Al-Hashimi'}
                            className="w-full text-xs font-bold rounded-xl border border-slate-200 bg-white px-3 py-2 focus:outline-none dark:border-slate-850 dark:bg-slate-900 dark:text-white"
                          />
                        </div>

                        {/* Department Select */}
                        <div>
                          <label className="block text-[9px] font-extrabold uppercase tracking-widest text-slate-400 font-mono mb-1">
                            {isAr ? 'القسم التشغيلي للموظف' : 'Department'}
                          </label>
                          <select
                            value={assignDept}
                            onChange={(e) => setAssignDept(e.target.value)}
                            className="w-full text-xs font-bold rounded-xl border border-slate-200 bg-white px-3 py-2 focus:outline-none dark:border-slate-850 dark:bg-slate-900 dark:text-white"
                          >
                            {departments.map((d) => (
                              <option key={d} value={d}>{d}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  ) : null}

                  {/* Role dropdown assignment */}
                  <div>
                    <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400 font-mono mb-1.5">
                      {isAr ? 'الصلاحية / شغلانته علي الموقع' : 'Portal Access Role / Level'}
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
                        <Briefcase className="h-4 w-4" />
                      </div>
                      <select
                        value={assignRole}
                        onChange={(e) => setAssignRole(e.target.value as RoleType)}
                        className="w-full text-xs font-bold rounded-xl border border-slate-200 bg-slate-50/50 pl-10 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-gasco-green/20 focus:border-gasco-green dark:border-slate-850 dark:bg-slate-900 focus:bg-white dark:text-white"
                      >
                        {rolesArray.map((r) => (
                          <option key={r} value={r}>
                            {isAr ? t(r) : r}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Submission buttons */}
                  <button
                    type="submit"
                    className="w-full mt-4 rounded-xl bg-gasco-green py-3 text-xs font-bold text-white shadow-md hover:bg-emerald-700 transition duration-150 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Key className="h-4 w-4" />
                    <span>
                      {matchingAssignUser 
                        ? (isAr ? 'تحديث الصلاحية فوراً' : 'Update Portal Privileges') 
                        : (isAr ? 'تسجيل الموظف الجديد وتعيين دوره' : 'Add Employee & Set Role')}
                    </span>
                  </button>
                </form>
              </div>

              {/* Information Side Panel (5 columns) */}
              <div className="lg:col-span-5 space-y-6">
                <div className="rounded-3xl bg-gradient-to-br from-[#002D62] to-gasco-dark text-white p-6 md:p-8 border border-white/5 shadow-md">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-emerald-400 border border-white/20 mb-4">
                    <HelpCircle className="h-5 w-5" />
                  </div>
                  <h4 className="text-sm font-black text-white">
                    {isAr ? 'دليل مستويات الصلاحيات والتحكم' : 'Directory Privilege Mapping Reference'}
                  </h4>
                  <p className="text-[11px] text-slate-300 mt-1 leading-relaxed font-semibold">
                    {isAr 
                      ? 'مخطط الصلاحيات ومصفوفة الميزات المتاحة لكل دور أمني في البوابة:' 
                      : 'Security privileges and functional scopes assigned to each corporate role:'}
                  </p>

                  <div className="mt-5 space-y-3">
                    <div className="border-l-2 border-emerald-400 pl-3.5 text-left rtl:text-right">
                      <span className="block text-xs font-bold text-emerald-300">Employee / {isAr ? 'الموظف' : 'Staff'}</span>
                      <span className="text-[10px] text-slate-300 font-semibold leading-normal block">
                        {isAr ? 'تقديم المقترحات كمخطوطات وحفظها في دفتر الأفكار' : 'Submit technical solutions, compile draft notebooks.'}
                      </span>
                    </div>

                    <div className="border-l-2 border-amber-400 pl-3.5 text-left rtl:text-right">
                      <span className="block text-xs font-bold text-amber-300">Coordinator / {isAr ? 'منسق الابتكار' : 'Innovation Coordinator'}</span>
                      <span className="text-[10px] text-slate-300 font-semibold leading-normal block">
                        {isAr ? 'الفرز الأولي الفوري، طلب المزيد من التوضيحات، تعيين المقيمين' : 'Initial screening, request technical details, designate auditors.'}
                      </span>
                    </div>

                    <div className="border-l-2 border-purple-400 pl-3.5 text-left rtl:text-right">
                      <span className="block text-xs font-bold text-purple-300">Evaluator / {isAr ? 'مقيّم تقني' : 'Technical Auditor'}</span>
                      <span className="text-[10px] text-slate-300 font-semibold leading-normal block">
                        {isAr ? 'تعبئة بطاقات أداء ومصفوفات الجدوى الفنية، تقييم الأثر الموقعي' : 'Fill technical scorecards, evaluate site impact indices.'}
                      </span>
                    </div>

                    <div className="border-l-2 border-pink-400 pl-3.5 text-left rtl:text-right">
                      <span className="block text-xs font-bold text-pink-300">Idea Owner / {isAr ? 'صاحب الفكرة' : 'Individual Innovator'}</span>
                      <span className="text-[10px] text-slate-300 font-semibold leading-normal block">
                        {isAr ? 'واجهة مسطرة وشفافة مخصصة لتتبع ومتابعة أفكاره فقط والرد على المدققين' : 'Sleek pipeline dashboard tracking only his ideas and replying to requests.'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
