/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Idea, IdeaStatus, User } from '../types';
import { usePlatform } from '../context/PlatformContext';
import { 
  Search, 
  Filter, 
  SlidersHorizontal, 
  Eye, 
  Calendar, 
  User as UserIcon, 
  Building2, 
  Tag, 
  AlertCircle,
  Clock,
  ArrowUpDown,
  Edit3,
  CheckCircle2,
  ChevronRight,
  Shield,
  Layers
} from 'lucide-react';

interface IdeasDataTableProps {
  ideas: Idea[];
  onSelectIdea: (idea: Idea) => void;
  actionButtonText?: string;
  title?: string;
  subtitle?: string;
  hideStatusFilter?: boolean;
  defaultStatusFilter?: string;
  customEmptyText?: string;
  stageNumberBadge?: number;
}

export const IdeasDataTable: React.FC<IdeasDataTableProps> = ({
  ideas,
  onSelectIdea,
  actionButtonText,
  title,
  subtitle,
  hideStatusFilter = false,
  defaultStatusFilter = 'All',
  customEmptyText,
  stageNumberBadge
}) => {
  const { rolesList, language } = usePlatform();
  const isAr = language === 'ar';

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState(defaultStatusFilter);
  const [roleFilter, setRoleFilter] = useState('All');
  const [dateSort, setDateSort] = useState<'newest' | 'oldest'>('newest');

  // List of unique departments
  const departments = useMemo(() => {
    const set = new Set<string>();
    ideas.forEach(i => {
      if (i.submittedByDept) set.add(i.submittedByDept);
    });
    return Array.from(set);
  }, [ideas]);

  // Translate category
  const translateCategory = (cat: string) => {
    if (!isAr) return cat;
    switch (cat) {
      case 'Sustainability & Environment': return 'الاستدامة والبيئة';
      case 'Digital Transformation': return 'التحول الرقمي';
      case 'Health, Safety & Environment (HSE)': return 'الصحة والسلامة والبيئة';
      case 'Operational Excellence': return 'التميز التشغيلي';
      case 'People & Culture': return 'الكوادر البشرية والتطوير';
      default: return cat;
    }
  };

  // Translate Status
  const translateStatus = (status: IdeaStatus) => {
    if (!isAr) return status;
    switch (status) {
      case 'Draft': return 'مسودة';
      case 'Submitted': return 'تم التقديم للفرز';
      case 'Under Review': return 'تحت المراجعة (مرحلة 2)';
      case 'Needs Info': return 'طلب معلومات (مرحلة 3)';
      case 'Approved for Trial': return 'معتمد للتجربة (مرحلة 4)';
      case 'In Progress': return 'قيد التنفيذ (مرحلة 5)';
      case 'Completed': return 'مكتمل ومعمم (مرحلة 6)';
      case 'Closed': return 'مغلق ومؤرشف';
      default: return status;
    }
  };

  // Status Badge Colors
  const getStatusBadge = (status: IdeaStatus) => {
    switch (status) {
      case 'Draft': return 'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300';
      case 'Submitted': return 'bg-sky-100 text-sky-800 border-sky-300 dark:bg-sky-950/50 dark:text-sky-300';
      case 'Under Review': return 'bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-950/50 dark:text-blue-300';
      case 'Needs Info': return 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/50 dark:text-amber-300';
      case 'Approved for Trial': return 'bg-teal-100 text-teal-800 border-teal-300 dark:bg-teal-950/50 dark:text-teal-300';
      case 'In Progress': return 'bg-purple-100 text-purple-800 border-purple-300 dark:bg-purple-950/50 dark:text-purple-300';
      case 'Completed': return 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/50 dark:text-emerald-300';
      case 'Closed': return 'bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-950/50 dark:text-rose-300';
    }
  };

  // Priority / Impact Badge
  const getImpactBadge = (impact: string) => {
    switch (impact) {
      case 'High':
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-black bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/30 dark:text-rose-400 dark:border-rose-900">{isAr ? 'أولوية عالية (قصوى)' : 'High Priority'}</span>;
      case 'Medium':
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-black bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-900">{isAr ? 'أولوية متوسطة' : 'Medium Priority'}</span>;
      default:
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-black bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-300">{isAr ? 'أولوية منخفضة (عادية)' : 'Low Priority'}</span>;
    }
  };

  // Resolve user info (employee number & role)
  const getUserDetails = (authorName: string, roleFromIdea: string) => {
    const matchedUser = rolesList.find(u => u.name.toLowerCase() === authorName.toLowerCase());
    const empNum = matchedUser?.employeeNumber || '1005';
    const roleTitle = matchedUser?.role || roleFromIdea || 'Employee';

    let localizedRole = roleTitle;
    if (isAr) {
      switch (roleTitle) {
        case 'IdeaOwner': localizedRole = 'صاحب الفكرة'; break;
        case 'Employee': localizedRole = 'موظف تشغيلي'; break;
        case 'DeptManager': localizedRole = 'مدير قسم'; break;
        case 'GovPermissions': localizedRole = 'مسؤول صلاحيات'; break;
        case 'Coordinator': localizedRole = 'منسق ابتكار'; break;
        case 'Evaluator': localizedRole = 'مقَيِّم هندسي'; break;
        case 'Committee': localizedRole = 'عضو لجنة'; break;
      }
    }
    return { empNum, localizedRole };
  };

  // Filtering Logic
  const filteredIdeas = useMemo(() => {
    return ideas.filter((idea) => {
      const userDet = getUserDetails(idea.submittedBy, idea.submittedByRole);
      
      // Text Search: Title, Desc, Author Name, Employee Number, Role, Dept, ID
      if (searchTerm.trim()) {
        const term = searchTerm.toLowerCase();
        const matchesTitle = idea.title.toLowerCase().includes(term);
        const matchesDesc = idea.description.toLowerCase().includes(term);
        const matchesAuthor = idea.submittedBy.toLowerCase().includes(term);
        const matchesEmpNum = userDet.empNum.toLowerCase().includes(term);
        const matchesRole = userDet.localizedRole.toLowerCase().includes(term) || idea.submittedByRole.toLowerCase().includes(term);
        const matchesDept = idea.submittedByDept.toLowerCase().includes(term);
        const matchesId = idea.id.toLowerCase().includes(term);

        if (!matchesTitle && !matchesDesc && !matchesAuthor && !matchesEmpNum && !matchesRole && !matchesDept && !matchesId) {
          return false;
        }
      }

      // Dept Filter
      if (departmentFilter !== 'All' && idea.submittedByDept !== departmentFilter) {
        return false;
      }

      // Priority / Impact Filter
      if (priorityFilter !== 'All' && idea.impact !== priorityFilter) {
        return false;
      }

      // Role Filter
      if (roleFilter !== 'All') {
        const userDet = getUserDetails(idea.submittedBy, idea.submittedByRole);
        if (idea.submittedByRole !== roleFilter && userDet.localizedRole !== roleFilter) {
          return false;
        }
      }

      // Status Filter
      if (!hideStatusFilter && statusFilter !== 'All' && idea.status !== statusFilter) {
        return false;
      }

      return true;
    }).sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();
      return dateSort === 'newest' ? dateB - dateA : dateA - dateB;
    });
  }, [ideas, searchTerm, departmentFilter, priorityFilter, roleFilter, statusFilter, hideStatusFilter, dateSort, rolesList]);

  return (
    <div className="w-full space-y-4">
      {/* Table Header Info if provided */}
      {(title || subtitle) && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
          <div>
            {title && (
              <h3 className="text-base font-black text-slate-850 dark:text-white flex items-center gap-2">
                {stageNumberBadge && (
                  <span className="h-6 w-6 rounded-lg bg-teal-500/20 border border-teal-500/40 text-teal-400 text-xs font-black flex items-center justify-center">
                    {stageNumberBadge}
                  </span>
                )}
                {title}
              </h3>
            )}
            {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
          </div>

          <span className="text-xs font-black bg-teal-500/10 text-teal-600 dark:text-teal-400 px-3 py-1.5 rounded-xl border border-teal-500/20 shrink-0">
            {filteredIdeas.length} {isAr ? 'فكرة مطابقة' : 'matching ideas'}
          </span>
        </div>
      )}

      {/* UNIFIED SEARCH AND FILTER TOOLBAR */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 p-4 space-y-3">
        <div className="text-[11px] font-black uppercase text-teal-600 dark:text-teal-400 tracking-wider flex items-center gap-1.5">
          <SlidersHorizontal className="h-3.5 w-3.5" />
          <span>{isAr ? 'شريط البحث والتصفية الشامل (بجميع المعايير):' : 'Unified Multi-Criteria Filter Bar:'}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {/* Main Search Input */}
          <div className="relative sm:col-span-2 lg:col-span-2">
            <Search className={`absolute top-2.5 ${isAr ? 'right-3' : 'left-3'} h-4 w-4 text-slate-400`} />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={isAr ? 'ابحث بالأسم، رقم الموظف، العنوان، المسمى، أو رمز الفكرة...' : 'Search name, emp ID, title, role...'}
              className={`w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 ${isAr ? 'pr-9 pl-3' : 'pl-9 pr-3'} py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-teal-500 text-slate-800 dark:text-white`}
            />
          </div>

          {/* Department Filter */}
          <div>
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-2 text-xs font-bold text-slate-700 dark:text-slate-200 focus:outline-none"
            >
              <option value="All">{isAr ? 'جميع الأقسام' : 'All Depts'}</option>
              {departments.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          {/* Priority / Impact Filter */}
          <div>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-2 text-xs font-bold text-slate-700 dark:text-slate-200 focus:outline-none"
            >
              <option value="All">{isAr ? 'جميع الأولويات' : 'All Priorities'}</option>
              <option value="High">{isAr ? 'عالي الأثر/الخطورة' : 'High Impact'}</option>
              <option value="Medium">{isAr ? 'متوسط الأثر' : 'Medium Impact'}</option>
              <option value="Low">{isAr ? 'عادي / منخفض' : 'Low Impact'}</option>
            </select>
          </div>

          {/* Date Sorting */}
          <div>
            <select
              value={dateSort}
              onChange={(e) => setDateSort(e.target.value as any)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-2 text-xs font-bold text-slate-700 dark:text-slate-200 focus:outline-none"
            >
              <option value="newest">{isAr ? 'الأحدث إصداراً' : 'Newest First'}</option>
              <option value="oldest">{isAr ? 'الأقدم إصداراً' : 'Oldest First'}</option>
            </select>
          </div>
        </div>

        {/* Status Filter line if enabled */}
        {!hideStatusFilter && (
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200/80 dark:border-slate-800/80 text-xs">
            <span className="font-bold text-slate-500 shrink-0">{isAr ? 'حالة/مرحلة الفكرة:' : 'Stage Filter:'}</span>
            <div className="flex flex-wrap items-center gap-1.5">
              {['All', 'Draft', 'Submitted', 'Under Review', 'Needs Info', 'Approved for Trial', 'In Progress', 'Completed', 'Closed'].map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                    statusFilter === st
                      ? 'bg-teal-600 text-white shadow-sm'
                      : 'bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-100'
                  }`}
                >
                  {st === 'All' ? (isAr ? 'الكل' : 'All') : translateStatus(st as IdeaStatus)}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* RICH DATA TABLE */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-sm">
        <table className="w-full text-right rtl:text-right ltr:text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-100/80 dark:bg-slate-900/80 text-slate-600 dark:text-slate-300 font-black border-b border-slate-200 dark:border-slate-800">
              <th className="p-3.5">{isAr ? 'رمز الفكرة' : 'Idea ID'}</th>
              <th className="p-3.5 min-w-[240px]">{isAr ? 'عنوان الفكرة والوصف الخاطف' : 'Idea Title & Description'}</th>
              <th className="p-3.5">{isAr ? 'صاحب الفكرة ورقم الموظف' : 'Author & Emp No.'}</th>
              <th className="p-3.5">{isAr ? 'القسم التابع له' : 'Department'}</th>
              <th className="p-3.5">{isAr ? 'المجال / الفئة' : 'Category'}</th>
              <th className="p-3.5">{isAr ? 'الأولوية / الأثر' : 'Priority'}</th>
              <th className="p-3.5">{isAr ? 'تاريخ التقديم' : 'Date'}</th>
              <th className="p-3.5">{isAr ? 'المرحلة / الحالة الحالية' : 'Current Stage'}</th>
              <th className="p-3.5 text-center">{isAr ? 'الإجراء التشغيلي' : 'Action'}</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-150 dark:divide-slate-850">
            {filteredIdeas.length === 0 ? (
              <tr>
                <td colSpan={9} className="p-12 text-center text-slate-400">
                  <AlertCircle className="h-10 w-10 text-slate-300 mx-auto mb-2 stroke-[1.5]" />
                  <p className="font-bold text-slate-700 dark:text-slate-300 text-sm">
                    {customEmptyText || (isAr ? 'لا توجد أفكار مطابقة لمعايير البحث المعروضة' : 'No ideas match the filter criteria')}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    {isAr ? 'جرّب تغيير كلمات البحث أو مسح الفلاتر لعرض الأفكار.' : 'Try adjusting search terms or clear filters.'}
                  </p>
                </td>
              </tr>
            ) : (
              filteredIdeas.map((idea) => {
                const userDet = getUserDetails(idea.submittedBy, idea.submittedByRole);

                return (
                  <tr 
                    key={idea.id}
                    onClick={() => onSelectIdea(idea)}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-900/40 transition cursor-pointer group"
                  >
                    {/* ID */}
                    <td className="p-3.5 font-mono font-bold text-teal-600 dark:text-teal-400 whitespace-nowrap">
                      #{idea.id}
                    </td>

                    {/* Title & Desc */}
                    <td className="p-3.5 max-w-xs">
                      <div className="font-black text-slate-850 dark:text-white group-hover:text-teal-600 transition leading-snug line-clamp-1">
                        {idea.title}
                      </div>
                      <div className="text-[11px] text-slate-400 line-clamp-1 mt-0.5 font-medium">
                        {idea.description}
                      </div>
                    </td>

                    {/* Author, Emp No, Job Title */}
                    <td className="p-3.5 whitespace-nowrap">
                      <div className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                        <UserIcon className="h-3.5 w-3.5 text-teal-500 shrink-0" />
                        <span>{idea.submittedBy}</span>
                      </div>
                      <div className="text-[10px] text-slate-400 font-semibold flex items-center gap-2 mt-0.5">
                        <span className="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.2 rounded font-mono text-teal-600 dark:text-teal-400">#{userDet.empNum}</span>
                        <span>{userDet.localizedRole}</span>
                      </div>
                    </td>

                    {/* Department */}
                    <td className="p-3.5 whitespace-nowrap">
                      <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-semibold">
                        <Building2 className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        <span className="truncate max-w-[140px]">{idea.submittedByDept}</span>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="p-3.5 whitespace-nowrap">
                      <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-md">
                        {translateCategory(idea.category)}
                      </span>
                    </td>

                    {/* Priority / Impact */}
                    <td className="p-3.5 whitespace-nowrap">
                      {getImpactBadge(idea.impact)}
                    </td>

                    {/* Date */}
                    <td className="p-3.5 text-slate-500 dark:text-slate-400 whitespace-nowrap font-medium text-[11px]">
                      {new Date(idea.createdAt).toLocaleDateString()}
                    </td>

                    {/* Status / Stage */}
                    <td className="p-3.5 whitespace-nowrap">
                      <span className={`inline-block px-2.5 py-1 rounded-lg text-[10px] font-black border ${getStatusBadge(idea.status)}`}>
                        {translateStatus(idea.status)}
                      </span>
                    </td>

                    {/* Action Button */}
                    <td className="p-3.5 text-center whitespace-nowrap">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectIdea(idea);
                        }}
                        className="bg-gasco-green hover:bg-emerald-600 text-slate-950 px-3 py-1.5 rounded-xl font-black text-[11px] transition shadow-sm inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        <span>{actionButtonText || (isAr ? 'فحص وتعديل' : 'Audit')}</span>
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
  );
};
