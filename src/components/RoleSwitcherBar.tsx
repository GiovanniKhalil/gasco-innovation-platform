/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { usePlatform } from '../context/PlatformContext';
import { RoleType } from '../types';
import { ShieldCheck, UserCheck, Key, Eye, User, Layers } from 'lucide-react';
import { motion } from 'motion/react';

export const RoleSwitcherBar: React.FC = () => {
  const { activeRole, rolesList, switchRole, currentUser, loginWithUser, language } = usePlatform();
  const isAr = language === 'ar';

  const getRoleDescription = (role: RoleType) => {
    switch (role) {
      case 'Employee':
        return 'Create and edit draft ideas, submit them to the workflow, and respond to further information requests from coordinators.';
      case 'Coordinator':
        return 'Review newly submitted ideas, assign technical evaluators, request more information from authors, or close non-viable proposals.';
      case 'Evaluator':
        return 'Assess technical feasibility and business value of ideas, fill in scorecards, provide audit logs, and recommend trials.';
      case 'Committee':
        return 'View scored portfolios, authorize ideas for active trial stages, allocate budgets, track progress, and close/sign-off completed innovations.';
      case 'IdeaOwner':
        return 'Submit innovative ideas and track their progress, status updates, and comments directly on a simplified 2-tab layout.';
      case 'GovPermissions':
        return 'Manage system-wide user credentials, edit roles, assign permissions, search employee records, and map employees to specific roles.';
      case 'DeptManager':
        return 'Manage department staff assignments to sequential stages, view high-level filtered dashboards, and print/export portfolios.';
    }
  };

  const getRoleBadgeColor = (role: RoleType) => {
    switch (role) {
      case 'Employee':
        return 'text-blue-400 bg-blue-500/10 border-blue-500/30';
      case 'Coordinator':
        return 'text-amber-400 bg-amber-500/10 border-amber-500/30';
      case 'Evaluator':
        return 'text-purple-400 bg-purple-500/10 border-purple-500/30';
      case 'Committee':
        return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
      case 'IdeaOwner':
        return 'text-pink-400 bg-pink-500/10 border-pink-500/30';
      case 'GovPermissions':
        return 'text-rose-400 bg-rose-500/10 border-rose-500/30';
      case 'DeptManager':
        return 'text-teal-400 bg-teal-500/10 border-teal-500/30';
    }
  };

  // Extract distinct role personas for main bar
  const mainRolePersonas = React.useMemo(() => {
    const roles: RoleType[] = ['IdeaOwner', 'Evaluator', 'Employee', 'DeptManager', 'GovPermissions'];
    return roles.map(role => rolesList.find(u => u.role === role)).filter(Boolean) as typeof rolesList;
  }, [rolesList]);

  // Stage employees list for sub-switcher
  const stageEmployees = React.useMemo(() => {
    return rolesList.filter(u => u.role === 'Employee' && u.assignedStage !== undefined);
  }, [rolesList]);

  return (
    <div id="role-switcher-container" className="sticky top-0 z-50 border-b border-[#002D62]/20 bg-gasco-dark px-4 py-2.5 shadow-md">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-3">
        
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          {/* Panel Badge */}
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gasco-green/10 text-gasco-green border border-gasco-green/20">
              <Eye className="h-4 w-4" />
            </div>
            <div>
              <h5 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Prototype Sandbox</h5>
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-gasco-green animate-pulse"></span>
                <p className="text-[10px] font-semibold text-emerald-400">GASCO Interactive Engine Active</p>
              </div>
            </div>
          </div>

          {/* Roles Segmented Selector */}
          <div id="roles-selector-group" className="flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-950 p-1 border border-slate-800/80">
            {mainRolePersonas.map((user) => {
              const isActive = activeRole === user.role;
              return (
                <button
                  id={`role-btn-${user.role}`}
                  key={user.id}
                  onClick={() => switchRole(user.role)}
                  className={`relative flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-200 cursor-pointer ${
                    isActive
                      ? 'text-white shadow-sm'
                      : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
                  }`}
                >
                  <img
                    src={user.avatar}
                    alt={user.role}
                    referrerPolicy="no-referrer"
                    className={`h-4.5 w-4.5 rounded-full object-cover border ${
                      isActive ? 'border-white/30' : 'border-slate-700'
                    }`}
                  />
                  <span className="hidden sm:inline">View as</span>
                  <span>{isAr ? (user.role === 'IdeaOwner' ? 'صاحب الفكرة' : user.role === 'Evaluator' ? 'المقيّم (الفرز المبدئي)' : user.role === 'DeptManager' ? 'مدير القسم' : user.role === 'GovPermissions' ? 'إسماعيل الصلاحيات' : 'الموظفين (حسب المرحلة)') : user.role}</span>
                  {isActive && (
                    <motion.span
                      layoutId="activeRoleIndicator"
                      className="absolute inset-0 -z-10 rounded-lg bg-gasco-green"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Active Role Rights Brief */}
          <div className="hidden max-w-sm flex-1 items-center justify-end gap-2 text-right lg:flex">
            <div className="min-w-0">
              <span className={`inline-block rounded px-1.5 py-0.5 text-[9px] font-bold uppercase border tracking-wider ${getRoleBadgeColor(activeRole)}`}>
                {activeRole} Capabilities
              </span>
              <p className="mt-0.5 truncate text-[10px] font-medium text-slate-400">
                {getRoleDescription(activeRole)}
              </p>
            </div>
          </div>
        </div>

        {/* Sub-strip for Stage Employees testing */}
        {activeRole === 'Employee' && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-2 text-xs">
            <div className="flex items-center gap-2 text-slate-300 font-bold">
              <Layers className="h-3.5 w-3.5 text-gasco-green" />
              <span className="text-[11px] text-teal-300">{isAr ? 'اختر موظف مرحلة محددة للتجربة:' : 'Select Stage Employee:'}</span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {stageEmployees.map((emp) => {
                const isCurrentEmp = currentUser.id === emp.id;
                return (
                  <button
                    key={emp.id}
                    onClick={() => loginWithUser(emp)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer flex items-center gap-1.5 border ${
                      isCurrentEmp
                        ? 'bg-gasco-green text-slate-950 border-gasco-green shadow-sm'
                        : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700 hover:bg-slate-850'
                    }`}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
                    <span>{emp.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
