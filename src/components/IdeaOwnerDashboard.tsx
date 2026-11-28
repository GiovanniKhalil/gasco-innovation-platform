/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { usePlatform } from '../context/PlatformContext';
import { SubmitIdea } from './SubmitIdea';
import { Idea, IdeaStatus } from '../types';
import { IdeasDataTable } from './IdeasDataTable';
import { 
  Sparkles, 
  ListTodo, 
  Send, 
  FileText, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  User, 
  MessageSquare, 
  ArrowLeft,
  ChevronRight,
  TrendingUp,
  HelpCircle,
  Building
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const IdeaOwnerDashboard: React.FC = () => {
  const { 
    currentUser, 
    ideas, 
    language, 
    t, 
    updateIdeaStatus 
  } = usePlatform();

  const [activeSubTab, setActiveSubTab] = useState<'submit' | 'track'>('track');
  const [selectedIdeaId, setSelectedIdeaId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [isSubmittingReply, setIsSubmittingReply] = useState(false);

  const isAr = language === 'ar';

  // Filter ideas submitted by Mohamed
  const myIdeas = useMemo(() => {
    return ideas.filter(
      (idea) => idea.submittedBy === currentUser.name || idea.submittedByRole === 'IdeaOwner'
    );
  }, [ideas, currentUser.name]);

  // Set the first idea as selected by default if none is selected and we have ideas
  const selectedIdea = useMemo(() => {
    if (selectedIdeaId) {
      return myIdeas.find((i) => i.id === selectedIdeaId) || myIdeas[0];
    }
    return myIdeas[0] || null;
  }, [myIdeas, selectedIdeaId]);

  // Definition of the 6 stages matching the pipeline
  const stages = [
    {
      index: 1,
      titleAr: 'تقديم الفكرة',
      titleEn: 'Idea Submission',
      statuses: ['Draft', 'Submitted'] as IdeaStatus[],
      descAr: 'تم تعبئة النموذج وإطلاق الفكرة في نظام التدقيق',
      descEn: 'Form submitted and launched into the system',
    },
    {
      index: 2,
      titleAr: 'فرز أولي',
      titleEn: 'Initial Screening',
      statuses: ['Under Review'] as IdeaStatus[],
      descAr: 'يتحقق المنسق من اكتمال البيانات وصلاحيتها المبدئية',
      descEn: 'Coordinator is screening for completeness',
    },
    {
      index: 3,
      titleAr: 'تقييم متخصص',
      titleEn: 'Specialized Evaluation',
      statuses: ['Needs Info'] as IdeaStatus[],
      descAr: 'تقييم الجدوى الفنية وطلب التوضيحات الهندسية',
      descEn: 'Evaluating technical feasibility & requesting info',
    },
    {
      index: 4,
      titleAr: 'قرار اللجنة',
      titleEn: 'Committee Decision',
      statuses: ['Approved for Trial'] as IdeaStatus[],
      descAr: 'مراجعة بطاقة الأداء واعتماد تجربة المحطة',
      descEn: 'Strategic review and approval for pilot trial',
    },
    {
      index: 5,
      titleAr: 'تجربة أولية',
      titleEn: 'Pilot & Trial',
      statuses: ['In Progress'] as IdeaStatus[],
      descAr: 'بدء التطبيق الميداني الفعلي وقياس النتائج',
      descEn: 'Active site implementation and live testing',
    },
    {
      index: 6,
      titleAr: 'تعميم ومتابعة',
      titleEn: 'Rollout & Scale',
      statuses: ['Completed', 'Closed'] as IdeaStatus[],
      descAr: 'اكتمال التجربة بنجاح وتعميم الأثر الاستراتيجي',
      descEn: 'Successful trial completed and scaled enterprise-wide',
    }
  ];

  const getActiveStageIndex = (status: IdeaStatus): number => {
    if (['Draft', 'Submitted'].includes(status)) return 1;
    if (status === 'Under Review') return 2;
    if (status === 'Needs Info') return 3;
    if (status === 'Approved for Trial') return 4;
    if (status === 'In Progress') return 5;
    if (['Completed', 'Closed'].includes(status)) return 6;
    return 1;
  };

  // Remaining progress / Countdown descriptions ("وقدامها قد إيه")
  const getRemainingTimeDetails = (status: IdeaStatus) => {
    switch (status) {
      case 'Draft':
        return {
          textAr: 'الفكرة لا زالت مسودة ولم يتم إطلاقها بعد.',
          textEn: 'Idea is currently a draft and has not been launched yet.',
          remainingAr: 'بانتظار الإطلاق الفوري',
          remainingEn: 'Pending submission',
          color: 'text-slate-500 bg-slate-100 dark:bg-slate-800'
        };
      case 'Submitted':
        return {
          textAr: 'تحت الفرز الأولي والتدقيق السريع بواسطة منسق الابتكار (زايد الهاشمي).',
          textEn: 'Undergoing initial screening and validation by Coordinator (Zayed Al-Hashimi).',
          remainingAr: 'المتوقع: ٢ - ٣ أيام للخطوة القادمة',
          remainingEn: 'Expected: 2-3 days for next step',
          color: 'text-sky-600 bg-sky-50 dark:bg-sky-950/40 border border-sky-100 dark:border-sky-900/40'
        };
      case 'Under Review':
        return {
          textAr: 'يخضع المقترح لتقييم متخصص ودراسة الجدوى الفنية والهندسية بواسطة المقيّم المعتمد (د. إيلينا روستوفا).',
          textEn: 'Under detailed engineering feasibility evaluation by assigned Auditor (Dr. Elena Rostova).',
          remainingAr: 'المتوقع: ٤ - ٧ أيام للمصفوفة الفنية',
          remainingEn: 'Expected: 4-7 days for technical scorecard',
          color: 'text-[#002D62] bg-blue-50 dark:bg-slate-800 dark:text-blue-300'
        };
      case 'Needs Info':
        return {
          textAr: 'طلب مراجع التدقيق معلومات إضافية لتوضيح الجدوى الفنية. يرجى مراجعة التعليقات والرد مباشرة أدناه لاستئناف المراجعة.',
          textEn: 'The technical auditor requested clarification. Please review comments below and respond to resume.',
          remainingAr: 'بانتظار ردك وتوضيحك الفني الآن',
          remainingEn: 'Awaiting your reply to resume review',
          color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/30'
        };
      case 'Approved for Trial':
        return {
          textAr: 'تم اعتماد الفكرة من اللجنة التنفيذية لبدء التجربة الموقعية. يجري الآن تحضير بيئة المحطة التشغيلية.',
          textEn: 'Approved by the Executive Committee for physical trial. Plant setup and safety permits are in preparation.',
          remainingAr: 'المتوقع: ١ - ٢ أسبوع لبدء التنفيذ الميداني',
          remainingEn: 'Expected: 1-2 weeks to initiate site pilot',
          color: 'text-teal-600 bg-teal-50 dark:bg-teal-950/20'
        };
      case 'In Progress':
        return {
          textAr: 'التجربة الميدانية الموقعية نشطة الآن بالمحطة لمراقبة انبعاثات الكربون واستقرار النظام وتحليل الأداء.',
          textEn: 'Live physical site testing is active to monitor carbon offset, thermal efficiency, and safety loops.',
          remainingAr: 'المتوقع: ٣ - ٤ أسابيع لقياس مؤشرات الأداء',
          remainingEn: 'Expected: 3-4 weeks for complete KPI capture',
          color: 'text-[#009639] bg-green-50 dark:bg-green-950/20 border border-green-100 dark:border-green-900/30'
        };
      case 'Completed':
        return {
          textAr: 'اكتملت التجربة بنجاح وتم تعميم الابتكار والممارسات التشغيلية الجديدة رسمياً عبر مواقع جاسكو!',
          textEn: 'Successfully scaled and deployed across all GASCO operational assets!',
          remainingAr: 'المشروع مكتمل ومُعَمم بنجاح',
          remainingEn: 'Project fully completed and deployed',
          color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20'
        };
      case 'Closed':
        return {
          textAr: 'تم إغلاق الفكرة وحفظها في الأرشيف مع تدوين أسباب التوجيه البديل في سجل التدقيق.',
          textEn: 'Idea closed and stored in archives with specific audit logs.',
          remainingAr: 'الطلب مغلق ومؤرشف حالياً',
          remainingEn: 'Idea is archived',
          color: 'text-rose-600 bg-rose-50 dark:bg-rose-950/20'
        };
    }
  };

  const getStatusBadgeStyle = (status: IdeaStatus) => {
    switch (status) {
      case 'Draft': return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';
      case 'Submitted': return 'bg-sky-100 text-sky-800 dark:bg-sky-900/30 dark:text-sky-300';
      case 'Under Review': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300';
      case 'Needs Info': return 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300 animate-pulse';
      case 'Approved for Trial': return 'bg-teal-100 text-teal-850 dark:bg-teal-900/30 dark:text-teal-300';
      case 'In Progress': return 'bg-green-100 text-[#009639] dark:bg-green-900/30 dark:text-green-300';
      case 'Completed': return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300';
      case 'Closed': return 'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-300';
    }
  };

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !selectedIdea) return;

    setIsSubmittingReply(true);

    setTimeout(() => {
      // If status was 'Needs Info', replying shifts it back to 'Under Review' to simulate real life
      const nextStatus: IdeaStatus = selectedIdea.status === 'Needs Info' ? 'Under Review' : selectedIdea.status;
      
      updateIdeaStatus(
        selectedIdea.id,
        nextStatus,
        isAr 
          ? `رد صاحب الفكرة: ${replyText}` 
          : `Idea Owner response: ${replyText}`
      );

      setReplyText('');
      setIsSubmittingReply(false);
    }, 600);
  };

  return (
    <div id="idea-owner-panel" className="flex flex-col gap-6">
      {/* 1. Top-level segmented Tabs (Submit vs Track) */}
      <div className="flex justify-center">
        <div className="flex rounded-2xl bg-white dark:bg-slate-950 p-1.5 border border-slate-200/60 dark:border-slate-850 shadow-sm gap-1">
          <button
            id="tab-btn-submit"
            onClick={() => setActiveSubTab('submit')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeSubTab === 'submit'
                ? 'bg-gasco-green text-white shadow-md'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-900'
            }`}
          >
            <Send className="h-4 w-4" />
            <span>{isAr ? 'تقديم فكرة جديدة' : 'Submit New Idea'}</span>
          </button>
          <button
            id="tab-btn-track"
            onClick={() => setActiveSubTab('track')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeSubTab === 'track'
                ? 'bg-[#002D62] text-white shadow-md'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-900'
            }`}
          >
            <ListTodo className="h-4 w-4" />
            <span>{isAr ? 'متابعة أفكاري الحالية' : 'Track My Ideas'}</span>
            {myIdeas.length > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-black text-white px-1 leading-none">
                {myIdeas.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* 3. Render content based on tab selection */}
      <div className="mt-2">
        <AnimatePresence mode="wait">
          {activeSubTab === 'submit' ? (
            <motion.div
              key="submit-form"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
            >
              <SubmitIdea />
            </motion.div>
          ) : (
            <motion.div
              key="track-ideas-panel"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
            >
              {myIdeas.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-3xl bg-white dark:bg-slate-950 p-12 text-center border border-slate-200/60 dark:border-slate-850">
                  <FileText className="h-16 w-16 text-slate-300 dark:text-slate-700 stroke-[1.5] mb-4" />
                  <h3 className="text-base font-bold text-slate-800 dark:text-white">
                    {isAr ? 'لا توجد أفكار مقدمة بعد' : 'No submitted ideas yet'}
                  </h3>
                  <p className="text-xs text-slate-400 max-w-sm mt-1 mb-5 leading-relaxed">
                    {isAr 
                      ? 'لم تقم بتسجيل أي فكرة ابتكارية حتى الآن. انقر على تبويب "تقديم فكرة جديدة" لمشاركة مقترحك المبتكر مع الإدارة.' 
                      : 'You have not registered any ideas yet. Click the "Submit New Idea" tab to share your proposal.'}
                  </p>
                  <button
                    onClick={() => setActiveSubTab('submit')}
                    className="flex items-center gap-2 rounded-xl bg-gasco-green text-white text-xs font-bold px-4 py-2 hover:bg-opacity-95 shadow"
                  >
                    <Send className="h-4 w-4" />
                    <span>{isAr ? 'تقديم فكرة جديدة الآن' : 'Submit New Idea Now'}</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Master Data Table for My Ideas */}
                  <div className="rounded-3xl bg-white dark:bg-slate-950 border border-slate-200/60 dark:border-slate-850 p-6 md:p-8 shadow-sm">
                    <IdeasDataTable
                      ideas={myIdeas}
                      onSelectIdea={(idea) => setSelectedIdeaId(idea.id)}
                      title={isAr ? 'جدول أفكاري والمقترحات المقدمة' : 'My Ideas Data Table'}
                      subtitle={isAr ? 'عرض شامل لكافة المقترحات المقدمة من طرفك مع إمكانية البحث والتصفية بالتاريخ والأولوية والقسم' : 'Comprehensive list of your proposals with full multi-criteria filtering'}
                      actionButtonText={isAr ? 'متابعة المسار' : 'Track Status'}
                    />
                  </div>

                  {/* Detailed Tracker Panel for Selected Idea */}
                  {selectedIdea && (
                    <div className="rounded-3xl bg-white dark:bg-slate-950 border border-slate-200/60 dark:border-slate-850 p-6 md:p-8 shadow-[0_4px_24px_rgba(0,0,0,0.015)] flex flex-col gap-6">
                      <div className="border-b border-slate-200 dark:border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <span className="text-[10px] font-black uppercase text-teal-600 dark:text-teal-400 tracking-wider">
                            {isAr ? `تتبع خط السير والمراحل للفكرة المرتقبة (#${selectedIdea.id})` : `Pipeline Tracker for #${selectedIdea.id}`}
                          </span>
                          <h3 className="text-base font-black text-slate-850 dark:text-white">
                            {selectedIdea.title}
                          </h3>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-500">
                            {isAr ? 'المرحلة النشطة الحالية:' : 'Active Stage:'}
                          </span>
                          <span className={`text-xs font-black px-3 py-1 rounded-full ${getStatusBadgeStyle(selectedIdea.status)}`}>
                            {isAr ? t(selectedIdea.status) : selectedIdea.status}
                          </span>
                        </div>
                      </div>
                        
                        {/* Title & Info */}
                        <div className="border-b border-slate-100 dark:border-slate-850 pb-5">
                          <div className="flex flex-wrap items-center gap-2 mb-2">
                            <span className="text-[9px] font-black uppercase tracking-widest text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-md">
                              {isAr ? 'معرف الفكرة:' : 'ID:'} {selectedIdea.id}
                            </span>
                            <span className="text-[9px] font-bold text-slate-400">
                              {selectedIdea.category}
                            </span>
                          </div>
                          
                          <h3 className="text-lg font-black text-slate-850 dark:text-white leading-snug">
                            {selectedIdea.title}
                          </h3>

                          <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-slate-400">
                            <div className="flex items-center gap-1">
                              <User className="h-3.5 w-3.5" />
                              <span>{isAr ? 'المقدّم:' : 'Submitted by:'} {selectedIdea.submittedBy}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="h-3.5 w-3.5" />
                              <span>{isAr ? 'بتاريخ:' : 'Date:'} {new Date(selectedIdea.createdAt).toLocaleDateString()}</span>
                            </div>
                          </div>
                        </div>

                        {/* STAGE TRACKER (وصلت فين؟) */}
                        <div>
                          <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">
                            {isAr ? 'مسار وحركة الفكرة (وصلت فين؟)' : 'IDEA JOURNEY STAGES (WHERE IS IT?)'}
                          </h4>
                          
                          {/* Stepper Visualization */}
                          <div className="grid grid-cols-6 gap-2 relative">
                            {/* Connector Line */}
                            <div className="absolute top-[15px] left-[5%] right-[5%] h-0.5 bg-slate-100 dark:bg-slate-800 -z-0" />
                            
                            {stages.map((stage) => {
                              const currentActiveIndex = getActiveStageIndex(selectedIdea.status);
                              const isPast = stage.index < currentActiveIndex;
                              const isCurrent = stage.index === currentActiveIndex;
                              const isFuture = stage.index > currentActiveIndex;

                              let bgStyle = 'bg-slate-100 text-slate-400 border-slate-200 dark:bg-slate-900 dark:border-slate-800';
                              let textStyle = 'text-slate-400 dark:text-slate-500';

                              if (isPast) {
                                bgStyle = 'bg-emerald-500 text-white border-emerald-500 shadow-sm shadow-emerald-500/20';
                                textStyle = 'text-slate-600 dark:text-slate-300 font-semibold';
                              } else if (isCurrent) {
                                bgStyle = selectedIdea.status === 'Needs Info'
                                  ? 'bg-amber-500 text-white border-amber-500 shadow-sm animate-pulse'
                                  : 'bg-[#002D62] text-white border-[#002D62] shadow-sm dark:bg-emerald-500 dark:border-emerald-500';
                                textStyle = 'text-slate-900 dark:text-white font-black';
                              }

                              return (
                                <div key={stage.index} className="flex flex-col items-center text-center relative z-10">
                                  <div className={`h-8.5 w-8.5 rounded-full border-2 flex items-center justify-center text-xs font-black transition-all duration-300 ${bgStyle}`}>
                                    {isPast ? <CheckCircle2 className="h-4.5 w-4.5" /> : stage.index}
                                  </div>
                                  <span className={`text-[9px] mt-2 block leading-tight max-w-[70px] ${textStyle}`}>
                                    {isAr ? stage.titleAr : stage.titleEn}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* TIME REMAINING & ACTION CARD (وقدامها قد إيه؟) */}
                        <div className={`rounded-2xl p-5 ${getRemainingTimeDetails(selectedIdea.status).color}`}>
                          <div className="flex items-center gap-2 mb-2.5">
                            <Clock className="h-4 w-4 animate-pulse shrink-0" />
                            <h4 className="text-xs font-bold uppercase tracking-wider">
                              {isAr ? 'تفاصيل التقدم والوقت المقدر (وقدامها قد إيه؟)' : 'PROGRESSION DETAILS & ESTIMATE'}
                            </h4>
                          </div>
                          
                          <div className="flex flex-col gap-2">
                            <p className="text-xs font-black">
                              {isAr 
                                ? getRemainingTimeDetails(selectedIdea.status).remainingAr 
                                : getRemainingTimeDetails(selectedIdea.status).remainingEn}
                            </p>
                            <p className="text-xs leading-relaxed opacity-90 font-medium">
                              {isAr 
                                ? getRemainingTimeDetails(selectedIdea.status).textAr 
                                : getRemainingTimeDetails(selectedIdea.status).textEn}
                            </p>
                          </div>
                        </div>

                        {/* Basic Fields Description */}
                        <div className="bg-slate-50 dark:bg-slate-900/40 rounded-2xl p-4 border border-slate-100 dark:border-slate-850/60">
                          <h4 className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase mb-2">
                            {isAr ? 'ملخص الحل المقترح:' : 'Proposed Solution Summary:'}
                          </h4>
                          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                            {selectedIdea.proposedSolution}
                          </p>
                        </div>

                        {/* AUDITOR MESSAGES & DISCUSSIONS (الرسائل التعليقية) */}
                        <div className="border-t border-slate-100 dark:border-slate-850/80 pt-5">
                          <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                            <MessageSquare className="h-4 w-4" />
                            {isAr ? 'المراسلات والتعليقات الموثقة (الرسائل التعليقية)' : 'AUDIT DIALOGUE & COMMENTS'}
                          </h4>

                          {/* Message feed */}
                          <div className="flex flex-col gap-3 max-h-[220px] overflow-y-auto mb-4 bg-slate-50 dark:bg-slate-900/30 p-3 rounded-2xl border border-slate-100 dark:border-slate-850/50">
                            {/* Standard Evaluator/Coordinator Comments */}
                            {selectedIdea.evaluatorComments && (
                              <div className="rounded-xl p-3 text-right text-xs bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100/50 dark:border-emerald-900/20">
                                <div className="flex items-center justify-between mb-1">
                                  <span className="font-extrabold text-[#009639]">
                                    {selectedIdea.evaluatorName || (isAr ? 'مقيّم تقني معتمد' : 'Certified Technical Auditor')}
                                  </span>
                                  <span className="text-[10px] text-slate-400 font-medium">
                                    {isAr ? 'ملاحظة التقييم الرسمية' : 'Official evaluation note'}
                                  </span>
                                </div>
                                <p className="leading-relaxed font-medium text-slate-700 dark:text-slate-300">
                                  {selectedIdea.evaluatorComments}
                                </p>
                              </div>
                            )}

                            {/* Status History Dialogue Logs */}
                            {selectedIdea.statusHistory && selectedIdea.statusHistory.length > 0 ? (
                              selectedIdea.statusHistory
                                .filter(h => h.comment && h.comment.trim() !== '')
                                .map((historyItem, idx) => {
                                  const isReply = historyItem.comment?.startsWith('رد صاحب الفكرة:') || historyItem.comment?.startsWith('Idea Owner response:');
                                  return (
                                    <div 
                                      key={idx} 
                                      className={`rounded-xl p-3 text-right text-xs border ${
                                        isReply 
                                          ? 'bg-blue-50/70 border-blue-100/40 dark:bg-slate-900/50 dark:border-slate-800' 
                                          : 'bg-slate-100/60 border-slate-200/50 dark:bg-slate-950 dark:border-slate-850'
                                      }`}
                                    >
                                      <div className="flex items-center justify-between mb-1">
                                        <span className={`font-extrabold ${isReply ? 'text-[#002D62] dark:text-blue-300' : 'text-slate-600 dark:text-slate-300'}`}>
                                          {historyItem.changedBy}
                                        </span>
                                        <span className="text-[9px] text-slate-400 font-medium">
                                          {new Date(historyItem.changedAt).toLocaleDateString()} {new Date(historyItem.changedAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                        </span>
                                      </div>
                                      <p className="leading-relaxed font-medium text-slate-700 dark:text-slate-300">
                                        {historyItem.comment}
                                      </p>
                                    </div>
                                  );
                                })
                            ) : (
                              <p className="text-[10px] text-slate-400 text-center py-4 font-medium">
                                {isAr ? 'لا توجد ملاحظات تعليقية مسجلة لهذا الطلب بعد.' : 'No audit comment logs recorded yet.'}
                              </p>
                            )}
                          </div>

                          {/* Reply Box input (Only visible/active if in review or needs info) */}
                          {['Needs Info', 'Under Review', 'Submitted'].includes(selectedIdea.status) ? (
                            <form onSubmit={handleSendReply} className="flex gap-2 items-center">
                              <input
                                type="text"
                                value={replyText}
                                onChange={(e) => setReplyText(e.target.value)}
                                placeholder={isAr ? 'اكتب ردك أو توضيحك الفني لمراجع التدقيق هنا...' : 'Write your response or clarification for the auditor...'}
                                className="flex-1 rounded-xl border border-slate-200/80 bg-slate-50 dark:bg-slate-900 px-4 py-2 text-xs font-semibold focus:border-[#002D62] focus:bg-white dark:border-slate-850 dark:focus:border-emerald-500 focus:outline-none"
                              />
                              <button
                                type="submit"
                                disabled={isSubmittingReply || !replyText.trim()}
                                className="rounded-xl bg-gasco-green text-white text-xs font-bold px-4 py-2 hover:bg-opacity-95 shadow transition disabled:opacity-50 disabled:cursor-not-allowed shrink-0 cursor-pointer"
                              >
                                {isSubmittingReply ? (isAr ? 'جاري الإرسال...' : 'Sending...') : (isAr ? 'إرسال الرد' : 'Send Reply')}
                              </button>
                            </form>
                          ) : (
                            <p className="text-[10px] text-slate-400 bg-slate-50 dark:bg-slate-900/20 rounded-xl p-3 text-center font-medium border border-slate-100 dark:border-slate-850/50">
                              {isAr 
                                ? 'المقترح حالياً مغلق للردود في هذه المرحلة.' 
                                : 'Dialogue is disabled for this phase.'}
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
