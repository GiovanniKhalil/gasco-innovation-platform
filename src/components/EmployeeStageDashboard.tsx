/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { usePlatform } from '../context/PlatformContext';
import { Idea, IdeaStatus, User, ScoreCard } from '../types';
import { IdeasDataTable } from './IdeasDataTable';
import { 
  Sparkles, 
  Layers, 
  Lightbulb, 
  Eye, 
  Check, 
  X, 
  Clock, 
  User as UserIcon, 
  Building, 
  Award, 
  AlertCircle,
  FileText,
  Send,
  HelpCircle,
  Printer,
  Edit3,
  AlertTriangle,
  Calculator,
  ShieldAlert,
  CheckCircle2,
  FileSpreadsheet
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface StageAlert {
  id: string;
  type: 'critical' | 'medium' | 'info';
  title: string;
  desc: string;
  createdAt: string;
}

export const EmployeeStageDashboard: React.FC = () => {
  const { 
    currentUser, 
    ideas, 
    stageAssignments, 
    language, 
    updateIdeaStatus,
    t 
  } = usePlatform();

  const isAr = language === 'ar';

  // 1. Identify which stage (1-6) this logged-in user is assigned to
  const assignedStageNum = useMemo(() => {
    // Evaluator role always defaults to Stage 1: Initial Triage & Screening
    if (currentUser.role === 'Evaluator') return 1;

    // If the user has explicit assignedStage in profile
    if (currentUser.assignedStage) return currentUser.assignedStage;

    const entry = Object.entries(stageAssignments).find(([stage, uId]) => uId === currentUser.id);
    if (entry) {
      return Number(entry[0]);
    }
    
    // Fallback based on ID or role
    if (currentUser.id === 'usr-8') return 1;
    if (currentUser.id === 'usr-9') return 2;
    if (currentUser.id === 'usr-10') return 3;
    if (currentUser.id === 'usr-11') return 4;
    if (currentUser.id === 'usr-12') return 5;
    if (currentUser.id === 'usr-13') return 6;
    
    return 1; // Default to Stage 1
  }, [stageAssignments, currentUser]);

  // Define Stage Info details
  const stagesList = useMemo(() => [
    {
      id: 1,
      titleAr: 'تقديم الفكرة والكشف المبدئي (المقيّم)',
      titleEn: 'Idea Submission & Initial Triage (Evaluator)',
      descAr: 'تتلقى هذه المرحلة الأفكار المقدمة حديثاً من أصحاب الأفكار، وتتولى إجراء الكشف المبدئي بالقبول أو الرفض وتحديد درجة أولوية الفكرة للمراحل القادمة.',
      descEn: 'Receives newly submitted proposals, performs initial screening for approval/rejection, and sets priority level for future stages.',
      statuses: ['Submitted', 'Draft'] as IdeaStatus[],
      nextStatus: 'Under Review' as IdeaStatus,
      nextStageNameAr: 'الجدوى الفنية والتدقيق الهندسي (المرحلة 2)',
      nextStageNameEn: 'Technological Feasibility & Engineering Audit (Stage 2)'
    },
    {
      id: 2,
      titleAr: 'الجدوى الفنية والتدقيق الهندسي',
      titleEn: 'Technological Feasibility & Engineering Audit',
      descAr: 'مراجعة تفصيلية للمواصفات الهندسية ومعايير الامتثال ومتطلبات الموقع الفني وتصفيته.',
      descEn: 'Detailed review of engineering specifications, compliance, and field requirements.',
      statuses: ['Under Review'] as IdeaStatus[],
      nextStatus: 'Needs Info' as IdeaStatus,
      nextStageNameAr: 'التقييم الفني والمالي واعتماد الميزانية (المرحلة 3)',
      nextStageNameEn: 'Executive Committee Scoring & Budget Authorization (Stage 3)'
    },
    {
      id: 3,
      titleAr: 'التقييم الفني والمالي واعتماد الميزانية',
      titleEn: 'Executive Committee Scoring & Budget Authorization',
      descAr: 'اعتماد مصفوفة التقييم والدرجات الرقمية للشركاء وتحديد الميزانية الكلية للتكلفة والمنافع.',
      descEn: 'Full scorecards validation, Capex/Opex assessment, and budget allocation.',
      statuses: ['Needs Info'] as IdeaStatus[],
      nextStatus: 'Approved for Trial' as IdeaStatus,
      nextStageNameAr: 'التجربة الميدانية والاختبار العملي (المرحلة 4)',
      nextStageNameEn: 'On-Site Trial, Telemetry & Pilot Execution (Stage 4)'
    },
    {
      id: 4,
      titleAr: 'التجربة الميدانية والاختبار العملي',
      titleEn: 'On-Site Trial, Telemetry & Pilot Execution',
      descAr: 'الاختبار الميداني النشط وجمع القياسات التشغيلية وبناء النموذج الأولي وإجراء محاكاة بالمواقع.',
      descEn: 'Active field testing, performance telemetry, and engineering prototyping.',
      statuses: ['Approved for Trial'] as IdeaStatus[],
      nextStatus: 'In Progress' as IdeaStatus,
      nextStageNameAr: 'مراجعة معايير السلامة والتكامل الفني (المرحلة 5)',
      nextStageNameEn: 'Safety Integrity, Compliance & Final Assessment (Stage 5)'
    },
    {
      id: 5,
      titleAr: 'مراجعة معايير السلامة والتكامل الفني',
      titleEn: 'Safety Integrity, Compliance & Final Assessment',
      descAr: 'تدقيق معايير الصحة والسلامة والبيئة وإدارة المخاطر وتوقيع الامتثال لإجراءات جاسكو التشغيلية.',
      descEn: 'HSE compliance auditing, risk-mitigation signoff, and scalability report.',
      statuses: ['In Progress'] as IdeaStatus[],
      nextStatus: 'Completed' as IdeaStatus,
      nextStageNameAr: 'الاعتماد النهائي وإطلاق الحل رسمياً في النظام (المرحلة 6)',
      nextStageNameEn: 'Formal Corporate Deployment & Operations Launch (Stage 6)'
    },
    {
      id: 6,
      titleAr: 'الاعتماد النهائي وإطلاق الحل رسمياً في النظام',
      titleEn: 'Formal Corporate Deployment & Operations Launch',
      descAr: 'دمج النظام النهائي والتوقيع الرسمي وبدء تشغيل الإنتاج الفعلي وتوسيع النطاق في الشركة.',
      descEn: 'Final system integration, official sign-off, and launch to production environment.',
      statuses: ['Completed', 'Closed'] as IdeaStatus[],
      nextStatus: 'Completed' as IdeaStatus,
      nextStageNameAr: 'مكتمل ومطبّق بنجاح في جميع الفروع والمحطات',
      nextStageNameEn: 'Fully deployed and integrated across all corporate platforms'
    }
  ], []);

  const currentStage = useMemo(() => {
    return stagesList.find((s) => s.id === assignedStageNum) || stagesList[0];
  }, [assignedStageNum, stagesList]);

  // Filter ideas: strict stage-based constraint
  const stageIdeas = useMemo(() => {
    return ideas.filter((idea) => currentStage.statuses.includes(idea.status));
  }, [ideas, currentStage]);

  // Selected idea for modal
  const [selectedIdeaId, setSelectedIdeaId] = useState<string | null>(null);
  const [activeModalTab, setActiveModalTab] = useState<'overview' | 'notes' | 'alerts' | 'scorecard' | 'report'>('overview');
  const [selectedPriority, setSelectedPriority] = useState<'High' | 'Medium' | 'Low'>('High');

  const selectedIdea = useMemo(() => {
    return ideas.find((i) => i.id === selectedIdeaId) || null;
  }, [ideas, selectedIdeaId]);

  useEffect(() => {
    if (selectedIdea) {
      setSelectedPriority(selectedIdea.impact || 'High');
    }
  }, [selectedIdea]);

  // Interactive stage fields state
  const [scoreAlignment, setScoreAlignment] = useState(8);
  const [scoreFeasibility, setScoreFeasibility] = useState(8);
  const [scoreValue, setScoreValue] = useState(8);
  const [scoreSafety, setScoreSafety] = useState(9);
  
  const [stageNotes, setStageNotes] = useState('');
  const [auditComment, setAuditComment] = useState('');

  // Alerts list state for selected idea
  const [stageAlerts, setStageAlerts] = useState<StageAlert[]>([
    {
      id: 'alt-1',
      type: 'medium',
      title: 'ملاءمة الشهادات التشغيلية',
      desc: 'يتطلب معايرة المحساسات المتوافقة مع معايير الأمان ضد الانفجار ATEX Zone 1 قبل التجربة الميدانية.',
      createdAt: '2026-07-20'
    }
  ]);

  const [newAlertTitle, setNewAlertTitle] = useState('');
  const [newAlertDesc, setNewAlertDesc] = useState('');
  const [newAlertType, setNewAlertType] = useState<'critical' | 'medium' | 'info'>('medium');

  // Calculate Weighted Points
  const calculatedPoints = useMemo(() => {
    // Total out of 100
    const total = (scoreAlignment * 2.5) + (scoreFeasibility * 2.5) + (scoreValue * 2.5) + (scoreSafety * 2.5);
    return Math.round(total);
  }, [scoreAlignment, scoreFeasibility, scoreValue, scoreSafety]);

  const pointsGrade = useMemo(() => {
    if (calculatedPoints >= 80) return { textAr: 'ممتاز - موصى بالتمرير المباشر', textEn: 'Excellent - Highly Recommended', color: 'text-emerald-600 bg-emerald-50 border-emerald-200' };
    if (calculatedPoints >= 60) return { textAr: 'جيد - يتطلب تحسينات طفيفة', textEn: 'Good - Needs Minor Edits', color: 'text-amber-600 bg-amber-50 border-amber-200' };
    return { textAr: 'غير مستوفٍ للشروط - يتطلب تعديلات جذريّة', textEn: 'Below Threshold - Needs Revision', color: 'text-rose-600 bg-rose-50 border-rose-200' };
  }, [calculatedPoints]);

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

  const handleAddAlert = () => {
    if (!newAlertTitle || !newAlertDesc) {
      alert(isAr ? 'يرجى كتابة عنوان التنبيه والتفاصيل.' : 'Please enter alert title and description.');
      return;
    }
    const newAlt: StageAlert = {
      id: `alt-${Date.now()}`,
      type: newAlertType,
      title: newAlertTitle,
      desc: newAlertDesc,
      createdAt: new Date().toISOString().split('T')[0]
    };
    setStageAlerts((prev) => [newAlt, ...prev]);
    setNewAlertTitle('');
    setNewAlertDesc('');
    alert(isAr ? 'تمت إضافة التنبيه بنجاح' : 'Alert logged successfully');
  };

  const handleMoveToNextStage = (ideaId: string) => {
    const nextStatus = currentStage.nextStatus;
    const commentText = auditComment || stageNotes || (isAr 
      ? `تم الكشف المبدئي وتحديد الأولوية (${selectedPriority === 'High' ? 'عالية' : selectedPriority === 'Medium' ? 'متوسطة' : 'منخفضة'}) والتمرير بنجاح إلى المرحلة التالية بواسطة المقيّم: ${currentUser.name}` 
      : `Initial screening completed. Forwarded to next stage (Priority: ${selectedPriority}) by evaluator: ${currentUser.name}`);

    const scoreCard: ScoreCard = {
      alignment: scoreAlignment,
      feasibility: scoreFeasibility,
      value: scoreValue
    };

    updateIdeaStatus(ideaId, nextStatus, commentText, scoreCard, {
      impact: selectedPriority,
      evaluatorComments: `${stageNotes ? `[ملاحظات التدقيق]: ${stageNotes}\n` : ''}${commentText}`,
      evaluatorName: currentUser.name
    });
    
    setAuditComment('');
    setStageNotes('');
    setSelectedIdeaId(null);
    alert(isAr ? `تم الكشف المبدئي بنجاح وتمرير الفكرة بأولوية (${selectedPriority === 'High' ? 'عالية' : selectedPriority === 'Medium' ? 'متوسطة' : 'منخفضة'}) إلى: ${currentStage.nextStageNameAr}` : 'Initial screening completed and forwarded!');
  };

  const handleRequestClarification = (ideaId: string) => {
    if (!auditComment && !stageNotes) {
      alert(isAr ? 'يرجى كتابة ملاحظات وتوضيحات مطلوبة قبل إرسال طلب الاستكمال.' : 'Please enter required clarification comments first.');
      return;
    }

    const details = auditComment || stageNotes;

    updateIdeaStatus(
      ideaId, 
      'Needs Info', 
      isAr 
        ? `طلب استكمال وتوضيحات في الكشف المبدئي: ${details} (بواسطة المقيّم: ${currentUser.name})` 
        : `Clarification requested in initial screening: ${details} (Requested by evaluator: ${currentUser.name})`,
      undefined,
      {
        impact: selectedPriority,
        evaluatorComments: details,
        evaluatorName: currentUser.name
      }
    );

    setAuditComment('');
    setStageNotes('');
    setSelectedIdeaId(null);
    alert(isAr ? 'تم إرسال طلب التوضيحات إلى صاحب الفكرة بنجاح.' : 'Clarification request logged and sent.');
  };

  const handleRejectIdea = (ideaId: string) => {
    if (!auditComment && !stageNotes) {
      alert(isAr ? 'يرجى إضافة سبب الرفض/الأرشفة أولاً.' : 'Please add a comment explaining rejection reason.');
      return;
    }

    const details = auditComment || stageNotes;

    updateIdeaStatus(
      ideaId, 
      'Closed', 
      isAr 
        ? `قرار الكشف المبدئي: رفض وإغلاق الفكرة. السبب: ${details} (بواسطة المقيّم: ${currentUser.name})` 
        : `Initial screening decision: Rejected. Reason: ${details} (Evaluator: ${currentUser.name})`,
      undefined,
      {
        impact: selectedPriority,
        evaluatorComments: details,
        evaluatorName: currentUser.name
      }
    );

    setAuditComment('');
    setStageNotes('');
    setSelectedIdeaId(null);
    alert(isAr ? 'تم إقرار رفض الفكرة وأرشفتها بنجاح.' : 'Proposal rejected and archived.');
  };

  const handlePrintReport = () => {
    window.print();
  };

  return (
    <div id="employee-stage-panel" className="flex flex-col gap-6">
      
      {/* Evaluator Header Banner */}
      {(currentUser.role === 'Evaluator' || assignedStageNum === 1) && (
        <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-slate-850 to-[#002D62] text-white p-6 md:p-8 border border-slate-800 shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none"></div>
          
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/30 text-xs font-bold">
                <Sparkles className="h-3.5 w-3.5" />
                <span>{isAr ? 'مرحلة الكشف والفرز المبدئي (مهمة المقيّم)' : 'Initial Screening & Evaluation Stage'}</span>
              </div>
              <h2 className="text-xl md:text-2xl font-black tracking-tight text-white">
                {isAr ? 'لوحة فرز أفكار الموظفين والكشف المبدئي' : 'Employee Proposal Screening Workspace'}
              </h2>
              <p className="text-xs md:text-sm text-slate-300 leading-relaxed font-medium">
                {isAr 
                  ? 'هذه هي المرحلة الثانية فور تقديم الفكرة من صاحب الفكرة. يقوم المقيّم هنا بإجراء الكشف المبدئي (إقرار القبول والتمرير للمراحل القادمة أو الرفض والأرشفة) وتحديد درجة أولوية الفكرة (عالية / متوسطة / منخفضة).'
                  : 'This is the immediate second stage after idea submission. The Evaluator reviews proposals, decides on initial screening (Accept/Reject), and sets priority levels for future stages.'}
              </p>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-2 gap-3 shrink-0">
              <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/10 text-center min-w-[130px]">
                <span className="text-[10px] font-bold text-slate-300 block">{isAr ? 'بانتظار الكشف' : 'Pending Review'}</span>
                <span className="text-2xl font-black text-amber-400">{stageIdeas.filter(i => i.status === 'Submitted').length}</span>
              </div>
              <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/10 text-center min-w-[130px]">
                <span className="text-[10px] font-bold text-slate-300 block">{isAr ? 'أولوية عالية' : 'High Priority'}</span>
                <span className="text-2xl font-black text-rose-400">{ideas.filter(i => i.impact === 'High').length}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 1. Pipeline Ideas Data Table */}
      <div className="rounded-3xl bg-white dark:bg-slate-950 border border-slate-200/60 dark:border-slate-850 p-6 md:p-8 shadow-sm">
        <IdeasDataTable
          ideas={stageIdeas}
          onSelectIdea={(idea) => {
            setSelectedIdeaId(idea.id);
            setActiveModalTab('overview');
          }}
          title={isAr ? `جدول الأفكار المسندة للمرحلة ${assignedStageNum}` : `Assigned Ideas Table - Stage ${assignedStageNum}`}
          subtitle={isAr ? 'الأفكار المعروضة هنا معزولة تماماً وتقتصر حكراً على مرحلتك المسندة إليك فقط لا غير' : 'Proposals in this view are strictly isolated to your assigned evaluation step.'}
          actionButtonText={isAr ? 'فحص وتقييم' : 'Audit'}
          stageNumberBadge={assignedStageNum}
          hideStatusFilter={true}
          customEmptyText={isAr ? `لا توجد أفكار قيد الانتظار في المرحلة ${assignedStageNum} حالياً!` : `No pending ideas in stage ${assignedStageNum}!`}
        />
      </div>

      {/* 3. RICH INTERACTIVE WORKSPACE MODAL */}
      <AnimatePresence>
        {selectedIdea && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/70 backdrop-blur-md">
            <motion.div 
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="relative w-full max-w-5xl max-h-[92vh] flex flex-col rounded-3xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden text-right rtl:text-right ltr:text-left"
            >
              {/* Modal Top Header Bar */}
              <div className="bg-slate-900 text-white p-5 flex items-center justify-between border-b border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-2xl bg-teal-500/20 border border-teal-500/30 flex items-center justify-center text-teal-400 font-black">
                    {assignedStageNum}
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase text-teal-400 tracking-wider">
                      {isAr ? `مساحة تدقيق وتقييم المرحلة ${assignedStageNum}` : `Stage ${assignedStageNum} Workspace`}
                    </span>
                    <h3 className="text-sm md:text-base font-black text-white truncate max-w-xl">
                      {selectedIdea.title}
                    </h3>
                  </div>
                </div>

                <button 
                  onClick={() => setSelectedIdeaId(null)}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Navigation Tabs Bar inside Modal */}
              <div className="bg-slate-100 dark:bg-slate-900/60 px-5 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2 overflow-x-auto py-2">
                <button
                  onClick={() => setActiveModalTab('overview')}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer shrink-0 ${
                    activeModalTab === 'overview'
                      ? 'bg-white dark:bg-slate-950 text-teal-600 dark:text-teal-400 shadow-sm border border-slate-200 dark:border-slate-800'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <Eye className="h-4 w-4" />
                  <span>{isAr ? '1. تفاصيل الفكرة' : '1. Overview'}</span>
                </button>

                <button
                  onClick={() => setActiveModalTab('notes')}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer shrink-0 ${
                    activeModalTab === 'notes'
                      ? 'bg-white dark:bg-slate-950 text-teal-600 dark:text-teal-400 shadow-sm border border-slate-200 dark:border-slate-800'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <Edit3 className="h-4 w-4" />
                  <span>{isAr ? '2. الملاحظات الفنية' : '2. Technical Notes'}</span>
                </button>

                <button
                  onClick={() => setActiveModalTab('alerts')}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer shrink-0 ${
                    activeModalTab === 'alerts'
                      ? 'bg-white dark:bg-slate-950 text-teal-600 dark:text-teal-400 shadow-sm border border-slate-200 dark:border-slate-800'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <AlertTriangle className="h-4 w-4 text-amber-500" />
                  <span>{isAr ? '3. التنبيهات والمخاطر' : '3. Stage Alerts'}</span>
                  {stageAlerts.length > 0 && (
                    <span className="bg-amber-500 text-slate-950 text-[9px] font-black px-1.5 py-0.2 rounded-full">
                      {stageAlerts.length}
                    </span>
                  )}
                </button>

                <button
                  onClick={() => setActiveModalTab('scorecard')}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer shrink-0 ${
                    activeModalTab === 'scorecard'
                      ? 'bg-white dark:bg-slate-950 text-teal-600 dark:text-teal-400 shadow-sm border border-slate-200 dark:border-slate-800'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <Calculator className="h-4 w-4 text-emerald-500" />
                  <span>{isAr ? '4. حسابات النقط والتقييم' : '4. Points & Evaluation'}</span>
                </button>

                <button
                  onClick={() => setActiveModalTab('report')}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer shrink-0 ${
                    activeModalTab === 'report'
                      ? 'bg-white dark:bg-slate-950 text-teal-600 dark:text-teal-400 shadow-sm border border-slate-200 dark:border-slate-800'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <Printer className="h-4 w-4 text-blue-500" />
                  <span>{isAr ? '5. التقرير الفني الشامل' : '5. Stage Report'}</span>
                </button>
              </div>

              {/* Modal Body Content */}
              <div className="p-6 overflow-y-auto flex-1 space-y-6">
                
                {/* TAB 1: OVERVIEW */}
                {activeModalTab === 'overview' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs bg-slate-50 dark:bg-slate-900/40 p-4 rounded-2xl border border-slate-200/60 dark:border-slate-800">
                      <div>
                        <span className="text-slate-400 font-medium block">{isAr ? 'صاحب الفكرة:' : 'Author:'}</span>
                        <span className="font-bold text-slate-800 dark:text-white">{selectedIdea.submittedBy}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-medium block">{isAr ? 'القسم التشغيلي:' : 'Dept:'}</span>
                        <span className="font-bold text-slate-800 dark:text-white">{selectedIdea.submittedByDept}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-medium block">{isAr ? 'تاريخ التقديم:' : 'Submitted Date:'}</span>
                        <span className="font-bold text-slate-800 dark:text-white">{new Date(selectedIdea.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>

                    <div className="bg-slate-50 dark:bg-slate-900/30 rounded-2xl p-4 border border-slate-150 dark:border-slate-850">
                      <h4 className="text-xs font-black uppercase text-teal-600 tracking-wider mb-2">
                        {isAr ? 'الوصف التفصيلي للفكرة:' : 'Idea Detailed Description:'}
                      </h4>
                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-semibold">
                        {selectedIdea.description}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-slate-50 dark:bg-slate-900/30 rounded-2xl p-4 border border-slate-150 dark:border-slate-850">
                        <h4 className="text-xs font-black uppercase text-amber-600 tracking-wider mb-2">
                          {isAr ? 'المشكلة التشغيلية المستهدفة:' : 'Target Operational Problem:'}
                        </h4>
                        <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-semibold">
                          {selectedIdea.problemStatement}
                        </p>
                      </div>

                      <div className="bg-slate-50 dark:bg-slate-900/30 rounded-2xl p-4 border border-slate-150 dark:border-slate-850">
                        <h4 className="text-xs font-black uppercase text-emerald-600 tracking-wider mb-2">
                          {isAr ? 'الحل الهندسي المقترح:' : 'Proposed Engineering Solution:'}
                        </h4>
                        <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-semibold">
                          {selectedIdea.proposedSolution}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 2: TECHNICAL NOTES & EDITS */}
                {activeModalTab === 'notes' && (
                  <div className="space-y-4">
                    <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900 text-xs text-blue-800 dark:text-blue-300">
                      <p className="font-bold flex items-center gap-1.5 mb-1">
                        <Edit3 className="h-4 w-4 text-blue-600" />
                        {isAr ? `تدوين الملاحظات الفنية الخاصة بمرحلة: ${currentStage.titleAr}` : `Stage ${assignedStageNum} Technical Directives`}
                      </p>
                      <p className="text-[11px] leading-relaxed">
                        {isAr 
                          ? 'يمكنك هنا تسجيل أي ملاحظات فنية، أو تعديلات هندسية مطلوبة، وسيتم حفظها وإلحاقها بتقرير التقييم النهائي لهذه المرحلة.' 
                          : 'Write technical observations, engineering directives, or requested adjustments for this stage.'}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-xs font-black text-slate-700 dark:text-slate-200">
                        {isAr ? 'الملاحظات والتوجيهات التشغيلية للمرحلة:' : 'Stage Technical Observations:'}
                      </label>
                      <textarea
                        value={stageNotes}
                        onChange={(e) => setStageNotes(e.target.value)}
                        placeholder={isAr ? 'اكتب ملاحظات التدقيق الهندسي، متطلبات الموقع، والتوصيات التشغيلية هنا...' : 'Enter engineering audit findings, site requirements, and field notes...'}
                        rows={5}
                        className="w-full text-xs font-semibold rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 focus:outline-none focus:ring-2 focus:ring-teal-500"
                      />
                    </div>
                  </div>
                )}

                {/* TAB 3: ALERTS & RISKS */}
                {activeModalTab === 'alerts' && (
                  <div className="space-y-5">
                    <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-800 dark:text-amber-300 flex items-start gap-3">
                      <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                      <div>
                        <h5 className="font-black">{isAr ? 'سجل التنبيهات والمخاطر التشغيلية للمرحلة' : 'Stage Alerts & Operational Risk Log'}</h5>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1">
                          {isAr ? 'يمكن للموظف إضافة تنبيهات سلامة أو مخاطر هندسية قبل اعتماد المقترح وتمريره للمرحلة التالية.' : 'Add safety alerts or technical risk warnings for this stage.'}
                        </p>
                      </div>
                    </div>

                    {/* New Alert Form */}
                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
                      <h5 className="text-xs font-black text-slate-800 dark:text-white">{isAr ? 'إضافة تنبيه جديد للمرحلة:' : 'Add New Alert:'}</h5>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <input 
                          type="text"
                          value={newAlertTitle}
                          onChange={(e) => setNewAlertTitle(e.target.value)}
                          placeholder={isAr ? 'عنوان التنبيه (مثال: فحص الضغط)' : 'Alert title...'}
                          className="sm:col-span-2 rounded-xl border border-slate-200 dark:border-slate-800 p-2.5 text-xs font-semibold bg-white dark:bg-slate-950 focus:outline-none focus:ring-1 focus:ring-teal-500"
                        />

                        <select
                          value={newAlertType}
                          onChange={(e) => setNewAlertType(e.target.value as any)}
                          className="rounded-xl border border-slate-200 dark:border-slate-800 p-2.5 text-xs font-semibold bg-white dark:bg-slate-950 focus:outline-none"
                        >
                          <option value="critical">{isAr ? 'تنبيه حرج (High)' : 'Critical'}</option>
                          <option value="medium">{isAr ? 'تنبيه متوسط (Medium)' : 'Medium'}</option>
                          <option value="info">{isAr ? 'تنبيه عادي (Info)' : 'Info'}</option>
                        </select>
                      </div>

                      <textarea
                        value={newAlertDesc}
                        onChange={(e) => setNewAlertDesc(e.target.value)}
                        placeholder={isAr ? 'تفاصيل التنبيه الميداني والإجراء الوقائي المطلوب...' : 'Alert details and required action...'}
                        rows={2}
                        className="w-full rounded-xl border border-slate-200 dark:border-slate-800 p-2.5 text-xs font-semibold bg-white dark:bg-slate-950 focus:outline-none focus:ring-1 focus:ring-teal-500"
                      />

                      <button
                        type="button"
                        onClick={handleAddAlert}
                        className="bg-amber-500 hover:bg-amber-600 text-slate-950 px-4 py-2 rounded-xl text-xs font-black transition cursor-pointer flex items-center gap-1.5"
                      >
                        <AlertCircle className="h-4 w-4" />
                        <span>{isAr ? 'حفظ التنبيه في سجل الفكرة' : 'Save Alert to Record'}</span>
                      </button>
                    </div>

                    {/* Logged Alerts List */}
                    <div className="space-y-2">
                      <h5 className="text-xs font-black text-slate-700 dark:text-slate-300">{isAr ? 'التنبيهات المسجلة حالياً:' : 'Active Logged Alerts:'}</h5>
                      
                      {stageAlerts.map((alt) => (
                        <div 
                          key={alt.id}
                          className="p-3.5 rounded-2xl border flex items-start justify-between gap-3 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-xs"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                                alt.type === 'critical' 
                                  ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400' 
                                  : alt.type === 'medium'
                                  ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400'
                                  : 'bg-sky-100 text-sky-700 dark:bg-sky-950/40 dark:text-sky-400'
                              }`}>
                                {alt.type}
                              </span>
                              <h6 className="font-black text-slate-850 dark:text-white">{alt.title}</h6>
                            </div>
                            <p className="text-slate-500 text-[11px]">{alt.desc}</p>
                          </div>
                          <span className="text-[10px] text-slate-400">{alt.createdAt}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* TAB 4: SCORECARD & POINTS CALCULATION */}
                {activeModalTab === 'scorecard' && (
                  <div className="space-y-6">
                    <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-900 dark:text-emerald-300 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Calculator className="h-6 w-6 text-emerald-500 shrink-0" />
                        <div>
                          <h5 className="font-black">{isAr ? 'حسابات النقط المرجحة وتقييم معايير الفكرة' : 'Weighted Points Calculation Engine'}</h5>
                          <p className="text-[11px] text-slate-600 dark:text-slate-400">
                            {isAr ? 'قم بضبط مؤشرات التقييم لحساب مجموع النقاط والتصنيف التلقائي للقبول.' : 'Adjust evaluation metrics to automatically calculate total points.'}
                          </p>
                        </div>
                      </div>

                      <div className="text-center bg-white dark:bg-slate-900 p-3 rounded-2xl border border-emerald-500/30 shadow-sm shrink-0">
                        <span className="text-[9px] font-black text-slate-400 uppercase block">{isAr ? 'إجمالي النقاط' : 'Total Points'}</span>
                        <span className="text-xl font-black text-emerald-600 dark:text-emerald-400">{calculatedPoints} / 100</span>
                      </div>
                    </div>

                    {/* Sliders Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                        <div className="flex justify-between text-xs font-bold">
                          <span>{isAr ? 'التوافق الاستراتيجي (10):' : 'Strategic Alignment (10):'}</span>
                          <span className="text-teal-600">{scoreAlignment}/10</span>
                        </div>
                        <input 
                          type="range" min="1" max="10" 
                          value={scoreAlignment} 
                          onChange={(e) => setScoreAlignment(Number(e.target.value))}
                          className="w-full accent-teal-600 cursor-pointer" 
                        />
                      </div>

                      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                        <div className="flex justify-between text-xs font-bold">
                          <span>{isAr ? 'الجدوى الفنية والتطبيق (10):' : 'Technical Feasibility (10):'}</span>
                          <span className="text-teal-600">{scoreFeasibility}/10</span>
                        </div>
                        <input 
                          type="range" min="1" max="10" 
                          value={scoreFeasibility} 
                          onChange={(e) => setScoreFeasibility(Number(e.target.value))}
                          className="w-full accent-teal-600 cursor-pointer" 
                        />
                      </div>

                      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                        <div className="flex justify-between text-xs font-bold">
                          <span>{isAr ? 'العائد والوفر المالي (10):' : 'Financial Value & ROI (10):'}</span>
                          <span className="text-teal-600">{scoreValue}/10</span>
                        </div>
                        <input 
                          type="range" min="1" max="10" 
                          value={scoreValue} 
                          onChange={(e) => setScoreValue(Number(e.target.value))}
                          className="w-full accent-teal-600 cursor-pointer" 
                        />
                      </div>

                      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                        <div className="flex justify-between text-xs font-bold">
                          <span>{isAr ? 'معايير السلامة والامتثال (10):' : 'HSE & Safety Compliance (10):'}</span>
                          <span className="text-teal-600">{scoreSafety}/10</span>
                        </div>
                        <input 
                          type="range" min="1" max="10" 
                          value={scoreSafety} 
                          onChange={(e) => setScoreSafety(Number(e.target.value))}
                          className="w-full accent-teal-600 cursor-pointer" 
                        />
                      </div>
                    </div>

                    {/* Calculated Outcome Badge */}
                    <div className={`p-4 rounded-2xl border flex items-center justify-between text-xs font-bold ${pointsGrade.color}`}>
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="h-5 w-5 shrink-0" />
                        <span>{isAr ? `نتيجة التقييم التلقائي: ${pointsGrade.textAr}` : `Assessment Result: ${pointsGrade.textEn}`}</span>
                      </div>
                      <span className="text-sm font-black">{calculatedPoints}%</span>
                    </div>
                  </div>
                )}

                {/* TAB 5: PRINTABLE REPORT CARD */}
                {activeModalTab === 'report' && (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center bg-slate-100 dark:bg-slate-900 p-3 rounded-2xl border border-slate-200 dark:border-slate-800">
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                        {isAr ? 'معاينة التقرير الفني الشامل لهذه المرحلة' : 'Stage Formal Audit Report Preview'}
                      </span>

                      <button
                        type="button"
                        onClick={handlePrintReport}
                        className="bg-gasco-green hover:bg-emerald-600 text-slate-950 font-black px-4 py-2 rounded-xl text-xs transition cursor-pointer flex items-center gap-1.5 shadow"
                      >
                        <Printer className="h-4 w-4" />
                        <span>{isAr ? 'طباعة التقرير / PDF' : 'Print Report / PDF'}</span>
                      </button>
                    </div>

                    {/* Printable Sheet */}
                    <div className="p-8 rounded-3xl bg-white text-slate-900 border border-slate-300 shadow-md space-y-6 text-right rtl:text-right ltr:text-left print:p-0 print:border-none">
                      {/* Gasco Header */}
                      <div className="flex items-center justify-between border-b-2 border-slate-900 pb-4">
                        <div>
                          <h2 className="text-lg font-black tracking-tight text-slate-900">شركة أبوظبي لصناعات الغاز المحدودة (جاسكو)</h2>
                          <p className="text-xs text-slate-600 font-bold">تقرير التدقيق والتقييم الفني - المرحلة {assignedStageNum}</p>
                        </div>
                        <div className="text-left ltr:text-left rtl:text-right">
                          <span className="text-xs font-black bg-slate-900 text-white px-3 py-1 rounded">GASCO STAGE REPORT</span>
                          <p className="text-[10px] text-slate-500 mt-1">{new Date().toLocaleDateString()}</p>
                        </div>
                      </div>

                      {/* Proposal Core Details */}
                      <div className="grid grid-cols-2 gap-4 text-xs">
                        <div>
                          <span className="font-bold text-slate-500 block">عنوان الفكرة:</span>
                          <span className="font-black text-slate-900">{selectedIdea.title}</span>
                        </div>
                        <div>
                          <span className="font-bold text-slate-500 block">المرحلة التشغيلية الحالية:</span>
                          <span className="font-black text-slate-900">{currentStage.titleAr}</span>
                        </div>
                        <div>
                          <span className="font-bold text-slate-500 block">مقدم الفكرة:</span>
                          <span className="font-black text-slate-900">{selectedIdea.submittedBy} ({selectedIdea.submittedByDept})</span>
                        </div>
                        <div>
                          <span className="font-bold text-slate-500 block">مسؤول الفحص والتدقيق:</span>
                          <span className="font-black text-slate-900">{currentUser.name}</span>
                        </div>
                      </div>

                      {/* Points Breakdown Table */}
                      <div className="space-y-2">
                        <h5 className="text-xs font-black text-slate-900">مصفوفة الدرجات والنقاط الفنية:</h5>
                        <table className="w-full text-xs border border-slate-300 text-center">
                          <thead className="bg-slate-100 font-bold border-b border-slate-300">
                            <tr>
                              <th className="p-2 border-r">المعيار</th>
                              <th className="p-2 border-r">الدرجة الممنوحة</th>
                              <th className="p-2">النسبة المئوية</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr className="border-b">
                              <td className="p-2 border-r text-right font-semibold">التوافق الاستراتيجي</td>
                              <td className="p-2 border-r font-bold">{scoreAlignment} / 10</td>
                              <td className="p-2 font-bold">{scoreAlignment * 10}%</td>
                            </tr>
                            <tr className="border-b">
                              <td className="p-2 border-r text-right font-semibold">الجدوى الهندسية والتطبيق</td>
                              <td className="p-2 border-r font-bold">{scoreFeasibility} / 10</td>
                              <td className="p-2 font-bold">{scoreFeasibility * 10}%</td>
                            </tr>
                            <tr className="border-b">
                              <td className="p-2 border-r text-right font-semibold">العائد المالي والوفر</td>
                              <td className="p-2 border-r font-bold">{scoreValue} / 10</td>
                              <td className="p-2 font-bold">{scoreValue * 10}%</td>
                            </tr>
                            <tr className="border-b">
                              <td className="p-2 border-r text-right font-semibold">معايير السلامة والامتثال</td>
                              <td className="p-2 border-r font-bold">{scoreSafety} / 10</td>
                              <td className="p-2 font-bold">{scoreSafety * 10}%</td>
                            </tr>
                            <tr className="bg-slate-50 font-black">
                              <td className="p-2 border-r text-right">إجمالي النقاط المرجحة</td>
                              <td className="p-2 border-r text-teal-700 text-sm">{calculatedPoints} / 100</td>
                              <td className="p-2 text-teal-700">{pointsGrade.textAr}</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>

                      {/* Notes & Alerts */}
                      {stageNotes && (
                        <div className="border border-slate-300 p-3 rounded-xl text-xs space-y-1">
                          <span className="font-black text-slate-900 block">ملاحظات والتوجيهات الفنية:</span>
                          <p className="text-slate-700 font-semibold">{stageNotes}</p>
                        </div>
                      )}

                      {/* Signatures */}
                      <div className="pt-8 border-t border-slate-300 flex justify-between text-xs text-center font-bold">
                        <div>
                          <p className="text-slate-500">توقيع مسؤول التدقيق للمرحلة</p>
                          <p className="mt-6 font-black text-slate-900">{currentUser.name}</p>
                        </div>
                        <div>
                          <p className="text-slate-500">اعتماد رئيس القسم التشغيلي</p>
                          <p className="mt-6 font-black text-slate-900">سليمان (مدير قسم العمليات)</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Bottom Action Comments & Pipeline Decision Buttons */}
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                  
                  {/* Priority Selector Control (الكشف المبدئي وتحديد الأولوية) */}
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                      <label className="text-xs font-black text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                        <Award className="h-4 w-4 text-gasco-green shrink-0" />
                        <span>{isAr ? 'تحديد درجة أولوية الفكرة للمراحل القادمة (مهمة المقيّم):' : 'Set Idea Priority Level for Future Stages:'}</span>
                      </label>
                      <span className="text-[10px] font-bold text-slate-400">
                        {isAr ? 'اختر الأولوية قبل إقرار القبول أو الرفض' : 'Select priority before decision'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedPriority('High')}
                        className={`p-2.5 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                          selectedPriority === 'High'
                            ? 'bg-rose-500 text-white border-rose-600 shadow-sm ring-2 ring-rose-400/30'
                            : 'bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <span className="h-2 w-2 rounded-full bg-rose-200 animate-pulse"></span>
                        <span>{isAr ? 'أولوية عالية / قصوى' : 'High Priority'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setSelectedPriority('Medium')}
                        className={`p-2.5 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                          selectedPriority === 'Medium'
                            ? 'bg-amber-500 text-white border-amber-600 shadow-sm ring-2 ring-amber-400/30'
                            : 'bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <span className="h-2 w-2 rounded-full bg-amber-200"></span>
                        <span>{isAr ? 'أولوية متوسطة' : 'Medium Priority'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setSelectedPriority('Low')}
                        className={`p-2.5 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                          selectedPriority === 'Low'
                            ? 'bg-slate-700 text-white border-slate-800 shadow-sm ring-2 ring-slate-400/30'
                            : 'bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <span className="h-2 w-2 rounded-full bg-slate-300"></span>
                        <span>{isAr ? 'أولوية منخفضة / عادية' : 'Low Priority'}</span>
                      </button>
                    </div>
                  </div>

                  <label className="block text-xs font-black text-slate-700 dark:text-slate-300">
                    {isAr ? 'ملاحظات الكشف المبدئي وأسباب القرار (ملاحة المقيّم):' : 'Initial Screening Rationale & Comments:'}
                  </label>
                  <textarea
                    value={auditComment}
                    onChange={(e) => setAuditComment(e.target.value)}
                    placeholder={isAr ? 'اكتب ملاحظات الفرز المبدئي وأسباب إقرار القبول أو الرفض...' : 'Write initial screening observations and rationale...'}
                    rows={2}
                    className="w-full text-xs font-semibold rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900 p-3 focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleMoveToNextStage(selectedIdea.id)}
                      className="rounded-2xl bg-gasco-green hover:bg-emerald-600 text-slate-950 font-black py-3 text-xs transition flex items-center justify-center gap-1.5 cursor-pointer shadow"
                    >
                      <Check className="h-4 w-4" />
                      <span>{isAr ? `قبول واعتماد الفكرة للمرحلة القادمة` : `Approve & Forward`}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRequestClarification(selectedIdea.id)}
                      className="rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-bold py-3 text-xs transition flex items-center justify-center gap-1.5 cursor-pointer shadow"
                    >
                      <HelpCircle className="h-4 w-4" />
                      <span>{isAr ? 'طلب توضيحات ومعلومات إضافية' : 'Request Info'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRejectIdea(selectedIdea.id)}
                      className="rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-bold py-3 text-xs transition flex items-center justify-center gap-1.5 cursor-pointer shadow"
                    >
                      <X className="h-4 w-4" />
                      <span>{isAr ? 'رفض وأرشفة المقترح' : 'Reject & Close'}</span>
                    </button>
                  </div>

                  {assignedStageNum < 6 && (
                    <p className="text-[10px] text-teal-600 dark:text-teal-400 font-semibold text-center mt-1">
                      {isAr 
                        ? `* عند الضغط على "اعتماد وتمرير"، ستنتقل الفكرة فوراً إلى: ${currentStage.nextStageNameAr}`
                        : `* Forwarding will shift proposal to: ${currentStage.nextStageNameEn}`}
                    </p>
                  )}
                </div>

              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
