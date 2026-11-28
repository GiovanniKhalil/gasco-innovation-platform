/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { usePlatform } from '../context/PlatformContext';
import { Idea, IdeaStatus, User } from '../types';
import { 
  TrendingUp, 
  Lightbulb, 
  FolderGit2, 
  Award, 
  Activity, 
  CheckCircle, 
  ChevronRight, 
  HelpCircle,
  RotateCcw,
  FileSpreadsheet,
  Printer,
  Calendar,
  Building,
  SlidersHorizontal,
  Filter,
  Users,
  Search,
  Settings,
  Layers,
  Table,
  ShieldAlert,
  ArrowRightLeft,
  ChevronDown,
  Lock
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { IdeaJourneyTracker } from './IdeaJourneyTracker';

const EN_STAGES = [
  { id: 1, name: "Idea Submission & Initial Triage", desc: "Initial validation, sector categorization, and baseline relevance check.", status: "Submitted" },
  { id: 2, name: "Technological Feasibility & Engineering Audit", desc: "Detailed review of engineering specifications, compliance, and field requirements.", status: "Under Review" },
  { id: 3, name: "Executive Committee Scoring & Budget Authorization", desc: "Full scorecards validation, Capex/Opex assessment, and budget allocation.", status: "Needs Info" },
  { id: 4, name: "On-Site Trial, Telemetry & Pilot Execution", desc: "Active field testing, performance telemetry, and engineering prototyping.", status: "Approved for Trial" },
  { id: 5, name: "Safety Integrity, Compliance & Final Assessment", desc: "HSE compliance auditing, risk-mitigation signoff, and scalability report.", status: "In Progress" },
  { id: 6, name: "Formal Corporate Deployment & Operations Launch", desc: "Final system integration, official sign-off, and launch to production environment.", status: "Completed" }
];

const AR_STAGES = [
  { id: 1, name: "تقديم الفكرة والفرز المبدئي", desc: "التحقق المبدئي وتصنيف قطاع الفكرة والتحقق من الملاءمة الأساسية.", status: "Submitted" },
  { id: 2, name: "الجدوى الفنية والتدقيق الهندسي", desc: "مراجعة تفصيلية للمواصفات الهندسية ومعايير الامتثال ومتطلبات الموقع.", status: "Under Review" },
  { id: 3, name: "التقييم الفني والمالي واعتماد الميزانية", desc: "اعتماد مصفوفة التقييم وحساب تكاليف التشغيل والرأس مال وتخصيص الميزانية.", status: "Needs Info" },
  { id: 4, name: "التجربة الميدانية والاختبار العملي", desc: "الاختبار الميداني النشط وجمع القياسات التشغيلية وبناء النموذج الأولي.", status: "Approved for Trial" },
  { id: 5, name: "مراجعة معايير السلامة والتكامل الفني", desc: "تدقيق معايير الصحة والسلامة والبيئة وإدارة المخاطر وبناء تقرير التوسع.", status: "In Progress" },
  { id: 6, name: "الاعتماد النهائي وإطلاق الحل رسمياً في النظام", desc: "دمج النظام النهائي والتوقيع الرسمي للشركاء وبدء تشغيل الإنتاج الفعلي.", status: "Completed" }
];

export const Dashboard: React.FC = () => {
  const { 
    ideas, 
    setActiveTab, 
    language, 
    t, 
    isDarkMode, 
    currentUser, 
    activeRole, 
    rolesList, 
    stageAssignments, 
    updateStageAssignment 
  } = usePlatform();
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);

  // Manager specific tabs: 'kpi' | 'allocation' | 'stages'
  const [managerTab, setManagerTab] = useState<'kpi' | 'allocation' | 'stages'>('kpi');

  // Manager allocation filters
  const [allocSearchName, setAllocSearchName] = useState('');
  const [allocSearchNumber, setAllocSearchNumber] = useState('');

  // Filter States
  const [dateRange, setDateRange] = useState<string>('all');
  const [selectedDept, setSelectedDept] = useState<string>('all');
  const [selectedField, setSelectedField] = useState<string>('all');

  // Filtered Ideas logic
  const filteredIdeas = useMemo(() => {
    return ideas.filter((idea) => {
      // 1. Department filter
      if (selectedDept !== 'all' && idea.submittedByDept !== selectedDept) {
        return false;
      }

      // 2. Strategic category / field filter
      if (selectedField !== 'all' && idea.category !== selectedField) {
        return false;
      }

      // 3. Date range filter
      if (dateRange !== 'all') {
        const ideaDate = new Date(idea.createdAt);
        const now = new Date();
        const diffTime = Math.abs(now.getTime() - ideaDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (dateRange === '7days' && diffDays > 7) {
          return false;
        }
        if (dateRange === '30days' && diffDays > 30) {
          return false;
        }
        if (dateRange === '90days' && diffDays > 90) {
          return false;
        }
      }

      return true;
    });
  }, [ideas, dateRange, selectedDept, selectedField]);

  // Filter out Drafts for high-level management KPIs except when looking at totals
  const nonDraftIdeas = useMemo(() => filteredIdeas.filter((i) => i.status !== 'Draft'), [filteredIdeas]);

  // Translate Category Helper
  const translateCategory = (cat: string) => {
    if (language === 'ar') {
      switch (cat) {
        case 'Sustainability & Environment': return 'الاستدامة والبيئة';
        case 'Digital Transformation': return 'التحول الرقمي';
        case 'Health, Safety & Environment (HSE)': return 'الصحة والسلامة والبيئة (HSE)';
        case 'Operational Excellence': return 'التميز التشغيلي';
        case 'People & Culture': return 'الكوادر البشرية والثقافة المؤسسية';
        default: return cat;
      }
    }
    return cat;
  };

  // Translate Status Helper
  const translateStatus = (status: string) => {
    if (language === 'ar') {
      switch (status) {
        case 'Draft': return 'مسودة';
        case 'Submitted': return 'تم التقديم';
        case 'Under Review': return 'تحت المراجعة';
        case 'Needs Info': return 'بحاجة لمعلومات';
        case 'Approved for Trial': return 'معتمد للتجربة';
        case 'In Progress': return 'قيد التنفيذ';
        case 'Completed': return 'مكتمل';
        case 'Closed': return 'مغلق';
        default: return status;
      }
    }
    return status;
  };

  // Compute metrics
  const metrics = useMemo(() => {
    const totalCount = filteredIdeas.length;
    const submittedCount = nonDraftIdeas.length;
    const activeTrials = filteredIdeas.filter((i) => ['Approved for Trial', 'In Progress'].includes(i.status)).length;
    const completedCount = filteredIdeas.filter((i) => i.status === 'Completed').length;
    
    // Average evaluation score (Strategic Alignment + Feasibility + Business Value) / 3 or new 100-pt system
    const scoredIdeas = filteredIdeas.filter((i) => i.scores !== undefined);
    let avgScore = 0;
    if (scoredIdeas.length > 0) {
      const sum = scoredIdeas.reduce((acc, curr) => {
        if (!curr.scores) return acc;
        if (curr.scores.innovation !== undefined) {
          const totalScore = (curr.scores.innovation || 0) + 
                             (curr.scores.feasibility || 0) + 
                             (curr.scores.impact || 0) + 
                             (curr.scores.costEfficiency || 0);
          return acc + (totalScore / 10);
        }
        return acc + (curr.scores.alignment + curr.scores.feasibility + curr.scores.value) / 3;
      }, 0);
      avgScore = parseFloat((sum / scoredIdeas.length).toFixed(1));
    }

    return {
      totalCount,
      submittedCount,
      activeTrials,
      completedCount,
      avgScore,
    };
  }, [filteredIdeas, nonDraftIdeas]);

  // Category counts
  const categoryData = useMemo(() => {
    const categories = [
      'Sustainability & Environment',
      'Digital Transformation',
      'Health, Safety & Environment (HSE)',
      'Operational Excellence',
      'People & Culture',
    ];

    const colors = [
      '#00843D', // GASCO Green
      '#002D62', // GASCO Blue
      '#ef4444', // Red
      '#f59e0b', // Amber
      '#a855f7', // Purple
    ];

    const bgColors = [
      'bg-gasco-green',
      'bg-gasco-blue',
      'bg-red-500',
      'bg-amber-500',
      'bg-purple-500',
    ];

    return categories.map((cat, index) => {
      const catIdeas = filteredIdeas.filter((i) => i.category === cat);
      const count = catIdeas.length;
      const percentage = filteredIdeas.length > 0 ? Math.round((count / filteredIdeas.length) * 100) : 0;
      
      return {
        name: cat,
        count,
        percentage,
        color: colors[index],
        bgColor: bgColors[index],
      };
    }).sort((a, b) => b.count - a.count);
  }, [filteredIdeas]);

  // Status breakdown data
  const statusCounts = useMemo(() => {
    const statuses: { label: IdeaStatus; color: string }[] = [
      { label: 'Draft', color: 'bg-slate-400 dark:bg-slate-500' },
      { label: 'Submitted', color: 'bg-sky-500' },
      { label: 'Under Review', color: 'bg-indigo-500' },
      { label: 'Needs Info', color: 'bg-amber-500' },
      { label: 'Approved for Trial', color: 'bg-teal-500' },
      { label: 'In Progress', color: 'bg-emerald-500' },
      { label: 'Completed', color: 'bg-gasco-green' },
      { label: 'Closed', color: 'bg-rose-500' },
    ];

    return statuses.map((stat) => {
      const count = filteredIdeas.filter((i) => i.status === stat.label).length;
      return {
        ...stat,
        count,
      };
    });
  }, [filteredIdeas]);

  // Activity feed
  const recentActivities = useMemo(() => {
    const allLogs: { ideaId: string; ideaTitle: string; status: IdeaStatus; changedAt: string; changedBy: string; comment?: string }[] = [];
    
    filteredIdeas.forEach((idea) => {
      idea.statusHistory.forEach((log) => {
        allLogs.push({
          ideaId: idea.id,
          ideaTitle: idea.title,
          status: log.status,
          changedAt: log.changedAt,
          changedBy: log.changedBy,
          comment: log.comment,
        });
      });
    });

    return allLogs
      .sort((a, b) => new Date(b.changedAt).getTime() - new Date(a.changedAt).getTime())
      .slice(0, 5);
  }, [filteredIdeas]);

  // Export Filtered Ideas as Excel compatible CSV
  const handleExportExcel = () => {
    const headers = ['ID', 'Title', 'Category', 'Submitted By', 'Department', 'Created At', 'Status', 'Total Evaluation Score', 'Auditor Comments'];
    const rows = filteredIdeas.map(idea => {
      const scores = idea.scores;
      let totalScoreStr = 'N/A';
      if (scores) {
        if (scores.innovation !== undefined) {
          const totalScore = (scores.innovation || 0) + 
                             (scores.feasibility || 0) + 
                             (scores.impact || 0) + 
                             (scores.costEfficiency || 0);
          totalScoreStr = `${totalScore} / 100`;
        } else {
          const avg = ((scores.alignment + scores.feasibility + scores.value) / 3).toFixed(1);
          totalScoreStr = `${avg} / 10`;
        }
      }
      return [
        idea.id,
        `"${idea.title.replace(/"/g, '""')}"`,
        `"${idea.category}"`,
        `"${idea.submittedBy}"`,
        `"${idea.submittedByDept}"`,
        idea.createdAt,
        idea.status,
        totalScoreStr,
        `"${(idea.evaluatorComments || '').replace(/"/g, '""')}"`
      ];
    });

    // Add UTF-8 BOM for Arabic support in Excel
    const csvContent = "\uFEFF" + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `gasco_innovation_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleResetDemo = () => {
    localStorage.removeItem('gasco_ideas');
    localStorage.removeItem('gasco_users_list');
    localStorage.removeItem('gasco_current_user');
    localStorage.removeItem('gasco_is_authenticated');
    window.location.reload();
  };

  // Helper for status badges in activities
  const getStatusBadge = (status: IdeaStatus) => {
    switch (status) {
      case 'Draft':
        return 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';
      case 'Submitted':
        return 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/20 dark:text-blue-400 dark:border-blue-900/40';
      case 'Under Review':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/20 dark:text-indigo-400 dark:border-indigo-900/40';
      case 'Needs Info':
        return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/40';
      case 'Approved for Trial':
        return 'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/20 dark:text-teal-400 dark:border-teal-900/40';
      case 'In Progress':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/40';
      case 'Completed':
        return 'bg-green-50 text-gasco-green border-green-200 dark:bg-green-950/20 dark:text-emerald-450 dark:border-green-900/40';
      case 'Closed':
        return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900/40';
    }
  };

  // Staff allocation code block
  const renderAllocationTab = () => {
    // 6 stages defined
    const stagesList = isAr ? AR_STAGES : EN_STAGES;
    
    // Find all users in operations department
    const deptEmployees = rolesList.filter(u => u.department === 'Operations' && u.role === 'Employee');

    // Filter by search filters
    const filteredAllocEmployees = deptEmployees.filter(u => {
      const matchName = u.name.toLowerCase().includes(allocSearchName.toLowerCase());
      const matchNum = allocSearchNumber === '' || (u.employeeNumber && u.employeeNumber.includes(allocSearchNumber));
      return matchName && matchNum;
    });

    return (
      <div className="space-y-6">
        {/* Banner with info */}
        <div className="rounded-3xl bg-teal-500/10 border border-teal-500/20 p-6 flex items-start gap-4">
          <div className="bg-teal-500/20 p-2.5 rounded-2xl text-teal-600">
            <Users className="h-6 w-6" />
          </div>
          <div className="text-left rtl:text-right">
            <h3 className="text-base font-bold text-slate-800 dark:text-white">
              {isAr ? 'إسناد وتوزيع مهام المراحل الستة' : 'Stage Allocation Matrix'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
              {isAr 
                ? 'بصفتك مدير قسم العمليات، يمكنك توزيع الموظفين التابعين لقسمك على المراحل الستة لمسار هندسة الابتكار. سيقوم الموظف المكلف في كل مرحلة بمراجعة وتدقيق الأفكار التي تنتقل إلى هذه المرحلة وتعبئة تقارير التدقيق الخاصة بها.' 
                : 'As the Operations Department Manager, you can assign your team members to manage each of the 6 core innovation stages. Assigned employees will handle technical reviews and submit engineering reports at their respective stages.'}
            </p>
          </div>
        </div>

        {/* Search for employees */}
        <div className="rounded-2xl border border-slate-250/50 dark:border-slate-800 bg-white dark:bg-slate-900/30 p-5">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3.5 text-left rtl:text-right">
            {isAr ? 'البحث في قائمة موظفي قسم العمليات المتاحين' : 'Search Department Employee Registry'}
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <Search className="absolute top-3 left-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={allocSearchName}
                onChange={(e) => setAllocSearchName(e.target.value)}
                placeholder={isAr ? 'بحث بالاسم...' : 'Search by name...'}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 pl-9 pr-4 py-2.5 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-gasco-green focus:border-gasco-green dark:text-slate-300"
              />
            </div>
            <div className="relative">
              <Search className="absolute top-3 left-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={allocSearchNumber}
                onChange={(e) => setAllocSearchNumber(e.target.value)}
                placeholder={isAr ? 'بحث بالرقم الوظيفي...' : 'Search by employee number...'}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 pl-9 pr-4 py-2.5 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-gasco-green focus:border-gasco-green dark:text-slate-300"
              />
            </div>
          </div>
        </div>

        {/* Matrix Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {stagesList.map((stg) => {
            const assignedId = stageAssignments[stg.id];
            const assignedEmp = rolesList.find(u => u.id === assignedId);

            return (
              <div key={stg.id} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/30 p-5 flex flex-col justify-between hover:border-teal-500/30 transition-all duration-300 shadow-sm relative text-left rtl:text-right">
                <span className={`absolute top-4 ${isAr ? 'left-4' : 'right-4'} bg-teal-500/10 text-teal-600 dark:text-teal-400 text-xs font-black h-8 w-8 rounded-full flex items-center justify-center border border-teal-500/20`}>
                  {stg.id}
                </span>

                <div className={`${isAr ? 'pl-12' : 'pr-12'}`}>
                  <h4 className="text-sm font-extrabold text-slate-800 dark:text-white">
                    {stg.name}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    {stg.desc}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-900 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  {/* Assigned employee profile info */}
                  {assignedEmp ? (
                    <div className="flex items-center gap-3">
                      <img
                        src={assignedEmp.avatar}
                        alt={assignedEmp.name}
                        className="h-9 w-9 rounded-full object-cover border border-slate-200"
                        referrerPolicy="no-referrer"
                      />
                      <div className="text-left rtl:text-right">
                        <span className="block text-xs font-extrabold text-slate-800 dark:text-white leading-none">
                          {assignedEmp.name}
                        </span>
                        <span className="text-[10px] text-slate-450 dark:text-slate-500 mt-1 block font-mono">
                          ID: {assignedEmp.employeeNumber} • {assignedEmp.email}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="text-xs text-rose-500 font-semibold flex items-center gap-1.5">
                      <ShieldAlert className="h-4 w-4" />
                      <span>{isAr ? 'لم يتم تعيين موظف لهذه المرحلة بعد' : 'No employee assigned to this stage'}</span>
                    </div>
                  )}

                  {/* Dropdown to change assignment */}
                  <div className="relative shrink-0">
                    <select
                      value={assignedId || ''}
                      onChange={(e) => updateStageAssignment(stg.id, e.target.value)}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-teal-500 cursor-pointer"
                    >
                      <option value="" disabled>{isAr ? 'اختر الموظف المسؤول...' : 'Assign specialist...'}</option>
                      {deptEmployees.map(emp => (
                        <option key={emp.id} value={emp.id}>
                          {emp.name} ({emp.employeeNumber})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Table of search results */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/20 overflow-hidden text-left rtl:text-right">
          <div className="p-4 border-b border-slate-100 dark:border-slate-850">
            <h4 className="text-xs font-extrabold text-slate-700 dark:text-slate-300 uppercase tracking-wide">
              {isAr ? 'نتائج مطابقة الموظفين وتفاصيل التعيين الحالية' : 'Operations Staff Assignment Directory'}
            </h4>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-900/60 text-slate-500 border-b border-slate-100 dark:border-slate-900 font-bold">
                  <th className="p-4">{isAr ? 'الموظف' : 'Employee'}</th>
                  <th className="p-4">{isAr ? 'الرقم الوظيفي' : 'Employee ID'}</th>
                  <th className="p-4">{isAr ? 'البريد الإلكتروني' : 'Email Address'}</th>
                  <th className="p-4">{isAr ? 'المهام المعين عليها حالياً' : 'Current Stage Responsibility'}</th>
                  <th className="p-4 text-right rtl:text-left">{isAr ? 'إجراءات سريعة' : 'Quick Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-900">
                {filteredAllocEmployees.map(emp => {
                  // Find which stage this employee is assigned to
                  const assignedStages = stagesList.filter(stg => stageAssignments[stg.id] === emp.id);

                  return (
                    <tr key={emp.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/20 font-medium">
                      <td className="p-4 flex items-center gap-2.5">
                        <img
                          src={emp.avatar}
                          alt={emp.name}
                          className="h-7 w-7 rounded-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                        <span className="font-extrabold text-slate-800 dark:text-white">{emp.name}</span>
                      </td>
                      <td className="p-4 font-mono font-bold text-slate-550">{emp.employeeNumber}</td>
                      <td className="p-4 text-slate-500">{emp.email}</td>
                      <td className="p-4">
                        {assignedStages.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {assignedStages.map(s => (
                              <span key={s.id} className="bg-teal-500/10 text-teal-600 dark:text-teal-400 px-2 py-0.5 rounded-lg text-[10px] font-bold border border-teal-500/20">
                                {isAr ? `المرحلة ${s.id}: ${s.name.slice(0, 25)}...` : `Stage ${s.id}: ${s.name.slice(0, 25)}...`}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-slate-400 italic">{isAr ? 'غير مخصص لأي مرحلة بعد' : 'Unassigned'}</span>
                        )}
                      </td>
                      <td className="p-4 text-right rtl:text-left">
                        <div className="inline-flex gap-1.5">
                          <select
                            onChange={(e) => {
                              const val = e.target.value;
                              if (val) {
                                updateStageAssignment(Number(val), emp.id);
                              }
                            }}
                            defaultValue=""
                            className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 rounded px-2 py-1 text-[10px] font-extrabold cursor-pointer focus:ring-1 focus:ring-teal-500"
                          >
                            <option value="" disabled>{isAr ? 'تعيين لمرحلة...' : 'Assign to Stage...'}</option>
                            {stagesList.map(s => (
                              <option key={s.id} value={s.id}>{isAr ? `المرحلة ${s.id}` : `Stage ${s.id}`}</option>
                            ))}
                          </select>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  // Ideas by Stages Table code block
  const renderStagesTableTab = () => {
    const stagesList = isAr ? AR_STAGES : EN_STAGES;

    return (
      <div className="space-y-6">
        {/* Intro */}
        <div className="rounded-3xl bg-blue-500/10 border border-blue-500/20 p-6 flex items-start gap-4">
          <div className="bg-blue-500/20 p-2.5 rounded-2xl text-blue-600">
            <Layers className="h-6 w-6" />
          </div>
          <div className="text-left rtl:text-right">
            <h3 className="text-base font-bold text-slate-800 dark:text-white">
              {isAr ? 'مسار هندسة الأفكار والابتكار - تدفق جدول المراحل' : 'Engineering Stages Idea Flow Table'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
              {isAr 
                ? 'استعراض حالة الأفكار وتوزيعها التفصيلي عبر المراحل الستة للعمليات. يوضح هذا الجدول الأفكار النشطة تحت كل بوابة تشغيلية والموظف المسؤول عن مراجعتها لضمان سلاسة التنفيذ.' 
                : 'Browse ideas mapped directly to the 6 core engineering stages. This unified tabular layout details active proposals inside each operational gate and lists their current reviewer.'}
            </p>
          </div>
        </div>

        {/* Table representation of stages */}
        <div className="rounded-2xl border border-slate-250/50 dark:border-slate-800 bg-white dark:bg-slate-950/20 overflow-hidden text-left rtl:text-right">
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900/60 text-slate-500 border-b border-slate-100 dark:border-slate-900 font-bold">
                <th className="p-4 w-12 text-center">{isAr ? 'الرمز' : 'Stage'}</th>
                <th className="p-4 w-1/4">{isAr ? 'اسم المرحلة ووصفها التكنولوجي' : 'Stage Details & Description'}</th>
                <th className="p-4 w-1/5">{isAr ? 'المسؤول الحالي (أخصائي العمليات)' : 'Assigned Reviewer'}</th>
                <th className="p-4">{isAr ? 'الأفكار النشطة في هذه المرحلة' : 'Active Ideas in Stage'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150 dark:divide-slate-900">
              {stagesList.map((stg) => {
                const reviewerId = stageAssignments[stg.id];
                const reviewer = rolesList.find(u => u.id === reviewerId);

                // Filter ideas currently in this stage based on status
                const stageIdeas = ideas.filter(idea => idea.status === stg.status);

                return (
                  <tr key={stg.id} className="hover:bg-slate-50/40 dark:hover:bg-slate-900/10 align-top">
                    <td className="p-4 text-center">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-gasco-blue/10 text-gasco-blue font-black font-mono border border-gasco-blue/20">
                        {stg.id}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className="block font-extrabold text-slate-800 dark:text-white text-xs">
                        {stg.name}
                      </span>
                      <span className="text-[11px] text-slate-450 dark:text-slate-400 mt-1 block leading-relaxed font-medium">
                        {stg.desc}
                      </span>
                      <span className="text-[10px] text-gasco-green dark:text-emerald-450 font-extrabold mt-1.5 inline-block font-mono bg-gasco-green/10 px-1.5 py-0.5 rounded">
                        {isAr ? 'مكافئ حالة:' : 'STATUS GATE:'} {stg.status}
                      </span>
                    </td>
                    <td className="p-4">
                      {reviewer ? (
                        <div className="flex items-center gap-2">
                          <img
                            src={reviewer.avatar}
                            alt={reviewer.name}
                            className="h-7 w-7 rounded-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                          <div>
                            <span className="block font-bold text-slate-800 dark:text-white text-xs">
                              {reviewer.name}
                            </span>
                            <span className="text-[10px] text-slate-400 dark:text-slate-500 block font-mono">
                              ID: {reviewer.employeeNumber}
                            </span>
                          </div>
                        </div>
                      ) : (
                        <span className="text-rose-500 font-semibold text-[10px]">{isAr ? 'لم يتم التعيين بعد' : 'Unassigned'}</span>
                      )}
                    </td>
                    <td className="p-4">
                      {stageIdeas.length > 0 ? (
                        <div className="space-y-2 text-left rtl:text-right">
                          {stageIdeas.map(idea => (
                            <div key={idea.id} className="rounded-xl border border-slate-100 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-900/35 p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shadow-2xs">
                              <div>
                                <span className="font-extrabold text-slate-800 dark:text-white block hover:underline cursor-pointer" onClick={() => {
                                  setActiveTab('ideas');
                                }}>
                                  {idea.title}
                                </span>
                                <span className="text-[10px] text-slate-400 block mt-0.5">
                                  {isAr ? 'بواسطة:' : 'By:'} {idea.submittedBy} • {idea.submittedByDept}
                                </span>
                              </div>
                              <button
                                onClick={() => {
                                  setActiveTab('ideas');
                                }}
                                className="bg-white hover:bg-slate-100 text-slate-700 dark:bg-slate-900 dark:text-slate-200 border border-slate-250/60 rounded-lg px-2.5 py-1 text-[10px] font-bold shrink-0 shadow-3xs cursor-pointer"
                              >
                                {isAr ? 'عرض الفكرة ومراجعتها' : 'Inspect Idea'}
                              </button>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="py-4 text-center text-slate-400 italic">
                          {isAr ? 'لا توجد أفكار نشطة تحت هذه البوابة حالياً' : 'No active ideas at this gate'}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const isAr = language === 'ar';

  if (activeRole === 'DeptManager' && managerTab !== 'kpi') {
    return (
      <div id="dashboard-tab-content" className="space-y-6">
        {/* Top Header & Actions Bar */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-gasco-green flex items-center gap-1">
              <span className="h-1.5 w-1.5 bg-gasco-green rounded-full animate-pulse" />
              {isAr ? 'مركز قيادة الابتكار الرقمي جاسكو' : 'GASCO DIGITAL INNOVATION COMMAND CENTER'}
            </span>
            <h1 className="font-sans text-xl font-extrabold text-slate-800 dark:text-white tracking-tight mt-1">
              {isAr ? 'لوحة المتابعة ومؤشرات الأداء' : 'Dashboard and KPIs'}
            </h1>
          </div>
          
          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleResetDemo}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3.5 py-2 text-xs font-semibold text-slate-650 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-900 transition-all shadow-sm"
            >
              <RotateCcw className="h-3.5 w-3.5 text-rose-500" />
              <span>{isAr ? 'إعادة ضبط العرض' : 'Reset Demo'}</span>
            </button>
            <button
              onClick={handleExportExcel}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 dark:border-emerald-950 bg-emerald-50/50 dark:bg-emerald-950/15 px-3.5 py-2 text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/35 transition-all shadow-sm"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              <span>{isAr ? 'تصدير إلى Excel' : 'Export to Excel'}</span>
            </button>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 dark:border-blue-950 bg-blue-50/50 dark:bg-blue-950/15 px-3.5 py-2 text-xs font-bold text-gasco-blue dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/35 transition-all shadow-sm"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>{isAr ? 'تصدير PDF / طباعة' : 'Export PDF / Print'}</span>
            </button>
          </div>
        </div>

        {/* 2. Manager Sub-Tabs navigation (Only visible for DeptManager) */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 gap-1 sm:gap-2 mb-4">
          <button
            onClick={() => setManagerTab('kpi')}
            className={`px-5 py-3 text-sm font-bold border-b-2 transition-all cursor-pointer ${
              managerTab === 'kpi'
                ? 'border-gasco-green text-gasco-green'
                : 'border-transparent text-slate-450 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            {isAr ? 'لوحة المتابعة والمؤشرات' : 'Performance Dashboard'}
          </button>
          <button
            onClick={() => setManagerTab('allocation')}
            className={`px-5 py-3 text-sm font-bold border-b-2 transition-all cursor-pointer ${
              managerTab === 'allocation'
                ? 'border-gasco-green text-gasco-green'
                : 'border-transparent text-slate-450 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            {isAr ? 'تنسيق مصفوفة مهام القسم' : 'Stage Allocation Matrix'}
          </button>
          <button
            onClick={() => setManagerTab('stages')}
            className={`px-5 py-3 text-sm font-bold border-b-2 transition-all cursor-pointer ${
              managerTab === 'stages'
                ? 'border-gasco-green text-gasco-green'
                : 'border-transparent text-slate-450 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            {isAr ? 'جدول مراحل الأفكار الموحد' : 'Idea Stages Table'}
          </button>
        </div>

        {managerTab === 'allocation' ? renderAllocationTab() : renderStagesTableTab()}
      </div>
    );
  }

  return (
    <div id="dashboard-tab-content" className="space-y-6">
      {/* Top Header & Actions Bar */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-gasco-green flex items-center gap-1">
            <span className="h-1.5 w-1.5 bg-gasco-green rounded-full animate-pulse" />
            {isAr ? 'مركز قيادة الابتكار الرقمي جاسكو' : 'GASCO DIGITAL INNOVATION COMMAND CENTER'}
          </span>
          <h1 className="font-sans text-xl font-extrabold text-slate-800 dark:text-white tracking-tight mt-1">
            {isAr ? 'لوحة المتابعة ومؤشرات الأداء' : 'Dashboard and KPIs'}
          </h1>
        </div>
        
        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Reset Demo Button */}
          <button
            onClick={handleResetDemo}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3.5 py-2 text-xs font-semibold text-slate-650 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-900 transition-all shadow-sm"
            title="Reset storage to default mockup ideas"
          >
            <RotateCcw className="h-3.5 w-3.5 text-rose-500" />
            <span>{isAr ? 'إعادة ضبط العرض' : 'Reset Demo'}</span>
          </button>

          {/* Export to Excel Button (Exclusive to DeptManager) */}
          {activeRole === 'DeptManager' && (
            <button
              onClick={handleExportExcel}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 dark:border-emerald-950 bg-emerald-50/50 dark:bg-emerald-950/15 px-3.5 py-2 text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/35 transition-all shadow-sm"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 animate-bounce" />
              <span>{isAr ? 'تصدير إلى Excel (صلاحية المدير)' : 'Export to Excel (Manager Exclusive)'}</span>
            </button>
          )}

          {/* Export PDF / Print Button (Exclusive to DeptManager) */}
          {activeRole === 'DeptManager' && (
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 dark:border-blue-950 bg-blue-50/50 dark:bg-blue-950/15 px-3.5 py-2 text-xs font-bold text-gasco-blue dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/35 transition-all shadow-sm"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>{isAr ? 'تصدير PDF / طباعة (صلاحية المدير)' : 'Export PDF / Print (Manager Exclusive)'}</span>
            </button>
          )}
        </div>
      </div>

      {/* 2. Manager Sub-Tabs navigation (Only visible for DeptManager) */}
      {activeRole === 'DeptManager' && (
        <div className="flex border-b border-slate-200 dark:border-slate-800 gap-1 sm:gap-2 mb-4">
          <button
            onClick={() => setManagerTab('kpi')}
            className={`px-5 py-3 text-sm font-bold border-b-2 transition-all cursor-pointer ${
              managerTab === 'kpi'
                ? 'border-gasco-green text-gasco-green'
                : 'border-transparent text-slate-450 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            {isAr ? 'لوحة المتابعة والمؤشرات' : 'Performance Dashboard'}
          </button>
          <button
            onClick={() => setManagerTab('allocation')}
            className={`px-5 py-3 text-sm font-bold border-b-2 transition-all cursor-pointer ${
              managerTab === 'allocation'
                ? 'border-gasco-green text-gasco-green'
                : 'border-transparent text-slate-450 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            {isAr ? 'تنسيق مصفوفة مهام القسم' : 'Stage Allocation Matrix'}
          </button>
          <button
            onClick={() => setManagerTab('stages')}
            className={`px-5 py-3 text-sm font-bold border-b-2 transition-all cursor-pointer ${
              managerTab === 'stages'
                ? 'border-gasco-green text-gasco-green'
                : 'border-transparent text-slate-450 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            {isAr ? 'جدول مراحل الأفكار الموحد' : 'Idea Stages Table'}
          </button>
        </div>
      )}


      {/* Interactive Grid Filters Panel */}
      <div className="rounded-2xl border border-slate-250/50 dark:border-slate-800 bg-white dark:bg-slate-900/30 p-5 shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
        <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800/80 pb-3.5 mb-4">
          <Filter className="h-4 w-4 text-gasco-green" />
          <h2 className="text-xs font-bold text-slate-800 dark:text-white tracking-wider uppercase">
            {isAr ? 'فلاتر شبكة البيانات التفاعلية' : 'INTERACTIVE GRID FILTERS'}
          </h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Submission Date Range */}
          <div>
            <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-1.5">
              {isAr ? 'تاريخ التقديم (Submission Date)' : 'Submission Date Range'}
            </label>
            <div className="relative">
              <Calendar className="absolute top-3 left-3 h-3.5 w-3.5 text-slate-400" />
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 pl-9 pr-3 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-gasco-green/30"
              >
                <option value="all">{isAr ? 'جميع الأوقات' : 'All Times'}</option>
                <option value="7days">{isAr ? 'آخر ٧ أيام' : 'Last 7 Days'}</option>
                <option value="30days">{isAr ? 'آخر ٣٠ يوم' : 'Last 30 Days'}</option>
                <option value="90days">{isAr ? 'آخر ٩٠ يوم' : 'Last 90 Days'}</option>
              </select>
            </div>
          </div>

          {/* GASCO Sector/Dept */}
          <div>
            <label style={{ lineHeight: '30px' }} className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-1.5">
              {isAr ? 'القطاع / الإدارة (Sector / Dept)' : 'GASCO Sector / Dept'}
            </label>
            <div className="relative">
              <Building className="absolute top-3 left-3 h-3.5 w-3.5 text-slate-400" />
              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 pl-9 pr-3 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-gasco-green/30"
              >
                <option value="all">{isAr ? 'جميع القطاعات والإدارات' : 'All Sectors & Departments'}</option>
                <option value="Mechanical & Pipeline Maintenance">{isAr ? 'الصيانة الميكانيكية وخطوط الأنابيب' : 'Mechanical & Pipeline Maintenance'}</option>
                <option value="Electrical & Instrument Operations">{isAr ? 'العمليات الكهربائية والأجهزة' : 'Electrical & Instrument Operations'}</option>
                <option value="Process & Plants">{isAr ? 'العمليات والمحطات' : 'Process & Plants'}</option>
                <option value="Quality & Safety">{isAr ? 'الجودة والسلامة' : 'Quality & Safety'}</option>
                <option value="IT & Digital Services">{isAr ? 'تكنولوجيا المعلومات والخدمات الرقمية' : 'IT & Digital Services'}</option>
              </select>
            </div>
          </div>

          {/* Innovation Field / Strategic Category */}
          <div>
            <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-1.5">
              {isAr ? 'مجال الابتكار (Innovation Field)' : 'Innovation Field'}
            </label>
            <div className="relative">
              <SlidersHorizontal className="absolute top-3 left-3 h-3.5 w-3.5 text-slate-400" />
              <select
                value={selectedField}
                onChange={(e) => setSelectedField(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 pl-9 pr-3 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-gasco-green/30"
              >
                <option value="all">{isAr ? 'جميع المجالات' : 'All Fields'}</option>
                <option value="Sustainability & Environment">{isAr ? 'الاستدامة والبيئة' : 'Sustainability & Environment'}</option>
                <option value="Digital Transformation">{isAr ? 'التحول الرقمي' : 'Digital Transformation'}</option>
                <option value="Health, Safety & Environment (HSE)">{isAr ? 'الصحة والسلامة والبيئة' : 'Health, Safety & Environment'}</option>
                <option value="Operational Excellence">{isAr ? 'التميز التشغيلي' : 'Operational Excellence'}</option>
                <option value="People & Culture">{isAr ? 'الكوادر البشرية والثقافة' : 'People & Culture'}</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Premium Bento Hero Welcome Block */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-4">
        <div className="lg:col-span-3 rounded-3xl bg-gradient-to-br from-gasco-blue via-[#071F3F] to-[#0A2E5C] p-6 text-white border border-[#002D62]/30 shadow-[0_4px_20px_rgba(0,0,0,0.08)] relative overflow-hidden dark:from-slate-950 dark:to-slate-900">
          <div className="absolute right-0 top-0 -mr-16 -mt-16 h-64 w-64 rounded-full bg-gasco-green/5 blur-3xl" />
          <div className="absolute left-1/3 bottom-0 -ml-16 -mb-16 h-48 w-48 rounded-full bg-blue-500/5 blur-2xl" />
          
          <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4 h-full justify-between">
            <div>
              <span className="inline-block rounded-full bg-gasco-green/15 text-emerald-400 text-[10px] font-extrabold uppercase tracking-widest font-mono px-3 py-1 mb-3.5 border border-gasco-green/35">
                {isAr ? 'محرك الابتكار التفاعلي جاسكو نشط' : 'GASCO Core Innovation Engine Active'}
              </span>
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                {isAr ? `مرحباً بك مجدداً، ${currentUser.name}` : `Welcome back, ${currentUser.name}`}
              </h1>
              <p className="text-slate-350 dark:text-slate-400 text-xs md:text-sm mt-2 max-w-xl leading-relaxed">
                {isAr 
                  ? 'منصتك الموحدة لمراقبة وإطلاق وتدقيق حلول الطاقة وتكنولوجيا معالجة الغاز الطبيعي والحد من الانبعاثات الكربونية في جميع قطاعات الشركة.' 
                  : 'Your single interface to trace, evaluate, and scale engineering solutions, natural gas technologies, and net-zero projects across all GASCO sectors.'}
              </p>
            </div>
            
            <div className="flex shrink-0 items-center gap-2.5 bg-white/5 backdrop-blur-sm rounded-2xl p-3 border border-white/10">
              <div className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
              <div className="text-left font-mono">
                <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-wider">{isAr ? 'توقيت أبوظبي الموحد' : 'Abu Dhabi Standard Time'}</span>
                <span style={{ color: '#ffffff' }} className="text-xs font-bold">{isAr ? '١١ يوليو ٢٠٢٦' : '11 July 2026, 12:45 UTC+4'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Action Bento Card */}
        <div className="lg:col-span-1 rounded-3xl border border-slate-200/60 dark:border-slate-800 bg-white dark:bg-slate-900/40 p-6 flex flex-col justify-between shadow-[0_2px_12px_rgba(0,0,0,0.02)] relative overflow-hidden group hover:border-gasco-green/20 transition-all duration-300">
          <div className="absolute top-0 right-0 h-24 w-24 bg-gasco-green/5 rounded-bl-full translate-x-2 -translate-y-2 group-hover:scale-110 transition-transform" />
          <div>
            <span className="block text-[9px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500 font-mono">
              {isAr ? 'إجراءات سريعة' : 'Quick Actions'}
            </span>
            <h3 className="text-base font-bold text-slate-800 dark:text-white mt-1.5 leading-snug">
              {isAr ? 'هل لديك حل هندسي مبتكر؟' : 'Ready to Submit an Innovation?'}
            </h3>
            <p className="text-slate-500 dark:text-slate-400 text-xs mt-1.5 leading-relaxed">
              {isAr ? 'قم بصياغة مقترحك الابتكاري الآن وتتبع مراجعته خطوة بخطوة.' : 'Draft your technological solution and trace its evaluation steps immediately.'}
            </p>
          </div>
          <button
            onClick={() => setActiveTab('submit')}
            className="w-full mt-4.5 bg-gasco-green text-white hover:bg-emerald-700 font-bold text-xs py-2.5 px-4 rounded-xl shadow-sm transition hover:shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>{isAr ? 'تقديم فكرة جديدة' : 'Submit New Idea'}</span>
            <ChevronRight className={`h-3.5 w-3.5 ${isAr ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </div>

      {/* Idea Journey Pipeline Gate Tracker */}
      <IdeaJourneyTracker 
        ideas={ideas} 
        language={language} 
        onIdeaClick={(idea) => {
          setActiveTab('ideas');
        }}
      />

      {/* Asymmetric Bento Key Metrics Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-12">
        
        {/* KPI 1: Active Portfolio - Spans 4 Columns */}
        <motion.div
          whileHover={{ y: -3, scale: 1.01 }}
          className="rounded-3xl border border-slate-200/60 bg-white p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:border-slate-800 dark:bg-slate-900/45 hover:border-gasco-blue/20 hover:shadow-[0_4px_24px_rgba(0,0,0,0.06)] transition-all duration-300 lg:col-span-4 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500 font-mono">
                {t('innovationCapital')}
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gasco-blue-light text-gasco-blue dark:bg-sky-950/40 dark:text-sky-400 border border-gasco-blue/10">
                <Lightbulb className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-4">
              <h3 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight">{metrics.totalCount}</h3>
              <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium">{t('totalCountDesc')}</p>
            </div>
          </div>
          <div className="mt-4.5 flex items-center justify-between border-t border-slate-100 dark:border-slate-850 pt-3 text-[11px] font-bold text-gasco-blue dark:text-sky-400">
            <span>{metrics.submittedCount} {t('launchesInPipeline')}</span>
            <span className="text-[10px] text-slate-400 dark:text-slate-500 font-normal">{isAr ? 'مستقر' : 'Stable'}</span>
          </div>
        </motion.div>

        {/* KPI 2: Trials & Pilots - Spans 3 Columns */}
        <motion.div
          whileHover={{ y: -3, scale: 1.01 }}
          className="rounded-3xl border border-slate-200/60 bg-white p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:border-slate-800 dark:bg-slate-900/45 hover:border-gasco-blue/20 hover:shadow-[0_4px_24px_rgba(0,0,0,0.06)] transition-all duration-300 lg:col-span-3 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500 font-mono">
                {t('activePilots')}
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400 border border-amber-100/40">
                <Activity className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-4">
              <h3 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight">{metrics.activeTrials}</h3>
              <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium">{t('activeTrialsDesc')}</p>
            </div>
          </div>
          <div className="mt-4.5 flex items-center gap-1.5 border-t border-slate-100 dark:border-slate-850 pt-3 text-[11px] font-bold text-amber-600 dark:text-amber-400">
            <span>{t('criticalTelemetry')}</span>
          </div>
        </motion.div>

        {/* KPI 3: Deployed Systems - Spans 3 Columns */}
        <motion.div
          whileHover={{ y: -3, scale: 1.01 }}
          className="rounded-3xl border border-slate-200/60 bg-white p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:border-slate-800 dark:bg-slate-900/45 hover:border-gasco-blue/20 hover:shadow-[0_4px_24px_rgba(0,0,0,0.06)] transition-all duration-300 lg:col-span-3 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500 font-mono">
                {t('enterpriseSuccess')}
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gasco-accent text-gasco-green dark:bg-emerald-950/30 dark:text-emerald-400 border border-gasco-green/10">
                <CheckCircle className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-4">
              <h3 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight">{metrics.completedCount}</h3>
              <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium">{t('completedCountDesc')}</p>
            </div>
          </div>
          <div className="mt-4.5 flex items-center gap-1.5 border-t border-slate-100 dark:border-slate-850 pt-3 text-[11px] font-bold text-gasco-green dark:text-emerald-450">
            <span>{t('netZeroOffset')}</span>
          </div>
        </motion.div>

        {/* KPI 4: Technical Rating - Spans 2 Columns */}
        <motion.div
          whileHover={{ y: -3, scale: 1.01 }}
          className="rounded-3xl border border-slate-200/60 bg-white p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:border-slate-800 dark:bg-slate-900/45 hover:border-gasco-blue/20 hover:shadow-[0_4px_24px_rgba(0,0,0,0.06)] transition-all duration-300 lg:col-span-2 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500 font-mono">
                {t('auditQualityIndex')}
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-50 text-purple-600 dark:bg-purple-950/20 dark:text-purple-450 border border-purple-100/45">
                <Award className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-4">
              <h3 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight">
                {metrics.avgScore > 0 ? `${metrics.avgScore}/10` : '—'}
              </h3>
              <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium">{t('avgScoreDesc')}</p>
            </div>
          </div>
          <div className="mt-4.5 flex items-center gap-1.5 border-t border-slate-100 dark:border-slate-850 pt-3 text-[11px] font-bold text-purple-600 dark:text-purple-400">
            <span>{t('evaluatedByAudits')}</span>
          </div>
        </motion.div>

      </div>

      {/* Visual Analytics Grid: Category Donut & Pipeline Bar */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        
        {/* Category breakdown (Donut representation) */}
        <div className="rounded-2xl border border-slate-200/60 bg-white p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:border-slate-800 dark:bg-slate-900/45 lg:col-span-2 hover:border-gasco-blue/10 transition-all duration-300">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-850 pb-3">
            <div>
              <h4 className="font-sans text-sm font-bold text-slate-800 dark:text-white">{t('operationalCategoryMix')}</h4>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 font-medium">{t('submissionConcentration')}</p>
            </div>
            <FolderGit2 className="h-4.5 w-4.5 text-gasco-blue dark:text-sky-400" />
          </div>

          <div className="mt-5 flex flex-col items-center justify-center gap-5 sm:flex-row">
            {/* SVG Donut Illustration */}
            <div className="relative h-44 w-44 shrink-0">
              <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="transparent"
                  stroke={isDarkMode ? '#1e293b' : '#f1f5f9'}
                  strokeWidth="10"
                />
                {/* Dynamically drawing donut rings */}
                {(() => {
                  let accumulatedPercent = 0;
                  return categoryData.map((d, i) => {
                    if (d.count === 0) return null;
                    const strokeDasharray = `${d.percentage} ${100 - d.percentage}`;
                    const strokeDashoffset = -accumulatedPercent;
                    accumulatedPercent += d.percentage;

                    const isHovered = hoveredCategory === d.name;

                    return (
                      <circle
                        key={i}
                        cx="50"
                        cy="50"
                        r="40"
                        fill="transparent"
                        stroke={d.color}
                        strokeWidth={isHovered ? '13' : '10'}
                        strokeDasharray={strokeDasharray}
                        strokeDashoffset={strokeDashoffset}
                        pathLength="100"
                        className="transition-all duration-300 cursor-pointer"
                        onMouseEnter={() => setHoveredCategory(d.name)}
                        onMouseLeave={() => setHoveredCategory(null)}
                      />
                    );
                  });
                })()}
              </svg>
              {/* Inner Circle details */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500 font-mono">
                  {t('totalIdeas')}
                </span>
                <span className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">
                  {metrics.totalCount}
                </span>
              </div>
            </div>

            {/* Labels and values side legend */}
            <div className="flex-1 space-y-2.5 w-full min-w-0">
              {categoryData.map((d, index) => {
                const isHovered = hoveredCategory === d.name;
                return (
                  <div
                    key={index}
                    onMouseEnter={() => setHoveredCategory(d.name)}
                    onMouseLeave={() => setHoveredCategory(null)}
                    className={`rounded-xl p-2 transition-all duration-150 cursor-pointer ${
                      isHovered ? 'bg-slate-50 dark:bg-slate-800/40 ring-1 ring-slate-100/80 dark:ring-slate-800 shadow-[0_2px_8px_rgba(0,0,0,0.02)]' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${d.bgColor}`} />
                        <span className="truncate font-semibold text-slate-700 dark:text-slate-300">{translateCategory(d.name)}</span>
                      </div>
                      <span className={`font-bold text-slate-800 dark:text-white font-mono ${isAr ? 'mr-2' : 'ml-2'}`}>
                        {d.count} ({d.percentage}%)
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Pipeline funnel bar chart */}
        <div className="rounded-2xl border border-slate-200/60 bg-white p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:border-slate-800 dark:bg-slate-900/45 lg:col-span-3 hover:border-gasco-blue/10 transition-all duration-300">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-850 pb-3">
            <div>
              <h4 className="font-sans text-sm font-bold text-slate-800 dark:text-white">{t('workflowPipelineFunnel')}</h4>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 font-medium">{t('loadBalancingStages')}</p>
            </div>
            <TrendingUp className="h-4.5 w-4.5 text-gasco-blue dark:text-sky-400" />
          </div>

          <div className="mt-6 space-y-4">
            <div className={`flex h-44 items-end gap-3 border-b border-slate-150 dark:border-slate-800 pb-2`}>
              {statusCounts.map((stat, i) => {
                // Find maximum height count to normalize percentages
                const maxCount = Math.max(...statusCounts.map((s) => s.count), 1);
                const heightPercent = Math.round((stat.count / maxCount) * 100);

                return (
                  <div key={i} className="group relative flex flex-1 flex-col items-center">
                    {/* Hover Tooltip */}
                    <div className="pointer-events-none absolute -top-10 z-10 hidden rounded-xl bg-gasco-dark dark:bg-slate-800 px-2.5 py-1.5 text-[10px] font-bold text-white dark:text-slate-100 shadow-md group-hover:block whitespace-nowrap">
                      {translateStatus(stat.label)}: {stat.count} {language === 'ar' ? 'أفكار' : 'Ideas'}
                    </div>

                    {/* Score Bar */}
                    <div className="w-full flex justify-center">
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${Math.max(heightPercent, 4)}%` }}
                        transition={{ duration: 0.5, delay: i * 0.05 }}
                        className={`w-4/5 max-w-[28px] rounded-t-md transition-all duration-150 group-hover:opacity-85 ${stat.color} ${
                          stat.count > 0 ? 'shadow-sm' : 'bg-slate-100 dark:bg-slate-800'
                        }`}
                      />
                    </div>

                    {/* Numeric Count */}
                    <span className="mt-1.5 text-[11px] font-extrabold text-slate-700 dark:text-slate-300 font-mono">{stat.count}</span>
                  </div>
                );
              })}
            </div>

            {/* Labels under the bars */}
            <div className="flex justify-between gap-1 text-[8px] sm:text-[9px] font-bold text-slate-400 dark:text-slate-500 font-mono uppercase tracking-tight">
              {statusCounts.map((stat, i) => (
                <div key={i} className="flex-1 text-center truncate px-0.5" title={translateStatus(stat.label)}>
                  {translateStatus(stat.label)}
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* Two-Column Detail section: Activities & Interactive Sandbox Actions */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        
        {/* Recent Platform History */}
        <div className="rounded-2xl border border-slate-200/60 bg-white p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:border-slate-800 dark:bg-slate-900/45 lg:col-span-3 hover:border-gasco-blue/10 transition-all duration-300">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-850 pb-3">
            <div className="flex items-center gap-2">
              <Activity className="h-4.5 w-4.5 text-gasco-green" />
              <h4 className="font-sans text-sm font-bold text-slate-800 dark:text-white">{t('operationalLog')}</h4>
            </div>
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500 font-mono">
              {t('realTimeStream')}
            </span>
          </div>

          <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-850">
            {recentActivities.map((act, index) => (
              <div key={index} className="py-3.5 first:pt-0 last:pb-0">
                <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <span className="text-[11px] font-bold text-gasco-green dark:text-emerald-450 hover:underline cursor-pointer block truncate">
                      {act.ideaTitle}
                    </span>
                    <p className="mt-0.5 text-xs font-semibold text-slate-700 dark:text-slate-350">
                      {isAr ? 'تم التحديث بواسطة' : 'Changed by'} <span className="text-slate-900 dark:text-white font-bold">{act.changedBy}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10px] font-bold text-slate-400 dark:text-slate-550 font-mono">
                      {new Date(act.changedAt).toLocaleDateString(isAr ? 'ar-AE' : 'en-US', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                    <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${getStatusBadge(act.status)}`}>
                      {translateStatus(act.status)}
                    </span>
                  </div>
                </div>
                {act.comment && (
                  <p className="mt-2 rounded-xl bg-slate-50 dark:bg-slate-950/50 p-2.5 text-xs text-slate-600 dark:text-slate-400 border border-slate-100/60 dark:border-slate-850 font-medium">
                    &ldquo;{act.comment}&rdquo;
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Quick sandbox action helpers */}
        <div className="rounded-2xl border border-slate-200/60 bg-white p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:border-slate-800 dark:bg-slate-900/45 lg:col-span-2 hover:border-gasco-blue/10 transition-all duration-300">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-850 pb-3">
            <div className="flex items-center gap-2">
              <HelpCircle className="h-4.5 w-4.5 text-gasco-green" />
              <h4 className="font-sans text-sm font-bold text-slate-800 dark:text-white">{t('workflowGuide')}</h4>
            </div>
          </div>

          <div className="mt-4 space-y-3.5">
            <p className="text-xs font-medium leading-relaxed text-slate-500 dark:text-slate-400">
              {isAr 
                ? 'تقوم منصة جاسكو بتوجيه الأفكار الابتكارية عبر بوابات تشغيلية محددة. اختبر كفاءة خط التدفق من خلال تتبع هذه المهام التجريبية:'
                : 'The GASCO Platform guides ideas through structured gates. Test the end-to-end sandbox pipeline by completing these simulated gates:'}
            </p>

            <div className="space-y-2.5">
              {/* Task 1 */}
              <div className="flex items-start gap-3 rounded-xl bg-slate-50 dark:bg-slate-950/40 p-3 border border-slate-100/60 dark:border-slate-850">
                <div className="mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-blue-500/10 text-blue-500">
                  <span className="text-[10px] font-extrabold font-mono">1</span>
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-800 dark:text-white block">{t('task1Title')}</span>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                    {isAr ? (
                      <>
                        توجه إلى <button onClick={() => setActiveTab('submit')} className="text-gasco-green font-bold underline hover:text-emerald-700 transition-colors">تقديم فكرة جديدة</button> وانشر مسودة، أو اضغط على 'تقديم' لمسودة حالية في جدول المحفظة.
                      </>
                    ) : (
                      <>
                        Go to <button onClick={() => setActiveTab('submit')} className="text-gasco-green font-bold underline hover:text-emerald-700 transition-colors">Submit New Idea</button> and publish a draft, or click Submit on a Draft in your portfolio table.
                      </>
                    )}
                  </p>
                </div>
              </div>

              {/* Task 2 */}
              <div className="flex items-start gap-3 rounded-xl bg-slate-50 dark:bg-slate-950/40 p-3 border border-slate-100/60 dark:border-slate-850">
                <div className="mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-amber-500/10 text-amber-500">
                  <span className="text-[10px] font-extrabold font-mono">2</span>
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-800 dark:text-white block">{t('task2Title')}</span>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                    {t('task2Desc')}
                  </p>
                </div>
              </div>

              {/* Task 3 */}
              <div className="flex items-start gap-3 rounded-xl bg-slate-50 dark:bg-slate-950/40 p-3 border border-slate-100/60 dark:border-slate-850">
                <div className="mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-purple-500/10 text-purple-500">
                  <span className="text-[10px] font-extrabold font-mono">3</span>
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-800 dark:text-white block">{t('task3Title')}</span>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                    {t('task3Desc')}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
