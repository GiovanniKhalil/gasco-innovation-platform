/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { usePlatform } from '../context/PlatformContext';
import { Idea, IdeaStatus, ScoreCard, RoleType } from '../types';
import { 
  Search, 
  Filter, 
  Trash2, 
  Eye, 
  Calendar, 
  User, 
  Clock, 
  X, 
  Check, 
  AlertCircle, 
  ChevronRight, 
  ClipboardCheck, 
  HelpCircle,
  TrendingUp,
  Sliders,
  Send,
  Edit2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { IdeaJourneyTracker } from './IdeaJourneyTracker';

export const IdeasManagement: React.FC = () => {
  const { 
    ideas, 
    activeRole, 
    currentUser, 
    updateIdeaStatus, 
    deleteIdea,
    assignedEvaluator,
    language,
    t,
    isDarkMode,
    selectedIdeaId: contextSelectedIdeaId,
    setSelectedIdeaId: contextSetSelectedIdeaId
  } = usePlatform();

  // Helper for Category localization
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

  // Helper for Status localization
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

  // Helper for Impact localization
  const translateImpact = (val: string) => {
    if (language === 'ar') {
      switch (val) {
        case 'High': return 'أثر مرتفع';
        case 'Medium': return 'أثر متوسط';
        case 'Low': return 'أثر منخفض';
        default: return val;
      }
    }
    return val + ' Impact';
  };

  // Helper for Cost localization
  const translateCost = (val: string) => {
    if (language === 'ar') {
      switch (val) {
        case 'High': return 'تكلفة مرتفعة';
        case 'Medium': return 'تكلفة متوسطة';
        case 'Low': return 'تكلفة منخفضة';
        default: return val;
      }
    }
    return val + ' Cost';
  };

  // Search & Filters State
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortField, setSortField] = useState<'createdAt' | 'score' | 'title'>('createdAt');

  // Selected Idea for detail view / drawer
  const [selectedIdeaId, setSelectedIdeaIdState] = useState<string | null>(null);

  const setSelectedIdeaId = (id: string | null) => {
    setSelectedIdeaIdState(id);
    if (contextSetSelectedIdeaId) {
      contextSetSelectedIdeaId(id);
    }
  };

  // Score Input State (for Evaluator)
  const [scoreAlignment, setScoreAlignment] = useState(7);
  const [scoreFeasibility, setScoreFeasibility] = useState(7);
  const [scoreValue, setScoreValue] = useState(7);
  
  // New 4-Criteria 0-25 Scorecard States
  const [scoreInnovation, setScoreInnovation] = useState<number>(0);
  const [scoreFeasibilityNew, setScoreFeasibilityNew] = useState<number>(0);
  const [scoreImpactNew, setScoreImpactNew] = useState<number>(0);
  const [scoreCostEfficiency, setScoreCostEfficiency] = useState<number>(0);
  const [currentIdeaStatus, setCurrentIdeaStatus] = useState<IdeaStatus>('Submitted');

  const [evaluationComment, setEvaluationComment] = useState('');

  // Decision Comments State (for Coordinator, Employee response, etc.)
  const [actionComment, setActionComment] = useState('');
  const [needsInfoText, setNeedsInfoText] = useState('');

  // Draft Edit state
  const [isEditingDraft, setIsEditingDraft] = useState(false);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftCategory, setDraftCategory] = useState('');
  const [draftProblem, setDraftProblem] = useState('');
  const [draftSolution, setDraftSolution] = useState('');

  const selectedIdea = useMemo(() => {
    return ideas.find((i) => i.id === selectedIdeaId) || null;
  }, [ideas, selectedIdeaId]);

  // Handle opening the details drawer and loading states
  const handleOpenDrawer = (idea: Idea) => {
    setSelectedIdeaId(idea.id);
    setIsEditingDraft(false);
    setActionComment('');
    setNeedsInfoText('');
    setEvaluationComment(idea.evaluatorComments || '');
    setCurrentIdeaStatus(idea.status);
    
    // Pre-populate score states if already scored
    if (idea.scores) {
      let alignment10 = idea.scores.alignment;
      let feasibility10 = idea.scores.feasibility;
      let value10 = idea.scores.value;

      // Fix potential bug where 0-25 values were mistakenly saved in 1-10 fields
      if (alignment10 > 10) alignment10 = Math.round((alignment10 / 25) * 10);
      if (feasibility10 > 10) feasibility10 = Math.round((feasibility10 / 25) * 10);
      if (value10 > 10) value10 = Math.round((value10 / 25) * 10);

      setScoreAlignment(alignment10);
      setScoreFeasibility(feasibility10);
      setScoreValue(value10);
      
      setScoreInnovation(idea.scores.innovation !== undefined ? idea.scores.innovation : Math.round(alignment10 * 2.5));
      setScoreFeasibilityNew(idea.scores.feasibilityNew !== undefined ? idea.scores.feasibilityNew : (idea.scores.innovation !== undefined && idea.scores.feasibility > 10 ? idea.scores.feasibility : Math.round(feasibility10 * 2.5)));
      setScoreImpactNew(idea.scores.impact !== undefined ? idea.scores.impact : Math.round(value10 * 2.5));
      setScoreCostEfficiency(idea.scores.costEfficiency !== undefined ? idea.scores.costEfficiency : 5);
    } else {
      setScoreAlignment(7);
      setScoreFeasibility(7);
      setScoreValue(7);
      
      setScoreInnovation(0);
      setScoreFeasibilityNew(0);
      setScoreImpactNew(0);
      setScoreCostEfficiency(0);
    }

    // Pre-populate draft editing fields
    setDraftTitle(idea.title);
    setDraftCategory(idea.category);
    setDraftProblem(idea.problemStatement);
    setDraftSolution(idea.proposedSolution);
  };

  // Synchronize context selectedIdeaId to open drawer
  React.useEffect(() => {
    if (contextSelectedIdeaId) {
      const idea = ideas.find((i) => i.id === contextSelectedIdeaId);
      if (idea) {
        handleOpenDrawer(idea);
      }
    } else {
      setSelectedIdeaIdState(null);
    }
  }, [contextSelectedIdeaId, ideas]);

  // Filter and Sort ideas
  const filteredIdeas = useMemo(() => {
    let result = [...ideas];

    // Employee can only see their own submissions or public states (excluding Drafts of others)
    if (activeRole === 'Employee') {
      result = result.filter(
        (i) => i.submittedBy === currentUser.name || i.status !== 'Draft'
      );
    }

    // Apply Search
    if (search.trim()) {
      const term = search.toLowerCase();
      result = result.filter(
        (i) =>
          i.title.toLowerCase().includes(term) ||
          i.description.toLowerCase().includes(term) ||
          i.submittedBy.toLowerCase().includes(term) ||
          i.id.toLowerCase().includes(term)
      );
    }

    // Apply Category Filter
    if (categoryFilter !== 'All') {
      result = result.filter((i) => i.category === categoryFilter);
    }

    // Apply Status Filter
    if (statusFilter !== 'All') {
      result = result.filter((i) => i.status === statusFilter);
    }

    // Apply Sort
    result.sort((a, b) => {
      if (sortField === 'createdAt') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      if (sortField === 'title') {
        return a.title.localeCompare(b.title);
      }
      if (sortField === 'score') {
        const scoreA = a.scores ? (a.scores.alignment + a.scores.feasibility + a.scores.value) / 3 : 0;
        const scoreB = b.scores ? (b.scores.alignment + b.scores.feasibility + b.scores.value) / 3 : 0;
        return scoreB - scoreA;
      }
      return 0;
    });

    return result;
  }, [ideas, activeRole, currentUser.name, search, categoryFilter, statusFilter, sortField]);

  // Unique lists for filtering dropdowns
  const workflowStatusOptions = [
    { value: 'Submitted', labelEn: 'Submitted', labelAr: 'مقدم للمراجعة' },
    { value: 'Under Review', labelEn: 'Under Evaluation', labelAr: 'تحت التقييم' },
    { value: 'Approved for Trial', labelEn: 'Approved for Trial', labelAr: 'مقبول للتجربة' },
    { value: 'Completed', labelEn: 'Completed', labelAr: 'تم التنفيذ والاعتماد' },
    { value: 'Closed', labelEn: 'Rejected', labelAr: 'مرفوض' },
  ];

  const categoriesList = [
    'Sustainability & Environment',
    'Digital Transformation',
    'Health, Safety & Environment (HSE)',
    'Operational Excellence',
    'People & Culture',
  ];

  const statusesList: IdeaStatus[] = [
    'Draft',
    'Submitted',
    'Under Review',
    'Needs Info',
    'Approved for Trial',
    'In Progress',
    'Completed',
    'Closed',
  ];

  // Colors for statuses
  const getStatusStyle = (status: IdeaStatus) => {
    switch (status) {
      case 'Draft':
        return { bg: 'bg-slate-100', text: 'text-slate-700', border: 'border-slate-200' };
      case 'Submitted':
        return { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' };
      case 'Under Review':
        return { bg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-200' };
      case 'Needs Info':
        return { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200 animate-pulse' };
      case 'Approved for Trial':
        return { bg: 'bg-teal-50', text: 'text-teal-700', border: 'border-teal-200' };
      case 'In Progress':
        return { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' };
      case 'Completed':
        return { bg: 'bg-green-50', text: 'text-gasco-green', border: 'border-green-200' };
      case 'Closed':
        return { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200' };
    }
  };

  // Submit Unified Review & Scorecard Change
  const handleUnifiedReviewSubmit = () => {
    if (!selectedIdea) return;
    
    const scoreCard: ScoreCard = {
      alignment: scoreAlignment, // 1 to 10
      feasibility: scoreFeasibility, // 1 to 10
      value: scoreValue, // 1 to 10
      innovation: scoreInnovation, // 0 to 25
      impact: scoreImpactNew, // 0 to 25
      costEfficiency: scoreCostEfficiency, // 0 to 25
      feasibilityNew: scoreFeasibilityNew, // 0 to 25
    };

    updateIdeaStatus(
      selectedIdea.id,
      currentIdeaStatus,
      evaluationComment || 'Technical evaluation & workflow status updated.',
      scoreCard,
      { 
        evaluatorComments: evaluationComment,
        evaluatorName: currentUser.name
      }
    );
  };

  // Save changes to Draft
  const handleSaveDraftChanges = () => {
    if (!selectedIdea) return;
    updateIdeaStatus(
      selectedIdea.id,
      'Draft',
      'Author updated draft specifications.',
      undefined,
      {
        title: draftTitle,
        category: draftCategory,
        problemStatement: draftProblem,
        proposedSolution: draftSolution,
      }
    );
    setIsEditingDraft(false);
  };

  return (
    <div id="ideas-tab-content" className="relative space-y-6">
      {/* Search and Filters panel */}
      <div className="rounded-2xl border border-slate-200/60 bg-white p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:border-slate-800 dark:bg-slate-900/45 hover:border-gasco-blue/10 transition-all duration-300">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Search bar */}
          <div className="relative flex-1">
            {language === 'ar' ? (
              <>
                <Search className="absolute top-3.5 right-4 h-4.5 w-4.5 text-slate-400" />
                <input
                  id="search-input"
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="ابحث بالعنوان، الوصف، المؤلف، أو رمز الفكرة..."
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent dark:bg-slate-950 pr-11 pl-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-gasco-green/15 focus:border-gasco-green transition-all dark:text-white"
                />
              </>
            ) : (
              <>
                <Search className="absolute top-3.5 left-4 h-4.5 w-4.5 text-slate-400" />
                <input
                  id="search-input"
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by title, description, keywords, author ID..."
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent dark:bg-slate-950 pl-11 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-gasco-green/15 focus:border-gasco-green transition-all dark:text-white"
                />
              </>
            )}
          </div>

          {/* Filtering dropdowns */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Category selection */}
            <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 px-3 py-2 bg-slate-50/50 dark:bg-slate-950/40">
              <Sliders className="h-3.5 w-3.5 text-slate-400" />
              <select
                id="filter-category"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="bg-transparent text-xs font-semibold text-slate-700 dark:text-slate-300 focus:outline-none cursor-pointer"
              >
                <option value="All">{language === 'ar' ? 'جميع التصنيفات' : 'All Categories'}</option>
                {categoriesList.map((cat) => (
                  <option key={cat} value={cat} className="dark:bg-slate-900">
                    {translateCategory(cat)}
                  </option>
                ))}
              </select>
            </div>

            {/* Status selection */}
            <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 px-3 py-2 bg-slate-50/50 dark:bg-slate-950/40">
              <Filter className="h-3.5 w-3.5 text-slate-400" />
              <select
                id="filter-status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-transparent text-xs font-semibold text-slate-700 dark:text-slate-300 focus:outline-none cursor-pointer"
              >
                <option value="All">{language === 'ar' ? 'جميع الحالات' : 'All Statuses'}</option>
                {statusesList.map((stat) => (
                  <option key={stat} value={stat} className="dark:bg-slate-900">
                    {translateStatus(stat)}
                  </option>
                ))}
              </select>
            </div>

            {/* Sorting field */}
            <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 px-3 py-2 bg-slate-50/50 dark:bg-slate-950/40">
              <span className="text-xs font-semibold text-slate-400">{language === 'ar' ? 'فرز حسب:' : 'Sort:'}</span>
              <select
                id="sort-selector"
                value={sortField}
                onChange={(e) => setSortField(e.target.value as 'createdAt' | 'score' | 'title')}
                className="bg-transparent text-xs font-semibold text-slate-700 dark:text-slate-300 focus:outline-none cursor-pointer"
              >
                <option value="createdAt" className="dark:bg-slate-900">{language === 'ar' ? 'الأحدث أولاً' : 'Newest First'}</option>
                <option value="score" className="dark:bg-slate-900">{language === 'ar' ? 'الأعلى تقييماً' : 'Highest Score'}</option>
                <option value="title" className="dark:bg-slate-900">{language === 'ar' ? 'العنوان أبجدياً' : 'A-Z Title'}</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Main Table view */}
      <div className="rounded-2xl border border-slate-200/60 bg-white dark:border-slate-800 dark:bg-slate-900/40 shadow-[0_2px_12px_rgba(0,0,0,0.03)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className={`w-full ${language === 'ar' ? 'text-right' : 'text-left'} border-collapse`}>
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/45 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-450">
                <th className="px-6 py-4">{language === 'ar' ? 'العنوان والمعرف الاستراتيجي' : 'Title & Strategic ID'}</th>
                <th className="px-6 py-4">{language === 'ar' ? 'تصنيف الركيزة' : 'Sector Pillar'}</th>
                <th className="px-6 py-4">{language === 'ar' ? 'المؤلف الرئيسي' : 'Lead Author'}</th>
                <th className="px-6 py-4">{language === 'ar' ? 'حالة خط التدفق' : 'Workflow Status'}</th>
                <th className="px-6 py-4">{language === 'ar' ? 'تقييم التدقيق' : 'Audit Rating'}</th>
                <th className={`px-6 py-4 ${language === 'ar' ? 'text-left' : 'text-right'}`}>{language === 'ar' ? 'الإجراءات' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredIdeas.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center justify-center text-slate-400 dark:text-slate-550">
                      <AlertCircle className="h-8 w-8 text-slate-300 dark:text-slate-700" />
                      <p className="mt-2 text-sm font-semibold text-slate-750 dark:text-slate-300">
                        {language === 'ar' ? 'لا يوجد أفكار مطابقة لمعايير البحث في العرض الحالي' : 'No matching ideas found in current view'}
                      </p>
                      <p className="text-xs">
                        {language === 'ar' ? 'قم بتعديل خيارات التصفية أو البحث لعرض المدخلات الأخرى.' : 'Adjust filters or search parameters to view other entries.'}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredIdeas.map((idea) => {
                  const style = getStatusStyle(idea.status);
                  // Calc individual scores
                  const scoreAvg = idea.scores
                    ? parseFloat(((idea.scores.alignment + idea.scores.feasibility + idea.scores.value) / 3).toFixed(1))
                    : null;

                  return (
                    <tr
                      key={idea.id}
                      className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition duration-150 group cursor-pointer"
                      onClick={() => handleOpenDrawer(idea)}
                    >
                      {/* Title & ID */}
                      <td className="px-6 py-4.5 max-w-sm">
                        <span className="font-sans text-xs font-semibold text-slate-400 dark:text-slate-500 block tracking-tight uppercase">
                          {idea.id}
                        </span>
                        <span className="font-sans text-sm font-bold text-slate-800 dark:text-slate-200 line-clamp-1 group-hover:text-gasco-green transition">
                          {idea.title}
                        </span>
                      </td>

                      {/* Sector */}
                      <td className="px-6 py-4.5 text-xs font-semibold text-slate-600 dark:text-slate-350">
                        {translateCategory(idea.category)}
                      </td>

                      {/* Lead Submitter */}
                      <td className="px-6 py-4.5">
                        <div className="flex items-center gap-2">
                          <div className="h-6.5 w-6.5 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center font-mono text-[9px] font-bold uppercase text-slate-600 dark:text-slate-300">
                            {idea.submittedBy.split(' ').map((n) => n[0]).join('')}
                          </div>
                          <div>
                            <span className="text-xs font-bold text-slate-700 dark:text-slate-200 block leading-tight">
                              {idea.submittedBy}
                            </span>
                            <span className="text-[10px] text-slate-400 dark:text-slate-500 block">
                              {idea.submittedByDept.split('&')[0]}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4.5">
                        <span className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${style.bg} ${style.text} ${style.border} dark:bg-opacity-10`}>
                          {translateStatus(idea.status)}
                        </span>
                      </td>

                      {/* Scores */}
                      <td className="px-6 py-4.5">
                        {scoreAvg ? (
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-extrabold text-slate-800 dark:text-slate-200">{scoreAvg}</span>
                            <span className="text-[10px] text-slate-400 dark:text-slate-500">/ 10</span>
                          </div>
                        ) : (
                          <span className="text-xs font-medium text-slate-400 dark:text-slate-600">—</span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className={`px-6 py-4.5 ${language === 'ar' ? 'text-left' : 'text-right'}`}>
                        <button
                          id={`action-btn-view-${idea.id}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenDrawer(idea);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-850 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition shadow-sm"
                        >
                          <Eye className="h-3.5 w-3.5 text-gasco-green" />
                          <span>{language === 'ar' ? 'عرض التدقيق' : 'Audit View'}</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Dynamic Slide-out Overlay Drawer */}
      <AnimatePresence>
        {selectedIdea && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm"
              onClick={() => setSelectedIdeaId(null)}
            />

            {/* Drawer Container */}
            <motion.div
              initial={{ translateX: language === 'ar' ? '-100%' : '100%' }}
              animate={{ translateX: 0 }}
              exit={{ translateX: language === 'ar' ? '-100%' : '100%' }}
              transition={{ type: 'spring', damping: 26, stiffness: 220 }}
              className={`fixed inset-y-0 z-50 flex h-full w-full flex-col bg-white dark:bg-slate-950 shadow-2xl ${
                language === 'ar' ? 'left-0 border-r' : 'right-0 border-l'
              } border-slate-250 dark:border-slate-800 w-full sm:max-w-xl md:max-w-3xl lg:max-w-5xl xl:max-w-5xl text-slate-800 dark:text-white`}
            >
              {/* Drawer Header */}
              <div className="flex items-center justify-between border-b border-slate-150 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-6 py-4.5">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    {language === 'ar' ? 'عقدة مراجعة وتدقيق الفكرة' : 'Audit Review Node'} &bull; {selectedIdea.id}
                  </span>
                  <h3 className="font-sans text-base font-bold text-slate-800 dark:text-white leading-snug">
                    {selectedIdea.title}
                  </h3>
                </div>
                <button
                  id="drawer-close-btn"
                  onClick={() => setSelectedIdeaId(null)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 transition"
                >
                  <X className="h-5.5 w-5.5" />
                </button>
              </div>

              {/* Drawer Body Scroll */}
              <div className="flex-1 overflow-hidden flex flex-col lg:flex-row divide-y lg:divide-y-0 lg:divide-x divide-slate-150 dark:divide-slate-800 rtl:lg:divide-x-reverse">
                
                {/* LEFT COLUMN: Specifications & Details */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6 lg:max-w-[calc(100%-380px)] xl:max-w-[calc(100%-420px)]">
                {/* Draft editing panel */}
                {isEditingDraft ? (
                  <div className="space-y-4 rounded-xl border border-[#009639]/30 bg-[#009639]/5 p-4 dark:border-emerald-500/20 dark:bg-emerald-950/10">
                    <h4 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wide flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800 pb-2">
                      <Edit2 className="h-4 w-4 text-[#009639]" />
                      {language === 'ar' ? 'تعديل وثيقة مقترح المسودة' : 'Edit Draft Proposal'}
                    </h4>
                    
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
                        {language === 'ar' ? 'عنوان الفكرة' : 'Title'}
                      </label>
                      <input
                        type="text"
                        value={draftTitle}
                        onChange={(e) => setDraftTitle(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-xs focus:outline-none focus:border-[#009639] dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
                        {language === 'ar' ? 'الركيزة الاستراتيجية' : 'Strategic Category'}
                      </label>
                      <select
                        value={draftCategory}
                        onChange={(e) => setDraftCategory(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-2 text-xs focus:outline-none focus:border-[#009639] dark:text-white"
                      >
                        {categoriesList.map((cat) => (
                          <option key={cat} value={cat} className="dark:bg-slate-900">
                            {translateCategory(cat)}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
                        {language === 'ar' ? 'تشخيص المشكلة التشغيلية' : 'Problem Statement'}
                      </label>
                      <textarea
                        value={draftProblem}
                        onChange={(e) => setDraftProblem(e.target.value)}
                        rows={3}
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-xs focus:outline-none focus:border-[#009639] dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
                        {language === 'ar' ? 'المواصفات والحل الهندسي المقترح' : 'Proposed Solution'}
                      </label>
                      <textarea
                        value={draftSolution}
                        onChange={(e) => setDraftSolution(e.target.value)}
                        rows={3}
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-xs focus:outline-none focus:border-[#009639] dark:text-white"
                      />
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                      <button
                        onClick={() => setIsEditingDraft(false)}
                        className="rounded-lg bg-slate-200 dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-250"
                      >
                        {language === 'ar' ? 'إلغاء' : 'Cancel'}
                      </button>
                      <button
                        onClick={handleSaveDraftChanges}
                        className="rounded-lg bg-[#009639] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#008030]"
                      >
                        {language === 'ar' ? 'حفظ تعديلات المسودة' : 'Save Draft Updates'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Interactive Idea Journey Slide Stepper */}
                    <div className="mb-2">
                      <IdeaJourneyTracker 
                        currentStatus={selectedIdea.status} 
                        language={language} 
                        onStatusChange={(status) => {
                          updateIdeaStatus(
                            selectedIdea.id,
                            status,
                            language === 'ar' 
                              ? `تم تحديث المرحلة بنجاح عبر مسار هندسة الأفكار التفاعلي.` 
                              : `Stage successfully transitioned via interactive Idea Pipeline tracker.`
                          );
                          setCurrentIdeaStatus(status);
                        }}
                      />
                    </div>

                    {/* Status & Core Meta */}
                    <div className="grid grid-cols-2 gap-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4">
                      <div>
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                          {language === 'ar' ? 'الحالة الحالية لخط التدفق' : 'Current Status'}
                        </span>
                        <span className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-bold mt-1 ${getStatusStyle(selectedIdea.status).bg} ${getStatusStyle(selectedIdea.status).text} ${getStatusStyle(selectedIdea.status).border} dark:bg-opacity-20`}>
                          {translateStatus(selectedIdea.status)}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                          {language === 'ar' ? 'الركيزة الاستراتيجية' : 'Strategic Category'}
                        </span>
                        <span className="block text-xs font-bold text-slate-700 dark:text-slate-200 mt-1.5">
                          {translateCategory(selectedIdea.category)}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                          {language === 'ar' ? 'المؤلف والقطاع' : 'Author & Sector'}
                        </span>
                        <span className="block text-xs font-bold text-slate-700 dark:text-slate-200 mt-1">{selectedIdea.submittedBy}</span>
                        <span className="block text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">{selectedIdea.submittedByDept}</span>
                      </div>
                      <div>
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                          {language === 'ar' ? 'تقدير الأثر والتكلفة' : 'Impact & Est Cost'}
                        </span>
                        <div className="flex gap-1.5 mt-1">
                          <span className="rounded bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-150 dark:border-indigo-900 px-1.5 py-0.5 text-[9px] font-bold text-indigo-700 dark:text-indigo-300">
                            {translateImpact(selectedIdea.impact)}
                          </span>
                          <span className="rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-1.5 py-0.5 text-[9px] font-bold text-slate-700 dark:text-slate-300">
                            {translateCost(selectedIdea.costEstimate)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Problem Statement details */}
                    <div className="space-y-1.5">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                        {language === 'ar' ? '١. تحليل المشكلة الفنية وتشخيص الأثر' : '1. Problem Analysis'}
                      </h4>
                      <p className="text-xs font-medium leading-relaxed text-slate-600 dark:text-slate-350 bg-slate-50/50 dark:bg-slate-900/20 rounded-xl p-3 border border-slate-100 dark:border-slate-850">
                        {selectedIdea.problemStatement}
                      </p>
                    </div>

                    {/* Solution Proposed details */}
                    <div className="space-y-1.5">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                        {language === 'ar' ? '٢. المقترح الهندسي والحل التكنولوجي البديل' : '2. Technical Solution Proposal'}
                      </h4>
                      <p className="text-xs font-medium leading-relaxed text-slate-600 dark:text-slate-350 bg-slate-50/50 dark:bg-slate-900/20 rounded-xl p-3 border border-slate-100 dark:border-slate-850">
                        {selectedIdea.proposedSolution}
                      </p>
                    </div>

                    {/* Score Matrix Breakdown */}
                    {selectedIdea.scores && (() => {
                      let alignment = selectedIdea.scores.alignment;
                      let feasibility = selectedIdea.scores.feasibility;
                      let value = selectedIdea.scores.value;

                      // Sanitize if they are out of 25 (legacy bug)
                      if (alignment > 10) alignment = Math.round((alignment / 25) * 10);
                      if (feasibility > 10) feasibility = Math.round((feasibility / 25) * 10);
                      if (value > 10) value = Math.round((value / 25) * 10);

                      const overallAverage = parseFloat(((alignment + feasibility + value) / 3).toFixed(1));

                      return (
                        <div className="space-y-3 rounded-xl border border-purple-150 dark:border-purple-900/50 bg-purple-50/15 dark:bg-purple-950/10 p-4">
                          <div className="flex items-center justify-between border-b border-purple-100 dark:border-purple-900 pb-1.5">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-purple-700 dark:text-purple-400">
                              {language === 'ar' ? 'تحليل بطاقة التقييم المعتمدة' : 'Scorecard Analysis'}
                            </h4>
                            <span className="text-xs font-bold text-purple-700 dark:text-purple-350">
                              {language === 'ar' ? 'المعدل العام للتدقيق:' : 'Overall Average:'} {overallAverage} / 10
                            </span>
                          </div>
                          <div className="space-y-2.5">
                            {/* Score 1 */}
                            <div>
                              <div className="flex justify-between text-[11px] font-bold text-slate-600 dark:text-slate-350">
                                <span>{language === 'ar' ? 'المحاذاة الاستراتيجية لمشاريع أدنوك جاسكو' : 'Strategic Alignment'}</span>
                                <span>{alignment} / 10</span>
                              </div>
                              <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full mt-1.5">
                                <div
                                  className="h-full bg-purple-500 rounded-full"
                                  style={{ width: `${alignment * 10}%` }}
                                />
                              </div>
                            </div>

                            {/* Score 2 */}
                            <div>
                              <div className="flex justify-between text-[11px] font-bold text-slate-600 dark:text-slate-350">
                                <span>{language === 'ar' ? 'الجدوى التقنية والعملية الميدانية' : 'Technical Feasibility'}</span>
                                <span>{feasibility} / 10</span>
                              </div>
                              <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full mt-1.5">
                                <div
                                  className="h-full bg-purple-500 rounded-full"
                                  style={{ width: `${feasibility * 10}%` }}
                                />
                              </div>
                            </div>

                            {/* Score 3 */}
                            <div>
                              <div className="flex justify-between text-[11px] font-bold text-slate-600 dark:text-slate-350">
                                <span>{language === 'ar' ? 'العائد والقيمة المضافة للشركة' : 'Enterprise Return & Value'}</span>
                                <span>{value} / 10</span>
                              </div>
                              <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full mt-1.5">
                                <div
                                  className="h-full bg-purple-500 rounded-full"
                                  style={{ width: `${value * 10}%` }}
                                />
                              </div>
                            </div>
                          </div>

                          {selectedIdea.evaluatorComments && (
                            <div className="mt-2 text-xs border-t border-purple-100 dark:border-purple-900 pt-2 text-slate-600 dark:text-slate-350 leading-relaxed font-medium">
                              <span className="font-bold text-purple-700 dark:text-purple-400">
                                {language === 'ar' ? 'تعليقات المدقق الفني الملحقة' : 'Auditor Comments'} ({selectedIdea.evaluatorName}):
                              </span> &ldquo;{selectedIdea.evaluatorComments}&rdquo;
                            </div>
                          )}
                        </div>
                      );
                    })()}

                    {/* Needs info alert */}
                    {selectedIdea.status === 'Needs Info' && selectedIdea.needsInfoDetails && (
                      <div className="flex gap-2.5 rounded-xl border border-amber-200 dark:border-amber-900 bg-amber-50/40 dark:bg-amber-950/20 p-4 text-xs font-medium text-amber-800 dark:text-amber-300">
                        <AlertCircle className="h-5 w-5 shrink-0 text-amber-600" />
                        <div>
                          <span className="font-bold block">{language === 'ar' ? 'مطلوب إجراء فوري: تفاصيل وتوضيحات مطلوبة' : 'Action Item: Information Requested'}</span>
                          <p className="mt-1 leading-relaxed text-amber-700 dark:text-amber-400">&ldquo;{selectedIdea.needsInfoDetails}&rdquo;</p>
                        </div>
                      </div>
                    )}
                  </>
                )}

                {/* Workflow Transitions Timeline */}
                <div className="border-t border-slate-150 dark:border-slate-800 pt-5 space-y-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    {language === 'ar' ? 'سجل بوابات ومراحل تدفق العمل' : 'Workflow Gate Logs'}
                  </h4>
                  <div className={`space-y-4 relative ${language === 'ar' ? 'pr-4 border-r mr-1.5' : 'pl-4 border-l ml-1.5'} border-slate-150 dark:border-slate-800`}>
                    {selectedIdea.statusHistory.map((history, idx) => (
                      <div key={idx} className="relative">
                        {/* Dot marker */}
                        <span className={`absolute ${language === 'ar' ? '-right-[20.5px]' : '-left-[20.5px]'} top-1.5 h-2.5 w-2.5 rounded-full bg-[#009639] ring-4 ring-white dark:ring-slate-950`} />
                        <div>
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-slate-800 dark:text-slate-200">{translateStatus(history.status)}</span>
                            <span className="text-[10px] text-slate-400 dark:text-slate-500">
                              {new Date(history.changedAt).toLocaleDateString(language === 'ar' ? 'ar-AE' : 'en-US', {
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-500 dark:text-slate-400 block">
                            {language === 'ar' ? 'بواسطة:' : 'By:'} {history.changedBy}
                          </span>
                          {history.comment && (
                            <p className="mt-1.5 rounded-lg bg-slate-50 dark:bg-slate-900 p-2 text-xs font-medium text-slate-600 dark:text-slate-350 leading-relaxed">
                              {history.comment}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div> {/* Close LEFT COLUMN */}

              {/* RIGHT COLUMN: Interactive Auditor & Workflow Workspace */}
              <div className="w-full lg:w-[380px] xl:w-[420px] shrink-0 overflow-y-auto p-6 bg-slate-50/50 dark:bg-slate-900/15 space-y-6 border-t lg:border-t-0 border-slate-200 dark:border-slate-850">
                
                {/* Panel Title */}
                <div className="border-b border-slate-150 dark:border-slate-800 pb-3">
                  <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <Sliders className="h-4 w-4 text-gasco-green" />
                    {language === 'ar' ? 'منصة مراجعة واعتماد الفكرة' : 'Audit & Evaluation Hub'}
                  </h3>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 leading-relaxed">
                    {language === 'ar' ? 'تعديل سير العمل، تدوين تقييمات نقاط الأثر، وإرفاق توصيات التدقيق الفني.' : 'Modify workflow stages, scorecard points, and register auditor recommendations.'}
                  </p>
                </div>

                {/* 1. WORKFLOW STATUS SELECTION */}
                <div className="space-y-2">
                  <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500">
                    {language === 'ar' ? 'حالة سير العمل (Workflow Status)' : 'Workflow Status'}
                  </label>
                  <select
                    value={currentIdeaStatus}
                    onChange={(e) => setCurrentIdeaStatus(e.target.value as IdeaStatus)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2.5 text-xs font-bold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-gasco-green/30 cursor-pointer"
                  >
                    {workflowStatusOptions.map((opt) => (
                      <option key={opt.value} value={opt.value} className="dark:bg-slate-950 font-bold">
                        {language === 'ar' ? opt.labelAr : opt.labelEn}
                      </option>
                    ))}
                  </select>
                </div>

                {/* 2. EVALUATION SCORECARD */}
                <div className="space-y-4 rounded-2xl border border-slate-200/60 dark:border-slate-850 bg-white dark:bg-slate-900/40 p-4.5 shadow-sm">
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2 mb-3">
                    <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-350">
                      {language === 'ar' ? 'بطاقة تقييم الأثر (0-25 لكل معيار)' : 'EVALUATION SCORECARD'}
                    </h4>
                    <span className="rounded bg-gasco-green/10 px-2 py-0.5 text-[9px] font-extrabold text-emerald-600 dark:text-emerald-400 border border-gasco-green/20">
                      {language === 'ar' ? 'الحد الأقصى ١٠٠ نقطة' : 'Max 100 pts'}
                    </span>
                  </div>

                  <div className="space-y-4">
                    {/* Innovation Slider */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                        <span>{language === 'ar' ? 'الابتكار والحلول الذكية' : 'Innovation'}</span>
                        <span className="font-mono text-[#009639]">{scoreInnovation} / 25</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="25"
                        value={scoreInnovation}
                        onChange={(e) => {
                          const val = parseInt(e.target.value);
                          setScoreInnovation(val);
                          setScoreAlignment(Math.max(1, Math.min(10, Math.round((val / 25) * 10))));
                        }}
                        className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-[#009639]"
                      />
                    </div>

                    {/* Feasibility Slider */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                        <span>{language === 'ar' ? 'قابلية التطبيق والجدوى الميدانية' : 'Feasibility'}</span>
                        <span className="font-mono text-[#009639]">{scoreFeasibilityNew} / 25</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="25"
                        value={scoreFeasibilityNew}
                        onChange={(e) => {
                          const val = parseInt(e.target.value);
                          setScoreFeasibilityNew(val);
                          setScoreFeasibility(Math.max(1, Math.min(10, Math.round((val / 25) * 10))));
                        }}
                        className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-[#009639]"
                      />
                    </div>

                    {/* Impact Slider */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                        <span>{language === 'ar' ? 'الأثر المترتب والمنافع التشغيلية' : 'Impact & Benefits'}</span>
                        <span className="font-mono text-[#009639]">{scoreImpactNew} / 25</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="25"
                        value={scoreImpactNew}
                        onChange={(e) => {
                          const val = parseInt(e.target.value);
                          setScoreImpactNew(val);
                          setScoreValue(Math.max(1, Math.min(10, Math.round((val / 25) * 10))));
                        }}
                        className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-[#009639]"
                      />
                    </div>

                    {/* Cost Efficiency Slider */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                        <span>{language === 'ar' ? 'كفاءة التكلفة والوفر الاقتصادي' : 'Cost Efficiency'}</span>
                        <span className="font-mono text-[#009639]">{scoreCostEfficiency} / 25</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="25"
                        value={scoreCostEfficiency}
                        onChange={(e) => setScoreCostEfficiency(parseInt(e.target.value))}
                        className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-[#009639]"
                      />
                    </div>
                  </div>

                  {/* TOTAL EVALUATION SCORE CARD */}
                  {(() => {
                    const totalScore = scoreInnovation + scoreFeasibilityNew + scoreImpactNew + scoreCostEfficiency;
                    
                    const getScoreBadge = (total: number) => {
                      if (total < 35) {
                        return {
                          textAr: '❄️ جدوى تطبيق منخفضة',
                          textEn: '❄️ LOW FEASIBILITY',
                          className: 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        };
                      } else if (total < 60) {
                        return {
                          textAr: '📈 حل تقني قابل للتطبيق',
                          textEn: '📈 FEASIBLE SOLUTION',
                          className: 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                        };
                      } else if (total < 85) {
                        return {
                          textAr: '⚡ إمكانية وقيمة عالية',
                          textEn: '⚡ HIGH POTENTIAL',
                          className: 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                        };
                      } else {
                        return {
                          textAr: '🏆 ابتكار هندسي ممتاز',
                          textEn: '🏆 EXCELLENT INNOVATION',
                          className: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        };
                      }
                    };
                    const scoreBadge = getScoreBadge(totalScore);

                    return (
                      <div className="rounded-xl bg-[#0D1527] dark:bg-slate-950 p-4 text-center text-white border border-slate-800 mt-5 shadow-inner">
                        <span className="block text-[8px] font-extrabold uppercase tracking-widest text-slate-400 font-mono">
                          {language === 'ar' ? 'إجمالي نقاط التقييم' : 'TOTAL EVALUATION SCORE'}
                        </span>
                        <span className="block text-3xl font-black text-emerald-400 font-mono tracking-tight mt-1">
                          {totalScore} <span className="text-xs text-slate-400 font-mono">/ 100</span>
                        </span>
                        <div className={`inline-block text-[10px] font-extrabold px-3 py-1 mt-2.5 rounded-full ${scoreBadge.className}`}>
                          {language === 'ar' ? scoreBadge.textAr : scoreBadge.textEn}
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {/* 3. AUDITOR COMMENTS SECTION */}
                <div className="space-y-2">
                  <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500">
                    {language === 'ar' ? 'تعليقات المدقق وتوصيات التدقيق' : 'AUDITOR COMMENTS & RECOMMENDATIONS'}
                  </label>
                  <textarea
                    value={evaluationComment}
                    onChange={(e) => setEvaluationComment(e.target.value)}
                    rows={3}
                    placeholder={language === 'ar' ? 'اكتب التوصيات الفنية والتعليقات بالتفصيل هنا...' : 'Type technical audit summary and recommendations here...'}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-gasco-green/30 dark:text-white"
                  />
                </div>

                {/* 4. SAVE CHANGES PRIMARY BUTTON */}
                <button
                  onClick={handleUnifiedReviewSubmit}
                  className="w-full rounded-xl bg-[#009639] px-4 py-3 text-xs font-bold text-white hover:bg-[#008030] transition duration-200 shadow-md flex items-center justify-center gap-1.5"
                >
                  <Check className="h-4 w-4" />
                  <span>{language === 'ar' ? 'حفظ التقييم وتحديث سير العمل' : 'Save Review & Update Workflow'}</span>
                </button>

                {/* Drawer Action/Control Footer based on Role Permissions */}
                {!isEditingDraft && (
                <div className="border-t border-slate-150 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 px-6 py-4">
                  <div className="space-y-3">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                      {language === 'ar' ? 'ضوابط التحكم التشغيلية للبوابات' : 'Operational Gate Controls'} ({language === 'ar' ? (activeRole === 'Employee' ? 'صلاحية موظف' : activeRole === 'Coordinator' ? 'صلاحية منسق' : activeRole === 'Evaluator' ? 'صلاحية مدقق' : 'صلاحية لجنة') : `${activeRole} Access`})
                    </span>

                    {/* Employee Actions */}
                    {activeRole === 'Employee' && selectedIdea.submittedBy === currentUser.name && (
                      <div className="flex gap-2">
                        {selectedIdea.status === 'Draft' && (
                          <>
                            <button
                              id="btn-edit-draft"
                              onClick={() => setIsEditingDraft(true)}
                              className="flex-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                              {language === 'ar' ? 'تعديل المواصفات' : 'Edit Specifications'}
                            </button>
                            <button
                              id="btn-delete-draft"
                              onClick={() => {
                                deleteIdea(selectedIdea.id);
                                setSelectedIdeaId(null);
                              }}
                              className="rounded-xl border border-rose-200 dark:border-rose-900/30 bg-rose-50 dark:bg-rose-950/20 px-3 py-2 text-xs font-bold text-rose-700 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/30"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                            <button
                              id="btn-submit-draft"
                              onClick={() =>
                                updateIdeaStatus(
                                  selectedIdea.id,
                                  'Submitted',
                                  'Author moved idea out of Draft notebook into active review pipeline.'
                                )
                              }
                              className="flex-1 rounded-xl bg-[#009639] px-4 py-2 text-xs font-bold text-white hover:bg-[#008030]"
                            >
                              {language === 'ar' ? 'إطلاق إلى بوابات العمل' : 'Launch to Pipeline'}
                            </button>
                          </>
                        )}

                        {selectedIdea.status === 'Needs Info' && (
                          <div className="w-full space-y-2">
                            <input
                              id="input-needs-info-reply"
                              type="text"
                              value={needsInfoText}
                              onChange={(e) => setNeedsInfoText(e.target.value)}
                              placeholder={language === 'ar' ? 'اكتب تفاصيل التوضيحات هنا...' : 'Submit clarification details here...'}
                              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-xs focus:outline-none dark:text-white"
                            />
                            <button
                              id="btn-submit-needs-info-reply"
                              disabled={!needsInfoText.trim()}
                              onClick={() => {
                                updateIdeaStatus(
                                  selectedIdea.id,
                                  'Submitted',
                                  `Author Clarified details: ${needsInfoText}`
                                );
                                setNeedsInfoText('');
                              }}
                              className="w-full rounded-xl bg-[#009639] px-4 py-2 text-xs font-bold text-white hover:bg-[#008030] disabled:opacity-50"
                            >
                              {language === 'ar' ? 'إعادة التقديم مع التفاصيل والحلول' : 'Resubmit with Clarifications'}
                            </button>
                          </div>
                        )}

                        {!['Draft', 'Needs Info'].includes(selectedIdea.status) && (
                          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-900 rounded-lg p-2.5 w-full text-center">
                            {language === 'ar' ? 'هذه الفكرة مغلقة حالياً في بوابات العمل النشطة ولا يمكن تعديلها حالياً.' : 'This idea is locked inside the active pipeline. Standard Employees cannot modify it at this stage.'}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Coordinator Actions */}
                    {activeRole === 'Coordinator' && (
                      <div className="space-y-3.5">
                        {selectedIdea.status === 'Submitted' ? (
                          <div className="space-y-2">
                            <input
                              id="input-coordinator-comments"
                              type="text"
                              value={actionComment}
                              onChange={(e) => setActionComment(e.target.value)}
                              placeholder={language === 'ar' ? 'إضافة تعليق مراجعة أولي...' : 'Add review feedback comment...'}
                              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-xs focus:outline-none dark:text-white"
                            />
                            <div className="flex gap-2">
                              <button
                                id="btn-request-info-coordinator"
                                disabled={!actionComment.trim()}
                                onClick={() => {
                                  updateIdeaStatus(
                                    selectedIdea.id,
                                    'Needs Info',
                                    'Feedback: ' + actionComment,
                                    undefined,
                                    { needsInfoDetails: actionComment }
                                  );
                                  setActionComment('');
                                }}
                                className="flex-1 rounded-xl border border-amber-200 dark:border-amber-900/40 bg-amber-50 dark:bg-amber-950/20 px-3 py-2 text-xs font-bold text-amber-700 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-900/20 disabled:opacity-50"
                              >
                                {language === 'ar' ? 'طلب توضيحات' : 'Request Info'}
                              </button>
                              <button
                                id="btn-close-coordinator"
                                disabled={!actionComment.trim()}
                                onClick={() => {
                                  updateIdeaStatus(
                                    selectedIdea.id,
                                    'Closed',
                                    'Rejected by PMO: ' + actionComment
                                  );
                                  setActionComment('');
                                }}
                                className="flex-1 rounded-xl border border-rose-200 dark:border-rose-900/40 bg-rose-50 dark:bg-rose-950/20 px-3 py-2 text-xs font-bold text-rose-700 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/20 disabled:opacity-50"
                              >
                                {language === 'ar' ? 'إغلاق الفكرة' : 'Close Idea'}
                              </button>
                              <button
                                id="btn-assign-review-coordinator"
                                onClick={() => {
                                  updateIdeaStatus(
                                    selectedIdea.id,
                                    'Under Review',
                                    `Assigned to Dr. Elena Rostova for comprehensive technical scoring.`,
                                    undefined,
                                    { assignedEvaluator: 'Dr. Elena Rostova' }
                                  );
                                  setActionComment('');
                                }}
                                className="flex-1 rounded-xl bg-[#009639] px-4 py-2 text-xs font-bold text-white hover:bg-[#008030]"
                              >
                                {language === 'ar' ? 'إسناد المراجعة لـ د. إلينا' : 'Assign to Dr. Elena'}
                              </button>
                            </div>
                          </div>
                        ) : (
                          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-900 rounded-lg p-2.5 text-center">
                            {language === 'ar' ? `لا توجد بوابات معلقة للمنسق حالياً. الحالة الحالية: **${translateStatus(selectedIdea.status)}**` : `No active Coordinator decisions pending. Current state is: **${selectedIdea.status}**.`}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Evaluator Actions */}
                    {activeRole === 'Evaluator' && (
                      <div className="space-y-3.5">
                        {selectedIdea.status === 'Under Review' && selectedIdea.assignedEvaluator === 'Dr. Elena Rostova' ? (
                          <div className="space-y-3.5 border border-purple-200 dark:border-purple-900/40 bg-purple-50/10 dark:bg-purple-950/10 p-3.5 rounded-xl">
                            <span className="block text-xs font-bold text-purple-700 dark:text-purple-400 uppercase">
                              {language === 'ar' ? 'تقديم المراجعة والدرجة الفنية' : 'Submit Scorecard Audit'}
                            </span>
                            
                            <div className="grid grid-cols-3 gap-2.5">
                              {/* Range 1 */}
                              <div>
                                <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">
                                  {language === 'ar' ? 'المحاذاة الاستراتيجية (١-١٠)' : 'Alignment (1-10)'}
                                </label>
                                <input
                                  id="score-alignment-input"
                                  type="number"
                                  min="1"
                                  max="10"
                                  value={scoreAlignment}
                                  onChange={(e) => {
                                    const val = Math.max(1, Math.min(10, parseInt(e.target.value) || 1));
                                    setScoreAlignment(val);
                                    setScoreInnovation(Math.round(val * 2.5));
                                  }}
                                  className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs focus:outline-none dark:text-white"
                                />
                              </div>

                              {/* Range 2 */}
                              <div>
                                <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">
                                  {language === 'ar' ? 'الجدوى الفنية (١-١٠)' : 'Feasibility (1-10)'}
                                </label>
                                <input
                                  id="score-feasibility-input"
                                  type="number"
                                  min="1"
                                  max="10"
                                  value={scoreFeasibility}
                                  onChange={(e) => {
                                    const val = Math.max(1, Math.min(10, parseInt(e.target.value) || 1));
                                    setScoreFeasibility(val);
                                    setScoreFeasibilityNew(Math.round(val * 2.5));
                                  }}
                                  className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs focus:outline-none dark:text-white"
                                />
                              </div>

                              {/* Range 3 */}
                              <div>
                                <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">
                                  {language === 'ar' ? 'العائد والقيمة (١-١٠)' : 'Value (1-10)'}
                                </label>
                                <input
                                  id="score-value-input"
                                  type="number"
                                  min="1"
                                  max="10"
                                  value={scoreValue}
                                  onChange={(e) => {
                                    const val = Math.max(1, Math.min(10, parseInt(e.target.value) || 1));
                                    setScoreValue(val);
                                    setScoreImpactNew(Math.round(val * 2.5));
                                  }}
                                  className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs focus:outline-none dark:text-white"
                                />
                              </div>
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">
                                {language === 'ar' ? 'تعليق المدقق الفني الخبير' : 'Expert Auditor Comments'}
                              </label>
                              <textarea
                                id="eval-comments-textarea"
                                rows={2}
                                value={evaluationComment}
                                onChange={(e) => setEvaluationComment(e.target.value)}
                                placeholder={language === 'ar' ? 'وضح الأسباب والحلول المقترحة لاعتماد هذا التقييم...' : 'State core reasons for this metric assessment...'}
                                className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs focus:outline-none dark:text-white"
                              />
                            </div>

                            <div className="flex gap-2">
                              <button
                                id="btn-request-info-evaluator"
                                disabled={!evaluationComment.trim()}
                                onClick={() => {
                                  updateIdeaStatus(
                                    selectedIdea.id,
                                    'Needs Info',
                                    'Evaluator Feedback: ' + evaluationComment,
                                    undefined,
                                    { needsInfoDetails: evaluationComment }
                                  );
                                  setEvaluationComment('');
                                }}
                                className="flex-1 rounded-xl border border-amber-250 dark:border-amber-900/40 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-bold text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/30 disabled:opacity-50"
                              >
                                {language === 'ar' ? 'طلب توضيحات' : 'Request Info'}
                              </button>
                              <button
                                id="btn-submit-scores-evaluator"
                                onClick={handleUnifiedReviewSubmit}
                                className="flex-1 rounded-xl bg-purple-600 px-4 py-2 text-xs font-bold text-white hover:bg-purple-700"
                              >
                                {language === 'ar' ? 'تقديم الدرجة والتوصية للتجربة' : 'Submit Scores & Recommend Trial'}
                              </button>
                            </div>
                          </div>
                        ) : (
                          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-900 rounded-lg p-2.5 text-center">
                            {language === 'ar' ? 'أنت لست المعني بتدقيق هذا المقترح، أو أن الفكرة ليست في مرحلة مراجعة الجدوى الفنية حالياً.' : 'You are not assigned to audit this idea, or it is not in the **Under Review** stage.'}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Committee Actions */}
                    {activeRole === 'Committee' && (
                      <div className="space-y-3">
                        {selectedIdea.status === 'Approved for Trial' && (
                          <div className="space-y-2">
                            <input
                              id="committee-comment-input-trial"
                              type="text"
                              value={actionComment}
                              onChange={(e) => setActionComment(e.target.value)}
                              placeholder={language === 'ar' ? 'أدخل تفاصيل التمويل، الميزانية، أو النطاق التشغيلي...' : 'Add pilot details, budgets or notes...'}
                              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-xs focus:outline-none dark:text-white"
                            />
                            <button
                              id="btn-launch-pilot-committee"
                              onClick={() => {
                                updateIdeaStatus(
                                  selectedIdea.id,
                                  'In Progress',
                                  actionComment ? 'Allocated pilot scope: ' + actionComment : 'On-site trial authorized.'
                                );
                                setActionComment('');
                              }}
                              className="w-full rounded-xl bg-[#009639] px-4 py-2 text-xs font-bold text-white hover:bg-[#008030]"
                            >
                              {language === 'ar' ? 'اعتماد الميزانية وإطلاق التجربة الحية' : 'Authorize Funding & Launch Trial'}
                            </button>
                          </div>
                        )}

                        {selectedIdea.status === 'In Progress' && (
                          <div className="space-y-2">
                            <input
                              id="committee-comment-input-complete"
                              type="text"
                              value={actionComment}
                              onChange={(e) => setActionComment(e.target.value)}
                              placeholder={language === 'ar' ? 'أضف خلاصة لنتائج التقييم الميداني للتجربة...' : 'Add operational summary...'}
                              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-xs focus:outline-none dark:text-white"
                            />
                            <div className="flex gap-2">
                              <button
                                id="btn-close-pilot-committee"
                                onClick={() => {
                                  updateIdeaStatus(
                                    selectedIdea.id,
                                    'Closed',
                                    actionComment ? 'Pilot finalized/closed: ' + actionComment : 'Pilot finalized and closed.'
                                  );
                                  setActionComment('');
                                }}
                                className="flex-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                              >
                                {language === 'ar' ? 'إنهاء التجربة وتوثيقها' : 'Close Trial Loop'}
                              </button>
                              <button
                                id="btn-complete-committee"
                                onClick={() => {
                                  updateIdeaStatus(
                                    selectedIdea.id,
                                    'Completed',
                                    actionComment ? 'Commissioned: ' + actionComment : 'Commissioned and scaled.'
                                  );
                                  setActionComment('');
                                }}
                                className="flex-1 rounded-xl bg-[#009639] px-4 py-2 text-xs font-bold text-white hover:bg-[#008030]"
                              >
                                {language === 'ar' ? 'الاعتماد النهائي والتعميم المؤسسي' : 'Commission & Scale Up'}
                              </button>
                            </div>
                          </div>
                        )}

                        {!['Approved for Trial', 'In Progress'].includes(selectedIdea.status) && (
                          <div className="space-y-2">
                            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-900 rounded-lg p-2.5 text-center">
                              {language === 'ar' ? 'لا توجد قرارات تجريبية أو تمويلية معلقة لهذه الفكرة حالياً.' : 'No immediate trial/deployment actions pending.'}
                            </p>
                            <button
                              id="btn-archive-committee"
                              onClick={() => {
                                updateIdeaStatus(selectedIdea.id, 'Closed', 'Archived by VP Committee Action.');
                              }}
                              className="w-full rounded-xl border border-rose-200 dark:border-rose-900/40 bg-rose-50 dark:bg-rose-950/20 px-3 py-1.5 text-xs font-bold text-rose-700 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/30"
                            >
                              {language === 'ar' ? 'الأرشفة الاستثنائية فوراً' : 'Force Archive to Closed'}
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}

              </div> {/* Close RIGHT COLUMN */}
            </div> {/* Close Outer Body */}
          </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
