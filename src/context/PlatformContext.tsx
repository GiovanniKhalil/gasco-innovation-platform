/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { RoleType, User, Idea, IdeaStatus, ScoreCard, TabType, PlatformContextType } from '../types';
import { mockUsers, initialIdeas } from '../data/mockData';
import { translations } from '../data/translations';

const PlatformContext = createContext<PlatformContextType | undefined>(undefined);

export const PlatformProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // 1. Language setting ('en' or 'ar')
  const [language, setLanguageState] = useState<'en' | 'ar'>(() => {
    const stored = localStorage.getItem('gasco_language');
    return (stored as 'en' | 'ar') || 'en';
  });

  const setLanguage = (lang: 'en' | 'ar') => {
    setLanguageState(lang);
    localStorage.setItem('gasco_language', lang);
  };

  // 2. Dark Mode setting
  const [isDarkMode, setIsDarkModeState] = useState<boolean>(() => {
    const stored = localStorage.getItem('gasco_dark_mode');
    return stored === 'true';
  });

  const setIsDarkMode = (val: boolean) => {
    setIsDarkModeState(val);
    localStorage.setItem('gasco_dark_mode', String(val));
  };

  // 3. User Accounts List (predefined + custom registered ones)
  const [rolesList, setRolesList] = useState<User[]>(() => {
    const stored = localStorage.getItem('gasco_users_list');
    if (stored) {
      try {
        const parsed = JSON.parse(stored) as User[];
        // Merge with mockUsers to ensure newly added mock users (like Mohamed) are present
        const merged = [...parsed];
        mockUsers.forEach((mUser) => {
          const exists = merged.some(
            (u) => u.id === mUser.id || u.email.toLowerCase() === mUser.email.toLowerCase()
          );
          if (!exists) {
            merged.push(mUser);
          }
        });
        return merged;
      } catch (e) {
        console.error('Error parsing stored users, falling back to mockUsers');
      }
    }
    return mockUsers;
  });

  // 4. Authenticated state
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    const stored = localStorage.getItem('gasco_is_authenticated');
    return stored === 'true';
  });

  // 5. Currently logged in user
  const [currentUser, setCurrentUser] = useState<User>(() => {
    const stored = localStorage.getItem('gasco_current_user');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        console.error('Error parsing stored user, falling back');
      }
    }
    return mockUsers[0]; // Aisha
  });

  const activeRole = currentUser.role;

  // 6. Navigation Tabs
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');

  // 6b. Selected Idea state for navigation linking
  const [selectedIdeaId, setSelectedIdeaId] = useState<string | null>(null);

  // Profile modal open state
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  // 7. Innovations Ideas Portfolio
  const [ideas, setIdeas] = useState<Idea[]>(() => {
    const stored = localStorage.getItem('gasco_ideas');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        console.error('Error parsing stored ideas, falling back to mock data', e);
      }
    }
    return initialIdeas;
  });

  // Stage assignments state
  const [stageAssignments, setStageAssignments] = useState<Record<number, string>>(() => {
    const stored = localStorage.getItem('gasco_stage_assignments');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        console.error('Error parsing stored stage assignments', e);
      }
    }
    return {
      1: 'usr-8',  // Stage 1: Yasser
      2: 'usr-9',  // Stage 2: Tariq
      3: 'usr-10', // Stage 3: Fatima
      4: 'usr-11', // Stage 4: Saeed
      5: 'usr-12', // Stage 5: Maryam
      6: 'usr-13', // Stage 6: Khalid
    };
  });

  const updateStageAssignment = (stage: number, userId: string) => {
    setStageAssignments((prev) => {
      const updated = { ...prev, [stage]: userId };
      localStorage.setItem('gasco_stage_assignments', JSON.stringify(updated));
      return updated;
    });
  };

  // Sync state modifications to DOM and local storage
  useEffect(() => {
    // Apply RTL/LTR dynamic direction
    if (language === 'ar') {
      document.documentElement.dir = 'rtl';
      document.documentElement.lang = 'ar';
    } else {
      document.documentElement.dir = 'ltr';
      document.documentElement.lang = 'en';
    }
  }, [language]);

  useEffect(() => {
    // Apply Dark mode root styling
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Sync dynamic users & authentication state changes
  useEffect(() => {
    localStorage.setItem('gasco_current_user', JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('gasco_users_list', JSON.stringify(rolesList));
  }, [rolesList]);

  useEffect(() => {
    localStorage.setItem('gasco_is_authenticated', String(isAuthenticated));
  }, [isAuthenticated]);

  useEffect(() => {
    localStorage.setItem('gasco_ideas', JSON.stringify(ideas));
  }, [ideas]);

  // Translation function helper
  const t = (key: string): string => {
    const langSet = translations[language] as Record<string, string>;
    if (langSet && langSet[key]) {
      return langSet[key];
    }
    // Try english fallback, then raw key
    const fallbackSet = translations['en'] as Record<string, string>;
    if (fallbackSet && fallbackSet[key]) {
      return fallbackSet[key];
    }
    return key;
  };

  // Switch role allows the tester bar at top to work perfectly by changing the active logged in corporate user persona
  const switchRole = (role: RoleType) => {
    const matchingUser = rolesList.find((u) => u.role === role);
    if (matchingUser) {
      setCurrentUser(matchingUser);
      setIsAuthenticated(true);
    }
    setActiveTab('dashboard');
  };

  const loginWithUser = (user: User) => {
    setCurrentUser(user);
    setIsAuthenticated(true);
  };

  const registerUser = (userData: Omit<User, 'id'>) => {
    const newUser: User = {
      ...userData,
      id: `usr-${Date.now()}`,
      // Assign a stylish dynamic random or default avatar
      avatar: userData.role === 'Employee' 
        ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'
        : 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
    };

    const updatedUsers = [...rolesList, newUser];
    setRolesList(updatedUsers);
    localStorage.setItem('gasco_users_list', JSON.stringify(updatedUsers));

    setCurrentUser(newUser);
    setIsAuthenticated(true);
  };

  const logout = () => {
    setIsAuthenticated(false);
  };

  const updateCurrentUser = (userData: Partial<User>) => {
    setCurrentUser((prev) => {
      const updated = { ...prev, ...userData };
      
      // Update in rolesList too so it's persistent
      setRolesList((prevList) => {
        const newList = prevList.map((u) => (u.id === prev.id ? updated : u));
        localStorage.setItem('gasco_users_list', JSON.stringify(newList));
        return newList;
      });
      
      return updated;
    });
  };

  const updateUserInList = (user: User) => {
    setRolesList((prevList) => {
      const exists = prevList.some((u) => u.id === user.id);
      const newList = exists 
        ? prevList.map((u) => (u.id === user.id ? user : u))
        : [...prevList, user];
      localStorage.setItem('gasco_users_list', JSON.stringify(newList));
      return newList;
    });
    if (user.id === currentUser.id) {
      setCurrentUser(user);
    }
  };

  const deleteUserFromList = (id: string) => {
    setRolesList((prevList) => {
      const newList = prevList.filter((u) => u.id !== id);
      localStorage.setItem('gasco_users_list', JSON.stringify(newList));
      return newList;
    });
  };

  const submitIdea = (
    ideaData: Omit<
      Idea,
      'id' | 'submittedBy' | 'submittedByRole' | 'submittedByDept' | 'createdAt' | 'status' | 'statusHistory'
    >,
    asDraft: boolean
  ) => {
    const status: IdeaStatus = asDraft ? 'Draft' : 'Submitted';
    const now = new Date().toISOString();
    
    const newIdea: Idea = {
      ...ideaData,
      id: `idea-${Date.now()}`,
      submittedBy: currentUser.name,
      submittedByRole: currentUser.role,
      submittedByDept: currentUser.department,
      createdAt: now,
      status,
      statusHistory: [
        {
          status,
          changedAt: now,
          changedBy: currentUser.name,
          comment: asDraft ? 'Saved draft idea' : 'Idea submitted to workflow',
        },
      ],
    };

    setIdeas((prev) => [newIdea, ...prev]);
    setActiveTab('ideas');
  };

  const updateIdeaStatus = (
    id: string,
    status: IdeaStatus,
    comment?: string,
    scoreCard?: ScoreCard,
    extraData?: Partial<Idea>
  ) => {
    const now = new Date().toISOString();
    
    setIdeas((prev) =>
      prev.map((idea) => {
        if (idea.id !== id) return idea;

        const updatedHistory = [
          ...idea.statusHistory,
          {
            status,
            changedAt: now,
            changedBy: currentUser.name,
            comment: comment || `Status updated to ${status}`,
          },
        ];

        const updatedIdea: Idea = {
          ...idea,
          status,
          statusHistory: updatedHistory,
          ...extraData,
        };

        if (scoreCard) {
          updatedIdea.scores = scoreCard;
          updatedIdea.evaluatorComments = comment;
          updatedIdea.evaluatorName = currentUser.name;
        }

        return updatedIdea;
      })
    );
  };

  const deleteIdea = (id: string) => {
    setIdeas((prev) => prev.filter((idea) => idea.id !== id));
  };

  return (
    <PlatformContext.Provider
      value={{
        currentUser,
        activeRole,
        rolesList,
        ideas,
        activeTab,
        setActiveTab,
        switchRole,
        submitIdea,
        updateIdeaStatus,
        deleteIdea,
        assignedEvaluator: 'Dr. Elena Rostova',
        language,
        setLanguage,
        isDarkMode,
        setIsDarkMode,
        isAuthenticated,
        setIsAuthenticated,
        logout,
        loginWithUser,
        registerUser,
        updateCurrentUser,
        updateUserInList,
        deleteUserFromList,
        isProfileOpen,
        setIsProfileOpen,
        t,
        selectedIdeaId,
        setSelectedIdeaId,
        stageAssignments,
        updateStageAssignment,
      }}
    >
      {children}
    </PlatformContext.Provider>
  );
};

export const usePlatform = () => {
  const context = useContext(PlatformContext);
  if (!context) {
    throw new Error('usePlatform must be used within a PlatformProvider');
  }
  return context;
};
