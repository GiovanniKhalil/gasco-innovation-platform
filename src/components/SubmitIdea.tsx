/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { usePlatform } from '../context/PlatformContext';
import { FileText, Sparkles, Send, HardDriveDownload } from 'lucide-react';
import { motion } from 'motion/react';

export const SubmitIdea: React.FC = () => {
  const { submitIdea, currentUser, language, t } = usePlatform();

  // Form State
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Sustainability & Environment');
  const [impact, setImpact] = useState<'High' | 'Medium' | 'Low'>('Medium');
  const [costEstimate, setCostEstimate] = useState<'High' | 'Medium' | 'Low'>('Low');
  const [problemStatement, setProblemStatement] = useState('');
  const [proposedSolution, setProposedSolution] = useState('');
  const [description, setDescription] = useState('');
  const [implementationRequirements, setImplementationRequirements] = useState('');
  const [risks, setRisks] = useState('');
  const [attachments, setAttachments] = useState<string[]>([]);
  const [attachmentInput, setAttachmentInput] = useState('');

  // UI States
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isAr = language === 'ar';

  const validate = () => {
    const newErrors: { [key: string]: string } = {};
    if (!title.trim()) {
      newErrors.title = isAr ? 'عنوان الفكرة مطلوب' : 'Title is required';
    } else if (title.length < 10) {
      newErrors.title = isAr ? 'يجب أن يتكون العنوان من ١٠ أحرف على الأقل' : 'Title must be at least 10 characters';
    }

    if (!problemStatement.trim()) {
      newErrors.problemStatement = isAr ? 'وصف المشكلة مطلوب لتشخيص الأثر' : 'Problem statement is required';
    } else if (problemStatement.length < 30) {
      newErrors.problemStatement = isAr ? 'يرجى تقديم وصف تشخيصي دقيق للمشكلة (٣٠ حرفاً على الأقل)' : 'Describe the problem in at least 30 characters';
    }

    if (!proposedSolution.trim()) {
      newErrors.proposedSolution = isAr ? 'الحل المقترح وتصاميم الموقع مطلوبين' : 'Proposed solution is required';
    } else if (proposedSolution.length < 30) {
      newErrors.proposedSolution = isAr ? 'يرجى تقديم مواصفات الحل المقترح بدقة (٣٠ حرفاً على الأقل)' : 'Describe your solution in at least 30 characters';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (asDraft: boolean) => {
    if (!asDraft && !validate()) {
      return;
    }

    setIsSubmitting(true);

    // Simulate short network delay for high-fidelity interactive feel
    setTimeout(() => {
      submitIdea(
        {
          title: title || (isAr ? 'فكرة استراتيجية غير مسمى' : 'Untitled Strategic Idea'),
          category,
          impact,
          costEstimate,
          problemStatement: problemStatement || (isAr ? 'لم يتم تحديد التفاصيل التشخيصية.' : 'Not detailed.'),
          proposedSolution: proposedSolution || (isAr ? 'لم يتم تقديم حل تفصيلي بعد.' : 'Not detailed.'),
          description: description || (isAr ? 'لا يوجد تفاصيل إضافية ملحقة.' : 'No secondary description provided.'),
          implementationRequirements: implementationRequirements || undefined,
          risks: risks || undefined,
          attachments: attachments.length > 0 ? attachments : undefined,
        },
        asDraft
      );

      // Clear Form
      setTitle('');
      setCategory('Sustainability & Environment');
      setImpact('Medium');
      setCostEstimate('Low');
      setProblemStatement('');
      setProposedSolution('');
      setDescription('');
      setImplementationRequirements('');
      setRisks('');
      setAttachments([]);
      setAttachmentInput('');
      setErrors({});
      setIsSubmitting(false);
    }, 800);
  };

  return (
    <div id="submit-tab-content" className="mx-auto max-w-3xl">
      <div className="rounded-2xl border border-slate-200/60 bg-white dark:border-slate-800 dark:bg-slate-900/45 shadow-[0_2px_12px_rgba(0,0,0,0.03)] overflow-hidden transition-all duration-300">
        
        {/* Banner */}
        <div className="bg-gradient-to-r from-gasco-blue to-gasco-dark p-6 text-white border-b border-[#002D62]/20 dark:from-slate-950 dark:to-slate-900">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gasco-green/10 text-gasco-green border border-gasco-green/20">
              <Sparkles className="h-5.5 w-5.5 text-emerald-400 animate-pulse" />
            </div>
            <div>
              <h2 className="font-sans text-base font-bold tracking-tight">
                {isAr ? 'بوابة توريد وتسجيل الأفكار الابتكارية' : 'GASCO Pipeline Gateway'}
              </h2>
              <p className="text-[11px] text-slate-300 dark:text-slate-400 font-medium leading-relaxed mt-0.5">
                {isAr 
                  ? 'قم بحفظ مسودتك الفنية أو توجيه حلك التكنولوجي فوراً إلى دوائر تقييم وتدقيق محطات جاسكو.' 
                  : 'Draft or launch your technological solution immediately into our evaluation loops.'}
              </p>
            </div>
          </div>
        </div>

        {/* Form Body */}
        <div className="p-6 space-y-5">
          
          {/* Title input */}
          <div>
            <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500 font-mono mb-1.5">
              {isAr ? 'عنوان المقترح الابتكاري' : 'Idea Title'} <span className="text-red-500">*</span>
            </label>
            <input
              id="form-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={isAr ? 'مثال: نظام تدقيق وضبط استخلاص غاز الهيليوم بمحطة حبشان' : 'e.g., Automated Helium Extraction Audit Loops'}
              className={`w-full rounded-xl border px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-gasco-green/20 bg-transparent dark:bg-slate-950 dark:text-white ${
                errors.title 
                  ? 'border-rose-400 focus:border-rose-500' 
                  : 'border-slate-200 dark:border-slate-800 focus:border-gasco-green'
              }`}
            />
            {errors.title && <p className="mt-1.5 text-xs font-semibold text-rose-500">{errors.title}</p>}
          </div>

          {/* Prefilled Department & Category Row */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500 font-mono mb-1.5">
                {isAr ? 'الإدارة التابع لها الموظف (تلقائي)' : 'Employee Department (Prefilled)'}
              </label>
              <input
                type="text"
                disabled
                value={currentUser.department}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 dark:text-slate-450 px-4 py-3 text-sm focus:outline-none opacity-80 cursor-not-allowed font-medium"
              />
            </div>
            <div>
              <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500 font-mono mb-1.5">
                {isAr ? 'مجال الفكرة / الركيزة الاستراتيجية' : 'Strategic Category / Field'}
              </label>
              <select
                id="form-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 dark:text-white px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-gasco-green/20 focus:border-gasco-green"
              >
                <option value="Sustainability & Environment" className="dark:bg-slate-900">
                  {isAr ? 'الاستدامة والبيئة' : 'Sustainability & Environment'}
                </option>
                <option value="Digital Transformation" className="dark:bg-slate-900">
                  {isAr ? 'التحول الرقمي والذكاء الاصطناعي' : 'Digital Transformation'}
                </option>
                <option value="Health, Safety & Environment (HSE)" className="dark:bg-slate-900">
                  {isAr ? 'الصحة والسلامة والبيئة' : 'Health, Safety & Environment (HSE)'}
                </option>
                <option value="Operational Excellence" className="dark:bg-slate-900">
                  {isAr ? 'التميز والكفاءة التشغيلية' : 'Operational Excellence'}
                </option>
                <option value="People & Culture" className="dark:bg-slate-900">
                  {isAr ? 'الكوادر البشرية والبيئة المؤسسية' : 'People & Culture'}
                </option>
              </select>
            </div>
          </div>

          {/* Impact and Cost Estimates Row */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500 font-mono mb-1.5">
                {isAr ? 'الأثر التشغيلي المتوقع' : 'Expected Impact'}
              </label>
              <select
                id="form-impact"
                value={impact}
                onChange={(e) => setImpact(e.target.value as 'High' | 'Medium' | 'Low')}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 dark:text-white px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-gasco-green/20 focus:border-gasco-green"
              >
                <option value="High" className="dark:bg-slate-900">
                  {isAr ? 'أثر مرتفع (على مستوى الشركة)' : 'High Impact (Enterprise Tier)'}
                </option>
                <option value="Medium" className="dark:bg-slate-900">
                  {isAr ? 'أثر متوسط (على مستوى موقع العمل)' : 'Medium Impact (Site Tier)'}
                </option>
                <option value="Low" className="dark:bg-slate-900">
                  {isAr ? 'أثر محدود (على مستوى القسم)' : 'Low Impact (Departmental Tier)'}
                </option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500 font-mono mb-1.5">
                {isAr ? 'ميزانية التكلفة المقدرة' : 'Estimated Cost'}
              </label>
              <select
                id="form-cost"
                value={costEstimate}
                onChange={(e) => setCostEstimate(e.target.value as 'High' | 'Medium' | 'Low')}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 dark:text-white px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-gasco-green/20 focus:border-gasco-green"
              >
                <option value="Low" className="dark:bg-slate-900">
                  {isAr ? 'تكلفة محدودة (مصاريف تشغيلية Opex)' : 'Low Cost (Immediate Opex)'}
                </option>
                <option value="Medium" className="dark:bg-slate-900">
                  {isAr ? 'تكلفة متوسطة (ميزانية معتمدة Capex)' : 'Medium Cost (Budget Capex)'}
                </option>
                <option value="High" className="dark:bg-slate-900">
                  {isAr ? 'تكلفة عالية (اعتماد مجلس الإدارة Capital)' : 'High Cost (Board Capital Request)'}
                </option>
              </select>
            </div>
          </div>

          {/* Problem Statement text area */}
          <div>
            <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500 font-mono mb-1.5">
              {isAr ? '١. تشخيص وتحليل الثغرة أو المشكلة؟' : '1. What Problem Are We Solving?'} <span className="text-red-500">*</span>
            </label>
            <textarea
              id="form-problem"
              value={problemStatement}
              onChange={(e) => setProblemStatement(e.target.value)}
              rows={3}
              placeholder={isAr 
                ? 'يرجى تقديم تفصيل للمشكلة الحالية. صف الثغرات التشغيلية، عيوب الصيانة، الانبعاثات الضارة، أو المخاطر الفنية المستهدفة بدقة...' 
                : 'Provide a detailed business case. Describe operational inefficiencies, safety hazards, emission anomalies, or asset wear under review...'}
              className={`w-full rounded-xl border px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-gasco-green/20 bg-transparent dark:bg-slate-950 dark:text-white ${
                errors.problemStatement 
                  ? 'border-rose-400 focus:border-rose-500' 
                  : 'border-slate-200 dark:border-slate-800 focus:border-gasco-green'
              }`}
            />
            {errors.problemStatement && (
              <p className="mt-1.5 text-xs font-semibold text-rose-500">{errors.problemStatement}</p>
            )}
          </div>

          {/* Proposed Solution text area */}
          <div>
            <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500 font-mono mb-1.5">
              {isAr ? '٢. المقترح الابتكاري والهندسي البديل؟' : '2. What is Your Proposed Innovation?'} <span className="text-red-500">*</span>
            </label>
            <textarea
              id="form-solution"
              value={proposedSolution}
              onChange={(e) => setProposedSolution(e.target.value)}
              rows={3}
              placeholder={isAr 
                ? 'صف بالتفصيل التدفق الهندسي والتشغيلي المقترح، المعدات المستخدمة، البرمجيات الذكية المطلوبة، أو الخطوات العملية لاختبارها ميدانياً...' 
                : 'Detail your engineering/operational workflow, hardware installations, software algorithm models, and initial site deployment steps...'}
              className={`w-full rounded-xl border px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-gasco-green/20 bg-transparent dark:bg-slate-950 dark:text-white ${
                errors.proposedSolution 
                  ? 'border-rose-400 focus:border-rose-500' 
                  : 'border-slate-200 dark:border-slate-800 focus:border-gasco-green'
              }`}
            />
            {errors.proposedSolution && (
              <p className="mt-1.5 text-xs font-semibold text-rose-500">{errors.proposedSolution}</p>
            )}
          </div>

          {/* Implementation Requirements text area */}
          <div>
            <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500 font-mono mb-1.5">
              {isAr ? '٣. متطلبات التنفيذ والموارد اللازمة' : '3. Implementation Requirements & Resources'}
            </label>
            <textarea
              id="form-requirements"
              value={implementationRequirements}
              onChange={(e) => setImplementationRequirements(e.target.value)}
              rows={2}
              placeholder={isAr 
                ? 'حدد الأنظمة المطلوبة، البيانات، الموافقات التنظيمية، أو فرق العمل اللازمة لتنفيذ المشروع...' 
                : 'Identify required systems, specific plant data streams, regulatory approvals, or custom team roles needed...'}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-gasco-green/20 focus:border-gasco-green bg-transparent dark:bg-slate-950 dark:text-white"
            />
          </div>

          {/* Risks & Approvals text area */}
          <div>
            <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500 font-mono mb-1.5">
              {isAr ? '٤. المخاطر المحتملة ومستويات الاعتماد' : '4. Risks & Required Approvals'}
            </label>
            <textarea
              id="form-risks"
              value={risks}
              onChange={(e) => setRisks(e.target.value)}
              rows={2}
              placeholder={isAr 
                ? 'اذكر أي قيود تشغيلية محتملة، مخاطر أمنية/بيئية، أو جهات تنظيمية داخلية/خارجية يجب التنسيق معها...' 
                : 'List any operational constraints, safety/environmental risks, or internal/external entities requiring close coordination...'}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-gasco-green/20 focus:border-gasco-green bg-transparent dark:bg-slate-950 dark:text-white"
            />
          </div>

          {/* Optional Extended Description */}
          <div>
            <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500 font-mono mb-1.5">
              {isAr ? '٥. تفاصيل فنية تكميلية ومؤشرات المشروع التجريبي (اختياري)' : '5. Supplementary Description & Pilot Scope (Optional)'}
            </label>
            <textarea
              id="form-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              placeholder={isAr 
                ? 'يرجى تدوين متطلبات الموقع التجريبي، حجم فريق العمل، مؤشرات قياس الكفاءة التشغيلية، ومراحل الانتهاء...' 
                : 'Provide site specifications, required equipment list, team size, and high-level milestones...'}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-gasco-green/20 focus:border-gasco-green bg-transparent dark:bg-slate-950 dark:text-white"
            />
          </div>

          {/* Supporting Attachments/Links */}
          <div>
            <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500 font-mono mb-1.5">
              {isAr ? '٦. مرفقات داعمة وروابط (دراسات، صور، مخططات)' : '6. Supporting Attachments & Documentation Links'}
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={attachmentInput}
                onChange={(e) => setAttachmentInput(e.target.value)}
                placeholder={isAr ? 'أدخل رابط المستند، دراسة الجدوى، أو الصورة...' : 'Enter URL of PDF study, image mockups, or drawing sheets...'}
                className="flex-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent dark:bg-slate-950 dark:text-white px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gasco-green/20 focus:border-gasco-green"
              />
              <button
                type="button"
                onClick={() => {
                  if (attachmentInput.trim()) {
                    setAttachments(prev => [...prev, attachmentInput.trim()]);
                    setAttachmentInput('');
                  }
                }}
                className="rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 px-4 py-2.5 text-xs font-bold text-slate-700 dark:text-slate-200 transition"
              >
                {isAr ? 'إضافة' : 'Add'}
              </button>
            </div>
            {attachments.length > 0 && (
              <div className="mt-2.5 space-y-1.5">
                {attachments.map((link, idx) => (
                  <div key={idx} className="flex items-center justify-between rounded-lg bg-slate-50 dark:bg-slate-950/60 p-2 text-xs border border-slate-150 dark:border-slate-800">
                    <span className="truncate text-slate-600 dark:text-slate-350 max-w-[85%]">{link}</span>
                    <button
                      type="button"
                      onClick={() => setAttachments(prev => prev.filter((_, i) => i !== idx))}
                      className="text-red-500 hover:text-red-700 px-1 font-bold cursor-pointer"
                    >
                      &times;
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end border-t border-slate-100 dark:border-slate-800 pt-5">
            <button
              id="btn-draft-submit"
              type="button"
              disabled={isSubmitting}
              onClick={() => handleSubmit(true)}
              className="flex items-center justify-center gap-2 rounded-xl bg-slate-50 border border-slate-200 dark:bg-slate-950 dark:border-slate-800 dark:text-slate-350 dark:hover:bg-slate-900 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100 active:bg-slate-150 disabled:opacity-50 transition"
            >
              <HardDriveDownload className="h-4 w-4 text-slate-400" />
              <span>{isAr ? 'حفظ كمسودة فنية' : 'Save Draft to Notebook'}</span>
            </button>

            <button
              id="btn-pipeline-submit"
              type="button"
              disabled={isSubmitting}
              onClick={() => handleSubmit(false)}
              className="flex items-center justify-center gap-2 rounded-xl bg-gasco-green px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-700 active:bg-emerald-800 shadow-md hover:shadow-lg disabled:opacity-50 transition"
            >
              {isSubmitting ? (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              <span>{isAr ? 'إرسال لخط تدفق الاعتمادات' : 'Launch Innovation Workflow'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
