import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Idea, IdeaStatus } from '../types';
import { 
  CheckCircle2, 
  Clock, 
  HelpCircle, 
  AlertCircle, 
  Play, 
  TrendingUp, 
  ChevronRight, 
  FileText,
  Search,
  Eye
} from 'lucide-react';

interface IdeaJourneyTrackerProps {
  ideas?: Idea[];
  currentStatus?: IdeaStatus;
  language: 'en' | 'ar';
  onIdeaClick?: (idea: Idea) => void;
  onStatusChange?: (status: IdeaStatus) => void;
}

export const IdeaJourneyTracker: React.FC<IdeaJourneyTrackerProps> = ({
  ideas = [],
  currentStatus,
  language,
  onIdeaClick,
  onStatusChange
}) => {
  const isAr = language === 'ar';
  const [selectedStageIndex, setSelectedStageIndex] = useState<number | null>(null);

  // 1. Definition of the 6 stages matching the slide exactly
  const stages = [
    {
      index: 1,
      titleAr: 'تقديم الفكرة',
      titleEn: 'Idea Submission',
      descAr: 'الموظف يملأ النموذج ويرفق المستندات',
      descEn: 'Employee fills the form and attaches documents',
      statuses: ['Draft', 'Submitted'] as IdeaStatus[],
      primaryStatus: 'Submitted' as IdeaStatus,
      bgGradient: 'from-blue-50 to-sky-50 dark:from-slate-900/40 dark:to-slate-900/60',
      borderColor: 'border-sky-200 dark:border-sky-900/50',
      activeColor: 'bg-sky-500 text-white shadow-sky-200',
      accentColor: '#0ea5e9'
    },
    {
      index: 2,
      titleAr: 'فرز أولي',
      titleEn: 'Initial Screening',
      descAr: 'التحقق من اكتمال البيانات وعدم التكرار',
      descEn: 'Verify completeness of data and non-duplication',
      statuses: ['Under Review'] as IdeaStatus[],
      primaryStatus: 'Under Review' as IdeaStatus,
      bgGradient: 'from-indigo-50 to-blue-50 dark:from-indigo-950/20 dark:to-slate-900/40',
      borderColor: 'border-indigo-200 dark:border-indigo-900/50',
      activeColor: 'bg-[#002D62] text-white shadow-[#002D62]/30',
      accentColor: '#002D62'
    },
    {
      index: 3,
      titleAr: 'تقييم متخصص',
      titleEn: 'Specialized Evaluation',
      descAr: 'منح درجات للجدوى والأثر والتكلفة والمخاطر',
      descEn: 'Assign scores for feasibility, impact, cost, and risks',
      statuses: ['Needs Info'] as IdeaStatus[], // Also when assigned to evaluator but not approved
      primaryStatus: 'Needs Info' as IdeaStatus,
      bgGradient: 'from-amber-50 to-orange-50 dark:from-amber-950/20 dark:to-slate-900/40',
      borderColor: 'border-amber-200 dark:border-amber-900/50',
      activeColor: 'bg-amber-500 text-white shadow-amber-200',
      accentColor: '#f59e0b'
    },
    {
      index: 4,
      titleAr: 'قرار اللجنة',
      titleEn: 'Committee Decision',
      descAr: 'اعتماد / تطوير / رفض مع أسباب واضحة',
      descEn: 'Approval / Development / Rejection with clear reasons',
      statuses: ['Approved for Trial'] as IdeaStatus[],
      primaryStatus: 'Approved for Trial' as IdeaStatus,
      bgGradient: 'from-teal-50 to-emerald-50 dark:from-teal-950/20 dark:to-slate-900/40',
      borderColor: 'border-teal-200 dark:border-teal-900/50',
      activeColor: 'bg-teal-500 text-white shadow-teal-200',
      accentColor: '#14b8a6'
    },
    {
      index: 5,
      titleAr: 'تجربة أولية',
      titleEn: 'Pilot & Trial',
      descAr: 'تنفيذ محدود وقياس نتائج مبدئية',
      descEn: 'Limited implementation and measurement of initial outcomes',
      statuses: ['In Progress'] as IdeaStatus[],
      primaryStatus: 'In Progress' as IdeaStatus,
      bgGradient: 'from-emerald-50 to-green-50 dark:from-emerald-950/20 dark:to-slate-900/40',
      borderColor: 'border-emerald-200 dark:border-emerald-900/50',
      activeColor: 'bg-[#009639] text-white shadow-[#009639]/30',
      accentColor: '#009639'
    },
    {
      index: 6,
      titleAr: 'تعميم ومتابعة',
      titleEn: 'Rollout & Follow-up',
      descAr: 'خطة تنفيذ ومؤشرات أداء وتقرير ختامي',
      descEn: 'Implementation plan, KPIs, and final report',
      statuses: ['Completed', 'Closed'] as IdeaStatus[],
      primaryStatus: 'Completed' as IdeaStatus,
      bgGradient: 'from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-slate-900/40',
      borderColor: 'border-green-200 dark:border-green-900/50',
      activeColor: 'bg-emerald-600 text-white shadow-emerald-200',
      accentColor: '#059669'
    }
  ];

  // Helper: map current status to active stage index (1-6)
  const getActiveStageIndex = (status: IdeaStatus): number => {
    if (['Draft', 'Submitted'].includes(status)) return 1;
    if (status === 'Under Review') return 2;
    if (status === 'Needs Info') return 3;
    if (status === 'Approved for Trial') return 4;
    if (status === 'In Progress') return 5;
    if (['Completed', 'Closed'].includes(status)) return 6;
    return 1;
  };

  const currentActiveStageIndex = currentStatus ? getActiveStageIndex(currentStatus) : null;

  // Count ideas in each stage for Dashboard Overview
  const getStageIdeas = (stageStatuses: IdeaStatus[]) => {
    return ideas.filter(idea => stageStatuses.includes(idea.status));
  };

  return (
    <div className="w-full bg-white dark:bg-slate-950 rounded-3xl border border-slate-200/60 dark:border-slate-800 p-6 shadow-[0_4px_24px_rgba(0,0,0,0.02)]">
      {/* Title block */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-100 dark:border-slate-850 pb-5 mb-6">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#009639] flex items-center gap-1.5 mb-1">
            <TrendingUp className="h-3.5 w-3.5" />
            {isAr ? 'مسار هندسة الأفكار والابتكار' : 'IDEA PIPELINE & ENGINEERING GATEWAY'}
          </span>
          <h2 className="text-lg font-black text-slate-850 dark:text-white tracking-tight">
            {isAr ? 'رحلة الفكرة من التقديم إلى التنفيذ' : "The Idea's Journey from Submission to Implementation"}
          </h2>
          <p className="text-xs text-slate-450 dark:text-slate-500 mt-1">
            {isAr 
              ? 'تتبع حركي متكامل يضمن جودة تدفق الأفكار والتزامها بالضوابط والتدقيق الفني' 
              : 'Interactive tracker ensuring rigorous quality gates, technical audit compliance, and deployment.'}
          </p>
        </div>
        
        {currentStatus && (
          <div className="mt-3 md:mt-0 flex items-center gap-2 bg-slate-50 dark:bg-slate-900 rounded-2xl px-4 py-2 border border-slate-100 dark:border-slate-800/80">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              {isAr ? 'المرحلة الحالية للفكرة:' : 'Current Idea Stage:'}
            </span>
            <span className="text-xs font-black text-[#009639] flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#009639] animate-pulse" />
              {isAr ? stages[currentActiveStageIndex! - 1].titleAr : stages[currentActiveStageIndex! - 1].titleEn}
            </span>
          </div>
        )}
      </div>

      {/* The Journey Steps Track */}
      <div className="relative">
        {/* Background connector line */}
        <div className="hidden lg:block absolute top-[44px] left-[6%] right-[6%] h-[2px] bg-slate-100 dark:bg-slate-800 z-0" />
        
        {/* Active colored connector line (for single idea detail view) */}
        {currentActiveStageIndex !== null && (
          <div 
            className="hidden lg:block absolute top-[44px] left-[6%] h-[2px] bg-gradient-to-r from-sky-400 to-[#009639] transition-all duration-1000 z-0"
            style={{ 
              width: `${((currentActiveStageIndex - 1) / 5) * 88}%`,
              right: isAr ? 'auto' : undefined,
              left: isAr ? undefined : '6%',
              rightStyle: isAr ? '6%' : undefined 
            }}
          />
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6 relative z-10">
          {stages.map((stage, idx) => {
            const isStageActive = currentActiveStageIndex !== null && stage.index === currentActiveStageIndex;
            const isStageCompleted = currentActiveStageIndex !== null && stage.index < currentActiveStageIndex;
            const stageIdeas = getStageIdeas(stage.statuses);
            const ideasCount = stageIdeas.length;

            return (
              <motion.div
                key={stage.index}
                whileHover={{ y: -4 }}
                onClick={() => {
                  if (!currentStatus && ideasCount > 0) {
                    setSelectedStageIndex(selectedStageIndex === idx ? null : idx);
                  } else if (currentStatus && onStatusChange) {
                    onStatusChange(stage.primaryStatus);
                  }
                }}
                className={`flex flex-col items-center text-center p-4 rounded-2xl border transition-all duration-300 ${
                  currentStatus 
                    ? isStageActive
                      ? 'bg-slate-50/50 dark:bg-slate-900/30 border-[#009639] shadow-[0_4px_20px_rgba(0,150,57,0.05)] ring-2 ring-[#009639]/10 cursor-pointer'
                      : 'bg-white dark:bg-slate-950 border-slate-150 dark:border-slate-900 opacity-80 hover:opacity-100 hover:border-[#009639] hover:shadow-[0_4px_12px_rgba(0,0,0,0.04)] cursor-pointer'
                    : 'bg-white dark:bg-slate-900/20 border-slate-200/60 dark:border-slate-800/80 hover:border-slate-350 dark:hover:border-slate-700 cursor-pointer'
                }`}
              >
                {/* Stage Circle Number */}
                <div className="relative mb-3.5">
                  <div className={`h-14 w-14 rounded-full flex items-center justify-center font-sans text-lg font-black transition-all duration-500 border-4 ${
                    currentStatus
                      ? isStageActive
                        ? 'bg-[#009639] text-white border-green-100 dark:border-green-950 animate-pulse'
                        : isStageCompleted
                          ? 'bg-emerald-100 text-[#009639] border-emerald-50 dark:bg-emerald-950/60 dark:border-emerald-900'
                          : 'bg-slate-100 text-slate-400 border-slate-50 dark:bg-slate-900 dark:text-slate-600 dark:border-slate-850'
                      : 'bg-slate-50 text-slate-700 border-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-800 group-hover:bg-[#009639] group-hover:text-white'
                  }`}>
                    {currentStatus && isStageCompleted ? (
                      <CheckCircle2 className="h-6 w-6" />
                    ) : (
                      stage.index
                    )}
                  </div>

                  {/* Stage active heartbeat dot */}
                  {isStageActive && (
                    <span className="absolute top-0 right-0 h-3 w-3 rounded-full bg-red-500 ring-2 ring-white dark:ring-slate-950 animate-bounce" />
                  )}
                </div>

                {/* Stage Title */}
                <h3 className={`text-xs font-extrabold tracking-tight transition-colors ${
                  isStageActive ? 'text-[#009639] dark:text-emerald-450' : 'text-slate-850 dark:text-slate-200'
                }`}>
                  {isAr ? stage.titleAr : stage.titleEn}
                </h3>

                {/* Stage Description */}
                <p className="text-[10px] leading-relaxed text-slate-450 dark:text-slate-500 mt-2 min-h-[32px]">
                  {isAr ? stage.descAr : stage.descEn}
                </p>

                {/* Transition CTA or current status indicator */}
                {currentStatus && onStatusChange && (
                  <div className="mt-3.5 w-full pt-2 border-t border-slate-100/60 dark:border-slate-900/60">
                    {isStageActive ? (
                      <span className="inline-flex items-center gap-1 text-[9px] font-black tracking-wide text-[#009639] dark:text-emerald-450">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#009639] animate-ping" />
                        <span>{isAr ? 'المرحلة الحالية' : 'Current Stage'}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[9px] font-bold tracking-wide text-slate-400 hover:text-[#009639] dark:text-slate-500 dark:hover:text-emerald-450 transition-colors">
                        <span>{isAr ? 'اضغط للانتقال' : 'Click to Move'}</span>
                      </span>
                    )}
                  </div>
                )}

                {/* Stage Idea Counter badge (Global mode only) */}
                {!currentStatus && (
                  <div className="mt-3.5 w-full">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[10px] font-extrabold tracking-wide ${
                      ideasCount > 0 
                        ? 'bg-[#009639]/10 text-[#009639] dark:bg-[#009639]/20' 
                        : 'bg-slate-50 text-slate-400 dark:bg-slate-900 dark:text-slate-600'
                    }`}>
                      <FileText className="h-3 w-3" />
                      <span>{ideasCount} {isAr ? 'أفكار' : 'Ideas'}</span>
                    </span>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Idea statuses mapping visual legend (Arabized explicitly from slide) */}
      <div className="mt-8 pt-5 border-t border-slate-100 dark:border-slate-850">
        <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-slate-450 dark:text-slate-500 mb-3 text-center md:text-left rtl:text-right">
          {isAr ? 'حالات الفكرة داخل المنصة ومطابقتها للمراحل المعتمدة' : 'Platform Idea Status Mapping & Guidelines'}
        </h4>
        
        <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5">
          {/* Draft */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 dark:bg-slate-900 dark:border-slate-800 text-[10px] font-bold text-slate-700 dark:text-slate-300 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-slate-400" />
            <span>{isAr ? 'مسودة' : 'Draft'}</span>
          </div>

          {/* Submitted */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-sky-200 bg-sky-50/50 dark:bg-slate-900 dark:border-sky-950/40 text-[10px] font-bold text-sky-800 dark:text-sky-400 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-sky-500" />
            <span>{isAr ? 'مقدمة' : 'Submitted'}</span>
          </div>

          {/* Under Review */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-indigo-250/60 bg-indigo-50/50 dark:bg-slate-900 dark:border-indigo-950/40 text-[10px] font-bold text-indigo-800 dark:text-indigo-400 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-indigo-500" />
            <span>{isAr ? 'تحت المراجعة' : 'Under Review'}</span>
          </div>

          {/* Needs Info */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-amber-200 bg-amber-50/50 dark:bg-slate-900 dark:border-amber-950/40 text-[10px] font-bold text-amber-800 dark:text-amber-400 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            <span>{isAr ? 'بحاجة لاستكمال' : 'Needs Info'}</span>
          </div>

          {/* Approved for Trial */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-teal-200 bg-teal-50/50 dark:bg-slate-900 dark:border-teal-950/40 text-[10px] font-bold text-teal-800 dark:text-teal-400 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-teal-500" />
            <span>{isAr ? 'معتمدة للتجربة' : 'Approved for Trial'}</span>
          </div>

          {/* In Progress */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-emerald-250/70 bg-emerald-50/50 dark:bg-slate-900 dark:border-emerald-950/40 text-[10px] font-bold text-emerald-800 dark:text-emerald-400 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-[#009639]" />
            <span>{isAr ? 'قيد التنفيذ' : 'In Progress'}</span>
          </div>

          {/* Completed */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-green-200 bg-green-50/50 dark:bg-slate-900 dark:border-green-950/40 text-[10px] font-bold text-[#009639] dark:text-emerald-450 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-green-600" />
            <span>{isAr ? 'منجزة' : 'Completed'}</span>
          </div>

          {/* Closed */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-red-200 bg-red-50/50 dark:bg-slate-900 dark:border-red-950/40 text-[10px] font-bold text-red-700 dark:text-red-400 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-red-500" />
            <span>{isAr ? 'مغلقة' : 'Closed'}</span>
          </div>
        </div>
      </div>

      {/* Interactive Quick-view drawer/modal when clicking a stage containing ideas */}
      <AnimatePresence>
        {selectedStageIndex !== null && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="mt-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/30 p-5 shadow-inner"
          >
            <div className="flex items-center justify-between border-b border-slate-200/50 dark:border-slate-800 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <Search className="h-4 w-4 text-[#009639]" />
                <h4 className="text-xs font-black text-slate-850 dark:text-white uppercase tracking-wider">
                  {isAr ? 'الأفكار المسجلة حالياً في هذه البوابة' : 'Ideas Registered in this Stage Gateway'}
                </h4>
                <span className="rounded-full bg-[#009639]/15 text-[#009639] text-[10px] font-extrabold px-2.5 py-0.5">
                  {getStageIdeas(stages[selectedStageIndex].statuses).length} {isAr ? 'مشاريع' : 'Projects'}
                </span>
              </div>
              <button 
                onClick={() => setSelectedStageIndex(null)}
                className="text-xs font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
              >
                {isAr ? 'إغلاق' : 'Close'}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {getStageIdeas(stages[selectedStageIndex].statuses).map((idea) => (
                <div 
                  key={idea.id}
                  className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-xl p-3.5 flex flex-col justify-between shadow-sm hover:shadow transition"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[9px] font-mono font-bold text-slate-400 bg-slate-55 dark:bg-slate-800 rounded px-1.5 py-0.5">{idea.id}</span>
                      <span className={`text-[8px] font-extrabold px-2 py-0.5 rounded-full ${
                        idea.status === 'Draft' ? 'bg-slate-100 text-slate-600' :
                        idea.status === 'Submitted' ? 'bg-sky-100 text-sky-800' :
                        idea.status === 'Under Review' ? 'bg-indigo-100 text-indigo-800' :
                        idea.status === 'Needs Info' ? 'bg-amber-100 text-amber-800' :
                        idea.status === 'Approved for Trial' ? 'bg-teal-100 text-teal-800' :
                        idea.status === 'In Progress' ? 'bg-emerald-100 text-emerald-800' :
                        idea.status === 'Completed' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {isAr ? (
                          idea.status === 'Draft' ? 'مسودة' :
                          idea.status === 'Submitted' ? 'مقدمة' :
                          idea.status === 'Under Review' ? 'تحت المراجعة' :
                          idea.status === 'Needs Info' ? 'بحاجة لاستكمال' :
                          idea.status === 'Approved for Trial' ? 'معتمدة للتجربة' :
                          idea.status === 'In Progress' ? 'قيد التنفيذ' :
                          idea.status === 'Completed' ? 'منجزة' : 'مغلقة'
                        ) : idea.status}
                      </span>
                    </div>
                    <h5 className="text-xs font-extrabold text-slate-800 dark:text-white line-clamp-1">{idea.title}</h5>
                    <p className="text-[10px] text-slate-450 dark:text-slate-500 line-clamp-2 mt-1 leading-normal">{idea.description}</p>
                  </div>

                  <div className="mt-4 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <span className="text-[9px] font-semibold text-slate-400">{idea.submittedByDept}</span>
                    {onIdeaClick && (
                      <button
                        onClick={() => onIdeaClick(idea)}
                        className="inline-flex items-center gap-1 text-[9px] font-extrabold text-gasco-blue dark:text-sky-400 hover:opacity-85"
                      >
                        <Eye className="h-3 w-3" />
                        <span>{isAr ? 'عرض التفاصيل' : 'View Details'}</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
