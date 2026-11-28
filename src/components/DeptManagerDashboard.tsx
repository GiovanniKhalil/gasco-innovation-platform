/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { usePlatform } from '../context/PlatformContext';
import { Idea, IdeaStatus, User, RoleType, ScoreCard } from '../types';
import { IdeasDataTable } from './IdeasDataTable';
import { 
  Sparkles, 
  Layers, 
  Lightbulb, 
  Users, 
  Key, 
  RotateCcw, 
  FileSpreadsheet, 
  Printer, 
  Search, 
  Eye, 
  Check, 
  X, 
  ChevronRight, 
  Clock, 
  User as UserIcon, 
  Building, 
  HelpCircle,
  TrendingUp,
  SlidersHorizontal,
  ChevronDown,
  ShieldCheck,
  Award,
  AlertCircle,
  FileText
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const DeptManagerDashboard: React.FC = () => {
  const { 
    currentUser, 
    ideas, 
    rolesList, 
    stageAssignments, 
    updateStageAssignment, 
    updateUserInList, 
    language, 
    t, 
    updateIdeaStatus,
    logout 
  } = usePlatform();

  const isAr = language === 'ar';

  // Active top tab: 'stages' | 'library' | 'directory' | 'allocation'
  const [activeTab, setActiveTab] = useState<'stages' | 'library' | 'directory' | 'allocation'>('stages');

  // Selected stage in Tab 1
  const [selectedStageId, setSelectedStageId] = useState<number | null>(1);

  // Selected idea in Tab 2 modal
  const [selectedIdeaId, setSelectedIdeaId] = useState<string | null>(null);

  // Search and filter states for Ideas Library
  const [libSearch, setLibSearch] = useState('');
  const [libStatusFilter, setLibStatusFilter] = useState<string>('All');

  // Search state for Employees
  const [empSearch, setEmpSearch] = useState('');

  // Editing state for roles
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editRole, setEditRole] = useState<RoleType>('Employee');

  // Editing state for stage assignments
  const [editingStageId, setEditingStageId] = useState<number | null>(null);
  const [editStageUserId, setEditStageUserId] = useState<string>('');

  // Evaluation states for selected idea
  const [evalAlignment, setEvalAlignment] = useState(7);
  const [evalFeasibility, setEvalFeasibility] = useState(7);
  const [evalValue, setEvalValue] = useState(7);
  const [evalComment, setEvalComment] = useState('');

  // 6 Pipeline Stages matching mock data
  const stagesList = useMemo(() => [
    {
      id: 1,
      titleAr: 'تقديم الفكرة والفرز المبدئي',
      titleEn: 'Idea Submission & Initial Triage',
      descAr: 'التحقق المبدئي وتصنيف قطاع الفكرة والتحقق من الملاءمة الأساسية.',
      descEn: 'Initial validation, sector categorization, and baseline relevance check.',
      statuses: ['Submitted', 'Draft'] as IdeaStatus[],
      badgeColor: 'bg-sky-500/10 text-sky-600 dark:text-sky-400'
    },
    {
      id: 2,
      titleAr: 'الجدوى الفنية والتدقيق الهندسي',
      titleEn: 'Technological Feasibility & Engineering Audit',
      descAr: 'مراجعة تفصيلية للمواصفات الهندسية ومعايير الامتثال ومتطلبات الموقع.',
      descEn: 'Detailed review of engineering specifications, compliance, and field requirements.',
      statuses: ['Under Review'] as IdeaStatus[],
      badgeColor: 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
    },
    {
      id: 3,
      titleAr: 'التقييم الفني والمالي واعتماد الميزانية',
      titleEn: 'Executive Committee Scoring & Budget Authorization',
      descAr: 'اعتماد مصفوفة التقييم وحساب تكاليف التشغيل والرأس مال وتخصيص الميزانية.',
      descEn: 'Full scorecards validation, Capex/Opex assessment, and budget allocation.',
      statuses: ['Needs Info'] as IdeaStatus[],
      badgeColor: 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
    },
    {
      id: 4,
      titleAr: 'التجربة الميدانية والاختبار العملي',
      titleEn: 'On-Site Trial, Telemetry & Pilot Execution',
      descAr: 'الاختبار الميداني النشط وجمع القياسات التشغيلية وبناء النموذج الأولي.',
      descEn: 'Active field testing, performance telemetry, and engineering prototyping.',
      statuses: ['Approved for Trial'] as IdeaStatus[],
      badgeColor: 'bg-teal-500/10 text-teal-600 dark:text-teal-400'
    },
    {
      id: 5,
      titleAr: 'مراجعة معايير السلامة والتكامل الفني',
      titleEn: 'Safety Integrity, Compliance & Final Assessment',
      descAr: 'تدقيق معايير الصحة والسلامة والبيئة وإدارة المخاطر وبناء تقرير التوسع.',
      descEn: 'HSE compliance auditing, risk-mitigation signoff, and scalability report.',
      statuses: ['In Progress'] as IdeaStatus[],
      badgeColor: 'bg-purple-500/10 text-purple-600 dark:text-purple-400'
    },
    {
      id: 6,
      titleAr: 'الاعتماد النهائي وإطلاق الحل رسمياً في النظام',
      titleEn: 'Formal Corporate Deployment & Operations Launch',
      descAr: 'دمج النظام النهائي والتوقيع الرسمي للشركاء وبدء تشغيل الإنتاج الفعلي.',
      descEn: 'Final system integration, official sign-off, and launch to production environment.',
      statuses: ['Completed', 'Closed'] as IdeaStatus[],
      badgeColor: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
    }
  ], []);

  // Filter ideas in a stage
  const getStageIdeasCount = (stageStatuses: IdeaStatus[]) => {
    return ideas.filter((idea) => stageStatuses.includes(idea.status)).length;
  };

  const selectedStage = useMemo(() => {
    return stagesList.find((s) => s.id === selectedStageId) || stagesList[0];
  }, [selectedStageId, stagesList]);

  const stageIdeas = useMemo(() => {
    if (!selectedStage) return [];
    return ideas.filter((idea) => selectedStage.statuses.includes(idea.status));
  }, [ideas, selectedStage]);

  // Filtered list of ideas for Library
  const filteredLibraryIdeas = useMemo(() => {
    return ideas.filter((idea) => {
      const matchesSearch = idea.title.toLowerCase().includes(libSearch.toLowerCase()) || 
                            idea.submittedBy.toLowerCase().includes(libSearch.toLowerCase()) ||
                            (idea.category && idea.category.toLowerCase().includes(libSearch.toLowerCase()));
      const matchesStatus = libStatusFilter === 'All' || idea.status === libStatusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [ideas, libSearch, libStatusFilter]);

  // Selected idea details
  const selectedIdea = useMemo(() => {
    return ideas.find((i) => i.id === selectedIdeaId) || null;
  }, [ideas, selectedIdeaId]);

  // Find assigned employee details for a stage
  const getStageAssignedUser = (stageId: number) => {
    const userId = stageAssignments[stageId];
    return rolesList.find((u) => u.id === userId) || null;
  };

  // Helper to strictly identify department staff (excluding Idea Owners, Governance Admins, and the Manager)
  const isDeptStaff = (u: User) => {
    return u.department === currentUser.department && 
           u.id !== currentUser.id && 
           u.role !== 'IdeaOwner' && 
           u.role !== 'GovPermissions' && 
           u.role !== 'DeptManager';
  };

  // Filtered employees for directory
  const filteredEmployees = useMemo(() => {
    return rolesList.filter((emp) => {
      if (!isDeptStaff(emp)) return false;

      return emp.name.toLowerCase().includes(empSearch.toLowerCase()) ||
             (emp.employeeNumber && emp.employeeNumber.includes(empSearch));
    });
  }, [rolesList, empSearch, currentUser.department, currentUser.id]);

  const handleExportExcel = () => {
    // Generate simple CSV download as simulated Excel export
    let csvContent = 'data:text/csv;charset=utf-8,';
    csvContent += 'ID,Title,Submitted By,Department,Category,Status,Created At\n';
    
    ideas.forEach((idea) => {
      const row = `"${idea.id}","${idea.title.replace(/"/g, '""')}","${idea.submittedBy}","${idea.submittedByDept}","${idea.category}","${idea.status}","${idea.createdAt}"`;
      csvContent += row + '\n';
    });
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `gasco_innovation_report_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSaveRole = (userId: string) => {
    const user = rolesList.find((u) => u.id === userId);
    if (user) {
      updateUserInList({ ...user, role: editRole });
      setEditingUserId(null);
    }
  };

  const handleQuickEvaluationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIdea) return;

    const scoreCard: ScoreCard = {
      alignment: evalAlignment,
      feasibility: evalFeasibility,
      value: evalValue
    };

    updateIdeaStatus(
      selectedIdea.id,
      selectedIdea.status,
      evalComment || (isAr ? 'تم تحديث التقييم بواسطة مدير القسم سليمان' : 'Scorecard updated by Department Manager Sulaiman'),
      scoreCard
    );

    setEvalComment('');
    alert(isAr ? 'تم حفظ التقييم بنجاح' : 'Scorecard saved successfully!');
  };

  const translateStatus = (status: IdeaStatus) => {
    if (isAr) {
      switch (status) {
        case 'Draft': return 'مسودة';
        case 'Submitted': return 'تم التقديم للفرز';
        case 'Under Review': return 'تحت المراجعة والتدقيق';
        case 'Needs Info': return 'بحاجة لتوضيحات';
        case 'Approved for Trial': return 'معتمد للتجربة التشغيلية';
        case 'In Progress': return 'قيد التجربة الميدانية';
        case 'Completed': return 'مكتمل ومُعَمم';
        case 'Closed': return 'مغلق ومؤرشف';
        default: return status;
      }
    }
    return status;
  };

  const getStatusBadgeStyle = (status: IdeaStatus) => {
    switch (status) {
      case 'Draft': return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';
      case 'Submitted': return 'bg-sky-100 text-sky-800 dark:bg-sky-900/30 dark:text-sky-300';
      case 'Under Review': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300';
      case 'Needs Info': return 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300';
      case 'Approved for Trial': return 'bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-300';
      case 'In Progress': return 'bg-purple-100 text-purple-850 dark:bg-purple-900/30 dark:text-purple-300';
      case 'Completed': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300';
      case 'Closed': return 'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-300';
    }
  };

  return (
    <div id="dept-manager-panel" className="flex flex-col gap-6">
      {/* 1. Top-level segmented Horizontal Tabs (No vertical sidebar) */}
      <div className="flex justify-center border-b border-slate-200 dark:border-slate-800 pb-2">
        <div className="flex flex-wrap rounded-2xl bg-white dark:bg-slate-950 p-1.5 border border-slate-200/60 dark:border-slate-850 shadow-sm gap-1">
          <button
            onClick={() => setActiveTab('stages')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'stages'
                ? 'bg-[#002D62] text-white shadow-md'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-900'
            }`}
          >
            <Layers className="h-4 w-4" />
            <span>{isAr ? 'جميع أقسام ومراحل الفرز' : 'Workflow Stages & Steps'}</span>
          </button>
          
          <button
            onClick={() => setActiveTab('library')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'library'
                ? 'bg-[#002D62] text-white shadow-md'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-900'
            }`}
          >
            <Lightbulb className="h-4 w-4" />
            <span>{isAr ? 'مكتبة الأفكار الموحدة' : 'Ideas Library'}</span>
          </button>

          <button
            onClick={() => setActiveTab('directory')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'directory'
                ? 'bg-[#002D62] text-white shadow-md'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-900'
            }`}
          >
            <Users className="h-4 w-4" />
            <span>{isAr ? 'دليل موظفي القسم' : 'Department Employees'}</span>
          </button>

          <button
            onClick={() => setActiveTab('allocation')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'allocation'
                ? 'bg-gasco-green text-white shadow-md'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-900'
            }`}
          >
            <Key className="h-4 w-4" />
            <span>{isAr ? 'تنسيق مصفوفة مهام المراحل' : 'Stage Allocation Matrix'}</span>
          </button>
        </div>
      </div>

      {/* 3. Sub-views rendering */}
      <div className="mt-2">
        <AnimatePresence mode="wait">
          
          {/* TAB 1: Workflow Stages & Steps */}
          {activeTab === 'stages' && (
            <motion.div
              key="stages-view"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
            >
              {/* Left Column: List of Stages Cards (cols 5) */}
              <div className="lg:col-span-5 flex flex-col gap-3">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">
                  {isAr ? 'الأقسام والمراحل الستة للابتكار' : 'Six Innovation Pipeline Stages'}
                </h3>
                
                {stagesList.map((stage) => {
                  const isSelected = selectedStageId === stage.id;
                  const count = getStageIdeasCount(stage.statuses);
                  const assignedEmp = getStageAssignedUser(stage.id);
                  
                  return (
                    <button
                      key={stage.id}
                      onClick={() => setSelectedStageId(stage.id)}
                      className={`flex flex-col gap-3 rounded-2xl border p-4 text-right rtl:text-right ltr:text-left transition-all duration-300 cursor-pointer ${
                        isSelected
                          ? 'bg-[#002D62]/5 border-[#002D62] dark:bg-slate-900/70 dark:border-emerald-500 shadow-sm'
                          : 'bg-white dark:bg-slate-950 border-slate-200/60 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-900/40'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <div className="flex items-center gap-2">
                          <span className="h-6 w-6 rounded-full bg-gasco-green text-white flex items-center justify-center text-xs font-black">
                            {stage.id}
                          </span>
                          <h4 className="text-sm font-black text-slate-850 dark:text-white">
                            {isAr ? stage.titleAr : stage.titleEn}
                          </h4>
                        </div>
                        <span className="text-[10px] font-black px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400">
                          {count} {isAr ? 'أفكار' : 'ideas'}
                        </span>
                      </div>
                      
                      <p className="text-xs text-slate-400 dark:text-slate-500 line-clamp-2 leading-relaxed">
                        {isAr ? stage.descAr : stage.descEn}
                      </p>

                      {/* Assigned Employee Tag */}
                      <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-850/60 pt-3 mt-1 text-[10px]">
                        <span className="text-slate-400 font-semibold">{isAr ? 'الموظف المسؤول عن الفرز:' : 'Assigned Auditor:'}</span>
                        {assignedEmp ? (
                          <div className="flex items-center gap-1.5">
                            <img 
                              src={assignedEmp.avatar} 
                              alt={assignedEmp.name} 
                              className="h-5 w-5 rounded-full object-cover border border-slate-200"
                              referrerPolicy="no-referrer"
                            />
                            <span className="font-bold text-gasco-green">{assignedEmp.name}</span>
                          </div>
                        ) : (
                          <span className="text-rose-500 font-bold">{isAr ? 'غير معيّن!' : 'Unassigned!'}</span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Right Column: Ideas Data Table in Selected Stage (cols 7) */}
              <div className="lg:col-span-7 flex flex-col gap-4">
                <div className="rounded-3xl bg-white dark:bg-slate-950 border border-slate-200/60 dark:border-slate-850 p-6 shadow-sm">
                  <IdeasDataTable
                    ideas={stageIdeas}
                    onSelectIdea={(idea) => setSelectedIdeaId(idea.id)}
                    title={isAr ? `جدول أفكار ${selectedStage.titleAr}` : `Stage ${selectedStage.id} Table`}
                    subtitle={isAr ? selectedStage.descAr : selectedStage.descEn}
                    actionButtonText={isAr ? 'عرض وتدقيق' : 'Inspect'}
                    hideStatusFilter={true}
                    customEmptyText={isAr ? `لا توجد أفكار معلقة في ${selectedStage.titleAr} حالياً.` : `No ideas pending in Stage ${selectedStage.id}.`}
                  />
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 2: Ideas Library */}
          {activeTab === 'library' && (
            <motion.div
              key="library-view"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="rounded-3xl bg-white dark:bg-slate-950 border border-slate-200/60 dark:border-slate-850 p-6 md:p-8 shadow-sm"
            >
              <IdeasDataTable
                ideas={ideas}
                onSelectIdea={(idea) => setSelectedIdeaId(idea.id)}
                title={isAr ? 'مكتبة الأفكار الشاملة والسجل الموحد' : 'Master Innovation Ideas Library'}
                subtitle={isAr ? 'عرض شامل ومباشر لجميع الأفكار في مختلف المراحل مع إمكانية الفرز والتصفية والتصدير' : 'Comprehensive view of all innovation proposals across pipeline stages with instant multi-criteria filtering'}
                actionButtonText={isAr ? 'عرض وتدقيق' : 'Inspect'}
              />
            </motion.div>
          )}

          {/* TAB 3: Department Directory */}
          {activeTab === 'directory' && (
            <motion.div
              key="directory-view"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col gap-6"
            >
              {/* Search Bar */}
              <div className="bg-white dark:bg-slate-950 p-4 rounded-2xl border border-slate-200/50 dark:border-slate-850 shadow-sm">
                <div className="relative w-full md:w-80">
                  <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                    <Search className="h-4 w-4" />
                  </div>
                  <input
                    type="text"
                    value={empSearch}
                    onChange={(e) => setEmpSearch(e.target.value)}
                    placeholder={isAr ? 'البحث بالاسم، الرقم الوظيفي، أو القسم...' : 'Search name, ID, or department...'}
                    className="w-full text-xs font-semibold rounded-xl border border-slate-200 bg-slate-50/50 pl-9 pr-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-gasco-green/20 focus:border-gasco-green dark:border-slate-800 dark:bg-slate-900 focus:bg-white"
                  />
                </div>
              </div>

              {/* Employees Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredEmployees.map((emp) => {
                  // Determine what stage they are assigned to
                  const assignedStage = Object.entries(stageAssignments).find(([stage, uId]) => uId === emp.id);
                  const stageNum = assignedStage ? Number(assignedStage[0]) : null;
                  const stageObj = stageNum ? stagesList.find(s => s.id === stageNum) : null;
                  
                  return (
                    <div 
                      key={emp.id}
                      className="rounded-3xl bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-850 p-5 flex flex-col gap-4 shadow-sm"
                    >
                      <div className="flex items-center gap-3">
                        <img 
                          src={emp.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'} 
                          alt={emp.name} 
                          className="h-12 w-12 rounded-full object-cover border-2 border-[#002D62]/10"
                          referrerPolicy="no-referrer"
                        />
                        <div className="min-w-0">
                          <h4 className="text-sm font-black text-slate-850 dark:text-white leading-tight truncate">
                            {emp.name}
                          </h4>
                          <p className="text-[10px] text-slate-400 font-mono mt-0.5 truncate">{emp.email}</p>
                        </div>
                      </div>

                      <div className="space-y-2 border-t border-slate-100 dark:border-slate-850/60 pt-3 text-[11px]">
                        <div className="flex justify-between">
                          <span className="text-slate-400 font-semibold">{isAr ? 'الرقم الوظيفي:' : 'Employee ID:'}</span>
                          <span className="font-mono font-black text-slate-800 dark:text-white">{emp.employeeNumber || '1000'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400 font-semibold">{isAr ? 'القسم التشغيلي:' : 'Department:'}</span>
                          <span className="font-semibold text-slate-600 dark:text-slate-400 truncate max-w-[160px]">{emp.department}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400 font-semibold">{isAr ? 'مستوى الوصول الحالي:' : 'Portal Security Access:'}</span>
                          <span className="font-black text-[#002D62] dark:text-blue-400 uppercase text-[9px] tracking-wider">
                            {t(emp.role)}
                          </span>
                        </div>
                        <div className="flex justify-between border-t border-slate-100/50 dark:border-slate-850/30 pt-2">
                          <span className="text-slate-400 font-semibold">{isAr ? 'القسم الموزّع عليه:' : 'Stage Assignment:'}</span>
                          {stageObj ? (
                            <span className="font-bold text-gasco-green text-[10px]">
                              {isAr ? `الخطوة ${stageNum}: ${stageObj.titleAr}` : `Step ${stageNum}: ${stageObj.titleEn}`}
                            </span>
                          ) : (
                            <span className="text-slate-400 italic text-[10px]">{isAr ? 'غير معيّن لفرز أو تقييم' : 'Not assigned to filter'}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* TAB 4: Stage Allocation Matrix */}
          {activeTab === 'allocation' && (
            <motion.div
              key="allocation-view"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
            >
              {/* Left Side: Matrix (cols 7) */}
              <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-slate-950 border border-slate-200/60 dark:border-slate-850 p-6 shadow-sm flex flex-col gap-5">
                <div className="border-b border-slate-100 dark:border-slate-850 pb-4">
                  <h3 className="text-base font-black text-slate-850 dark:text-white flex items-center gap-2">
                    <Key className="h-5 w-5 text-gasco-green" />
                    {isAr ? 'مصفوفة توزيع وتنسيق مهام الفرز' : 'Step-by-Step Security Stage Allocations'}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    {isAr 
                      ? 'قم بتوزيع وتعيين الموظف المسؤول ليدخل بشكل منفرد على مرحلته التشغيلية المحددة للفرز والتقييم والقرار الميداني.' 
                      : 'Distribute department staff into specific screening steps. Each assigned employee can strictly enter their assigned stage only.'}
                  </p>
                </div>

                <div className="space-y-4">
                  {stagesList.map((stage) => {
                    const currentAssignedId = stageAssignments[stage.id] || '';
                    const isStageEditing = editingStageId === stage.id;
                    
                    return (
                      <div 
                        key={stage.id} 
                        className="rounded-2xl border border-slate-100 dark:border-slate-850 p-4 bg-slate-50/50 dark:bg-slate-900/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="h-5 w-5 rounded-full bg-[#002D62] text-white flex items-center justify-center text-[10px] font-black">
                              {stage.id}
                            </span>
                            <h4 className="text-xs font-black text-slate-800 dark:text-white">
                              {isAr ? stage.titleAr : stage.titleEn}
                            </h4>
                          </div>
                          <p className="text-[10px] text-slate-400 leading-normal max-w-md line-clamp-1">
                            {isAr ? stage.descAr : stage.descEn}
                          </p>
                        </div>

                        {/* Interactive Assign User Option */}
                        <div className="w-full sm:w-72 shrink-0 flex items-center justify-end">
                          {isStageEditing ? (
                            <div className="flex items-center gap-1.5 w-full">
                              <select
                                value={editStageUserId}
                                onChange={(e) => setEditStageUserId(e.target.value)}
                                className="flex-1 rounded-xl border border-slate-200 bg-white dark:bg-slate-900 dark:border-slate-800 px-2 py-1.5 text-xs font-bold focus:outline-none focus:ring-1 focus:ring-gasco-green"
                              >
                                <option value="">{isAr ? '-- بدون تعيين --' : '-- Unassigned --'}</option>
                                {rolesList
                                  .filter(isDeptStaff)
                                  .map((u) => (
                                    <option key={u.id} value={u.id}>
                                      {u.name} ({u.employeeNumber || 'ID'})
                                    </option>
                                  ))}
                              </select>
                              <button 
                                onClick={() => {
                                  updateStageAssignment(stage.id, editStageUserId);
                                  setEditingStageId(null);
                                }}
                                className="p-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg cursor-pointer transition shadow-sm"
                                title={isAr ? 'حفظ' : 'Save'}
                              >
                                <Check className="h-3.5 w-3.5" />
                              </button>
                              <button 
                                onClick={() => setEditingStageId(null)}
                                className="p-1.5 bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 rounded-lg cursor-pointer transition shadow-sm"
                                title={isAr ? 'إلغاء' : 'Cancel'}
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center justify-between w-full border border-slate-150 dark:border-slate-850 rounded-xl bg-white dark:bg-slate-950 p-2 shadow-sm">
                              {currentAssignedId ? (
                                (() => {
                                  const assignedUser = rolesList.find(u => u.id === currentAssignedId);
                                  if (assignedUser) {
                                    return (
                                      <div className="flex items-center gap-2 min-w-0">
                                        <img 
                                          src={assignedUser.avatar} 
                                          alt={assignedUser.name} 
                                          className="h-7 w-7 rounded-full object-cover border border-slate-200"
                                          referrerPolicy="no-referrer"
                                        />
                                        <div className="min-w-0 text-right rtl:text-right ltr:text-left">
                                          <p className="text-[11px] font-black text-slate-800 dark:text-white truncate">{assignedUser.name}</p>
                                          <p className="text-[9px] text-slate-400 truncate">{isAr ? t(assignedUser.role) : assignedUser.role}</p>
                                        </div>
                                      </div>
                                    );
                                  }
                                  return <span className="text-[11px] text-slate-400 italic px-2">{isAr ? 'موظف مجهول' : 'Unknown staff'}</span>;
                                })()
                              ) : (
                                <span className="text-[11px] text-slate-400 italic px-2">{isAr ? 'لم يتم التعيين بعد' : 'Unassigned'}</span>
                              )}
                              
                              <button 
                                onClick={() => {
                                  setEditingStageId(stage.id);
                                  setEditStageUserId(currentAssignedId);
                                }}
                                className="text-[10px] font-black text-gasco-green hover:text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 px-2.5 py-1 rounded-lg transition ml-2 cursor-pointer shrink-0"
                              >
                                {isAr ? 'تعديل' : 'Edit'}
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right Side: Security Roles quick editor (cols 5) */}
              <div className="lg:col-span-5 rounded-3xl bg-white dark:bg-slate-950 border border-slate-200/60 dark:border-slate-850 p-6 shadow-sm flex flex-col gap-4">
                <div className="border-b border-slate-100 dark:border-slate-850 pb-3">
                  <h3 className="text-sm font-black text-slate-850 dark:text-white flex items-center gap-2">
                    <ShieldCheck className="h-4.5 w-4.5 text-gasco-green" />
                    {isAr ? 'إدارة مستويات الوصول التشغيلي' : 'Corporate Security Roles Alignment'}
                  </h3>
                  <p className="text-[10px] text-slate-400 mt-1 leading-normal">
                    {isAr 
                      ? 'تعديل الصلاحيات الأمنية العامة للموظفين في المنصة لتمكين واجهات العمل الإدارية المخصصة.' 
                      : 'Modify the security role for any staff member in the directory to toggle customized interfaces.'}
                  </p>
                </div>

                <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
                  {rolesList
                    .filter(isDeptStaff)
                    .map((emp) => {
                      const isEditing = editingUserId === emp.id;
                    
                    return (
                      <div 
                        key={emp.id} 
                        className="rounded-2xl border border-slate-100 dark:border-slate-850 p-3 flex items-center justify-between gap-3 text-xs bg-slate-50/30"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img 
                            src={emp.avatar} 
                            alt={emp.name} 
                            className="h-8.5 w-8.5 rounded-full object-cover border"
                            referrerPolicy="no-referrer"
                          />
                          <div className="min-w-0">
                            <h4 className="font-black text-slate-800 dark:text-white truncate">{emp.name}</h4>
                            <p className="text-[9px] text-slate-400 font-mono truncate">{emp.email}</p>
                          </div>
                        </div>

                        <div>
                          {isEditing ? (
                            <div className="flex items-center gap-1.5">
                              <select
                                value={editRole}
                                onChange={(e) => setEditRole(e.target.value as RoleType)}
                                className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[10px] font-bold focus:outline-none dark:border-slate-800 dark:bg-slate-950"
                              >
                                {['Employee', 'Coordinator', 'Evaluator', 'Committee', 'IdeaOwner', 'GovPermissions', 'DeptManager'].map((r) => (
                                  <option key={r} value={r}>{isAr ? t(r) : r}</option>
                                ))}
                              </select>
                              <button 
                                onClick={() => handleSaveRole(emp.id)}
                                className="p-1 bg-emerald-500 hover:bg-emerald-600 text-white rounded cursor-pointer"
                              >
                                <Check className="h-3 w-3" />
                              </button>
                              <button 
                                onClick={() => setEditingUserId(null)}
                                className="p-1 bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 text-slate-500 rounded cursor-pointer"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              <span className="text-[9px] font-black uppercase bg-[#002D62]/10 text-[#002D62] dark:bg-blue-950/20 dark:text-blue-300 px-2 py-1 rounded">
                                {isAr ? t(emp.role) : emp.role}
                              </span>
                              <button 
                                onClick={() => {
                                  setEditingUserId(emp.id);
                                  setEditRole(emp.role);
                                }}
                                className="text-slate-400 hover:text-gasco-green cursor-pointer"
                              >
                                {isAr ? 'تعديل' : 'Edit'}
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>

      {/* 4. DETAILS DIALOGUE / MODAL (No side drawer to keep layout wide and fully responsive) */}
      <AnimatePresence>
        {selectedIdea && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white dark:bg-slate-950 border border-slate-200/60 dark:border-slate-850 p-6 md:p-8 shadow-2xl text-right rtl:text-right ltr:text-left"
            >
              <button 
                onClick={() => setSelectedIdeaId(null)}
                className="absolute top-4 left-4 p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-400 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="border-b border-slate-100 dark:border-slate-850 pb-5 mb-5">
                <span className="text-[10px] font-black uppercase text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-md inline-block">
                  {selectedIdea.category}
                </span>
                <h3 className="text-lg font-black text-slate-850 dark:text-white mt-2 leading-tight">
                  {selectedIdea.title}
                </h3>
                <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-slate-400">
                  <div className="flex items-center gap-1">
                    <UserIcon className="h-4 w-4" />
                    <span>{isAr ? 'المقدّم:' : 'Submitted by:'} {selectedIdea.submittedBy}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Building className="h-4 w-4" />
                    <span>{isAr ? 'القسم التشغيلي:' : 'Dept:'} {selectedIdea.submittedByDept}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    <span>{isAr ? 'تاريخ التقديم:' : 'Date:'} {new Date(selectedIdea.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Left Section: Idea Content */}
                <div className="space-y-4">
                  <div className="bg-slate-50 dark:bg-slate-900/30 rounded-2xl p-4 border border-slate-100 dark:border-slate-850/50">
                    <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider mb-1.5">
                      {isAr ? 'وصف الفكرة بالتفصيل:' : 'Detailed Proposal Description:'}
                    </h4>
                    <p className="text-xs text-slate-650 dark:text-slate-350 leading-relaxed font-semibold">
                      {selectedIdea.description}
                    </p>
                  </div>

                  <div className="bg-slate-50 dark:bg-slate-900/30 rounded-2xl p-4 border border-slate-100 dark:border-slate-850/50">
                    <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider mb-1.5">
                      {isAr ? 'المشكلة التشغيلية:' : 'Operational Problem Statement:'}
                    </h4>
                    <p className="text-xs text-slate-650 dark:text-slate-350 leading-relaxed font-semibold">
                      {selectedIdea.problemStatement}
                    </p>
                  </div>

                  <div className="bg-slate-50 dark:bg-slate-900/30 rounded-2xl p-4 border border-slate-100 dark:border-slate-850/50">
                    <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider mb-1.5">
                      {isAr ? 'الحل المقترح:' : 'Proposed Solution Detail:'}
                    </h4>
                    <p className="text-xs text-slate-650 dark:text-slate-350 leading-relaxed font-semibold">
                      {selectedIdea.proposedSolution}
                    </p>
                  </div>
                </div>

                {/* Right Section: Scorecard / Evaluation & History */}
                <div className="space-y-5">
                  {/* Stepper Status */}
                  <div className="bg-slate-50 dark:bg-slate-900/30 rounded-2xl p-4 border border-slate-100 dark:border-slate-850/50">
                    <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider mb-2">
                      {isAr ? 'مستوى الحركة الحالي للمقترح:' : 'Active Pipeline Level:'}
                    </h4>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-black px-3 py-1 rounded-full ${getStatusBadgeStyle(selectedIdea.status)}`}>
                        {translateStatus(selectedIdea.status)}
                      </span>
                    </div>
                  </div>

                  {/* score details */}
                  <div className="bg-emerald-500/5 dark:bg-emerald-950/10 rounded-2xl p-5 border border-emerald-500/10">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-xs font-black uppercase text-[#009639] tracking-wider">
                        {isAr ? 'مصفوفة وبطاقة الجدوى الفنية:' : 'Engineering Feasibility Scorecard:'}
                      </h4>
                      {selectedIdea.scores && (
                        <div className="h-8 w-8 rounded-full bg-gasco-green text-white font-mono flex items-center justify-center text-xs font-black">
                          {Math.round((selectedIdea.scores.alignment + selectedIdea.scores.feasibility + selectedIdea.scores.value) / 3)}
                        </div>
                      )}
                    </div>

                    {selectedIdea.scores ? (
                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div className="bg-white dark:bg-slate-900 p-2.5 rounded-xl border">
                          <span className="text-[9px] text-slate-400 font-bold block">{isAr ? 'الملاءمة' : 'Alignment'}</span>
                          <span className="text-sm font-black text-slate-800 dark:text-white">{selectedIdea.scores.alignment}/10</span>
                        </div>
                        <div className="bg-white dark:bg-slate-900 p-2.5 rounded-xl border">
                          <span className="text-[9px] text-slate-400 font-bold block">{isAr ? 'الجدوى' : 'Feasibility'}</span>
                          <span className="text-sm font-black text-slate-800 dark:text-white">{selectedIdea.scores.feasibility}/10</span>
                        </div>
                        <div className="bg-white dark:bg-slate-900 p-2.5 rounded-xl border">
                          <span className="text-[9px] text-slate-400 font-bold block">{isAr ? 'القيمة' : 'Business Value'}</span>
                          <span className="text-sm font-black text-slate-800 dark:text-white">{selectedIdea.scores.value}/10</span>
                        </div>
                      </div>
                    ) : (
                      <p className="text-[10px] text-slate-400 italic">
                        {isAr ? 'لم يجرِ إدخال التقييم الرقمي لهذه الفكرة بعد.' : 'No detailed scorecards registered yet for this proposal.'}
                      </p>
                    )}

                    {/* Quick Evaluator tool inside manager dialogue */}
                    <form onSubmit={handleQuickEvaluationSubmit} className="mt-4 pt-4 border-t border-slate-200/60 dark:border-slate-850/60 space-y-3">
                      <span className="block text-[10px] font-black text-slate-500 uppercase">{isAr ? 'إجراء تقييم رقمي سريع (مدير القسم):' : 'Update Engineering Scores (Manager):'}</span>
                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <label className="block text-[8px] text-slate-400 font-semibold mb-1">{isAr ? 'الملاءمة (١-١٠)' : 'Alignment (1-10)'}</label>
                          <input 
                            type="number" min="1" max="10" 
                            value={evalAlignment} 
                            onChange={(e) => setEvalAlignment(Number(e.target.value))}
                            className="w-full text-center text-xs font-bold rounded-lg border p-1 dark:bg-slate-900"
                          />
                        </div>
                        <div>
                          <label className="block text-[8px] text-slate-400 font-semibold mb-1">{isAr ? 'الجدوى (١-١٠)' : 'Feasibility (1-10)'}</label>
                          <input 
                            type="number" min="1" max="10" 
                            value={evalFeasibility} 
                            onChange={(e) => setEvalFeasibility(Number(e.target.value))}
                            className="w-full text-center text-xs font-bold rounded-lg border p-1 dark:bg-slate-900"
                          />
                        </div>
                        <div>
                          <label className="block text-[8px] text-slate-400 font-semibold mb-1">{isAr ? 'القيمة (١-١٠)' : 'Value (1-10)'}</label>
                          <input 
                            type="number" min="1" max="10" 
                            value={evalValue} 
                            onChange={(e) => setEvalValue(Number(e.target.value))}
                            className="w-full text-center text-xs font-bold rounded-lg border p-1 dark:bg-slate-900"
                          />
                        </div>
                      </div>
                      <input 
                        type="text" 
                        value={evalComment}
                        onChange={(e) => setEvalComment(e.target.value)}
                        placeholder={isAr ? 'ملاحظة التقييم لمدير القسم...' : 'Manager evaluation note...'}
                        className="w-full text-xs p-2 rounded-xl border dark:bg-slate-900"
                      />
                      <button 
                        type="submit"
                        className="w-full rounded-xl bg-gasco-green py-2 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer transition shadow"
                      >
                        {isAr ? 'تأكيد وحفظ التقييم' : 'Save Alignment Score'}
                      </button>
                    </form>
                  </div>

                  {/* Audit Logs */}
                  <div className="bg-slate-50 dark:bg-slate-900/30 rounded-2xl p-4 border border-slate-100 dark:border-slate-850/50 space-y-2">
                    <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider">
                      {isAr ? 'سجل الحركة والتدقيق الموثق:' : 'Documented Security Audit Dialogue:'}
                    </h4>
                    <div className="max-h-[140px] overflow-y-auto space-y-2 pr-1">
                      {selectedIdea.statusHistory && selectedIdea.statusHistory.map((log, idx) => (
                        <div key={idx} className="rounded-xl bg-white dark:bg-slate-950 p-2.5 border text-[10px] space-y-1">
                          <div className="flex justify-between font-bold">
                            <span className="text-slate-600 dark:text-slate-300">{log.changedBy}</span>
                            <span className="text-slate-400">{new Date(log.changedAt).toLocaleDateString()}</span>
                          </div>
                          <p className="text-slate-550 dark:text-slate-400 leading-normal">{log.comment}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-850/80 flex justify-end gap-2">
                <button
                  onClick={() => setSelectedIdeaId(null)}
                  className="rounded-xl border px-5 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50 dark:text-slate-350 dark:hover:bg-slate-900 transition cursor-pointer"
                >
                  {isAr ? 'إغلاق النافذة' : 'Close View'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
