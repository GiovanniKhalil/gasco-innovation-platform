/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type RoleType = 'Employee' | 'Coordinator' | 'Evaluator' | 'Committee' | 'IdeaOwner' | 'GovPermissions' | 'DeptManager';

export interface User {
  id: string;
  name: string;
  email: string;
  role: RoleType;
  department: string;
  avatar: string;
  phone?: string;
  address?: string;
  employeeNumber?: string;
  assignedStage?: number; // 1 to 6 assigned stage
}

export type IdeaStatus =
  | 'Draft'
  | 'Submitted'
  | 'Under Review'
  | 'Needs Info'
  | 'Approved for Trial'
  | 'In Progress'
  | 'Completed'
  | 'Closed';

export interface ScoreCard {
  alignment: number; // 1 to 10
  feasibility: number; // 1 to 10
  value: number; // 1 to 10
  innovation?: number; // 0 to 25
  impact?: number; // 0 to 25
  costEfficiency?: number; // 0 to 25
  feasibilityNew?: number; // 0 to 25
}

export interface StatusHistoryEntry {
  status: IdeaStatus;
  changedAt: string;
  changedBy: string;
  comment?: string;
}

export interface Idea {
  id: string;
  title: string;
  description: string;
  problemStatement: string;
  proposedSolution: string;
  category: string;
  impact: 'High' | 'Medium' | 'Low';
  costEstimate: 'High' | 'Medium' | 'Low';
  submittedBy: string;
  submittedByRole: string;
  submittedByDept: string;
  createdAt: string;
  status: IdeaStatus;
  scores?: ScoreCard;
  evaluatorComments?: string;
  evaluatorName?: string;
  assignedEvaluator?: string; // Evaluator name
  needsInfoDetails?: string;
  statusHistory: StatusHistoryEntry[];
  implementationRequirements?: string;
  risks?: string;
  attachments?: string[];
}

export type TabType = 'dashboard' | 'ideas' | 'submit';

export interface PlatformContextType {
  currentUser: User;
  activeRole: RoleType;
  rolesList: User[];
  ideas: Idea[];
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  switchRole: (role: RoleType) => void;
  submitIdea: (ideaData: Omit<Idea, 'id' | 'submittedBy' | 'submittedByRole' | 'submittedByDept' | 'createdAt' | 'status' | 'statusHistory'>, asDraft: boolean) => void;
  updateIdeaStatus: (id: string, status: IdeaStatus, comment?: string, scoreCard?: ScoreCard, extraData?: Partial<Idea>) => void;
  deleteIdea: (id: string) => void;
  assignedEvaluator: string;
  language: 'en' | 'ar';
  setLanguage: (lang: 'en' | 'ar') => void;
  isDarkMode: boolean;
  setIsDarkMode: (val: boolean) => void;
  isAuthenticated: boolean;
  setIsAuthenticated: (val: boolean) => void;
  logout: () => void;
  loginWithUser: (user: User) => void;
  registerUser: (user: Omit<User, 'id'>) => void;
  updateCurrentUser: (userData: Partial<User>) => void;
  updateUserInList: (user: User) => void;
  deleteUserFromList: (id: string) => void;
  isProfileOpen: boolean;
  setIsProfileOpen: (val: boolean) => void;
  t: (key: string) => string;
  selectedIdeaId: string | null;
  setSelectedIdeaId: (id: string | null) => void;
  stageAssignments: Record<number, string>;
  updateStageAssignment: (stage: number, userId: string) => void;
}
