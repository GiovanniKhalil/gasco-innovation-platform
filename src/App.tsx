/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { PlatformProvider, usePlatform } from './context/PlatformContext';
import { RoleSwitcherBar } from './components/RoleSwitcherBar';
import { Header } from './components/Header';
import { LoginPage } from './components/LoginPage';
import { ProfileModal } from './components/ProfileModal';
import { IdeaOwnerDashboard } from './components/IdeaOwnerDashboard';
import { GovPermissionsDashboard } from './components/GovPermissionsDashboard';
import { DeptManagerDashboard } from './components/DeptManagerDashboard';
import { EmployeeStageDashboard } from './components/EmployeeStageDashboard';
import { motion, AnimatePresence } from 'motion/react';

function AppContent() {
  const { activeTab, isAuthenticated, isDarkMode, activeRole } = usePlatform();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  const isIdeaOwner = activeRole === 'IdeaOwner';
  const isGovPermissions = activeRole === 'GovPermissions';
  const isDeptManager = activeRole === 'DeptManager';
  const isSimpleLayout = true; // Uniform modern layout for all operational dashboards without sidebars

  return (
    <div className={`flex h-screen flex-col overflow-hidden bg-gasco-bg font-sans text-slate-800 antialiased transition-colors duration-300 ${isDarkMode ? 'dark bg-slate-900 text-slate-100' : ''}`}>
      {/* 1. Global Role Switcher Banner */}
      <RoleSwitcherBar />

      {/* 2. Main Workspace Layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Main Content Pane */}
        <div className="flex flex-1 flex-col overflow-hidden">
          {/* Header */}
          <Header sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

          {/* Tab Viewer Container */}
          <main className="flex-1 overflow-y-auto bg-gasco-bg dark:bg-[#071527] p-6 md:p-8">
            <div className="mx-auto max-w-[1600px]">
              {isIdeaOwner ? (
                <IdeaOwnerDashboard />
              ) : isGovPermissions ? (
                <GovPermissionsDashboard />
              ) : isDeptManager ? (
                <DeptManagerDashboard />
              ) : (
                <EmployeeStageDashboard />
              )}
            </div>
          </main>
        </div>
      </div>
      <ProfileModal />
    </div>
  );
}

export default function App() {
  return (
    <PlatformProvider>
      <AppContent />
    </PlatformProvider>
  );
}

