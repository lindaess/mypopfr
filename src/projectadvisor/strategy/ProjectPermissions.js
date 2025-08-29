/**
 * ProjectPermissions - Project Permission Management Context and Provider
 * 
 * This is a context provider component that manages project-level permissions for users.
 * It provides a centralized way to check and manage user permissions for viewing and
 * editing project objectives and budgets. The context is consumed by other components
 * to determine what actions users can perform based on their role and project access.
 * 
 * Role: Context provider for project permission management
 * Architecture: Uses React Context API for state management across component tree
 * Dependencies: Integrates with backend permission checking APIs
 */
import React, { useState, useEffect, createContext, useContext } from 'react';
import { 
  canViewObjectives, 
  canEditObjectives, 
  canViewBudgets, 
  canEditBudgets 
} from '../../utilityFunctions/BackendApis';

/**
 * ProjectPermissionsContext - React context for project permissions
 * Provides permission state and methods to child components
 */
export const ProjectPermissionsContext = createContext({
  viewObjectives: false,
  editObjectives: false,
  viewBudgets: false,
  editBudgets: false,
  loading: false,
  error: null
});

/**
 * useProjectPermissions - Custom hook for accessing project permissions
 * @returns {Object} Project permissions context value with view/edit flags and loading states
 */
export const useProjectPermissions = () => useContext(ProjectPermissionsContext);

/**
 * ProjectPermissionsProvider - Context provider component for project permissions
 * Manages permission state and provides permission checking functionality
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Child components to provide context to
 * @param {string} props.projectId - ID of the project to check permissions for
 * @param {Object} props.loginUser - Current authenticated user information
 */
export const ProjectPermissionsProvider = ({ children, projectId, loginUser }) => {
  const [permissions, setPermissions] = useState({
    viewObjectives: false,
    editObjectives: false,
    viewBudgets: false,
    editBudgets: false,
    loading: true,
    error: null
  });

  /**
   * Fetches project permissions for the current user and project
   * Side effects: Updates permissions state with fetched permission flags
   * @async
   */
  useEffect(() => {
    const fetchPermissions = async () => {
      if (!projectId) {
        setPermissions({
          viewObjectives: false,
          editObjectives: false,
          viewBudgets: false,
          editBudgets: false,
          loading: false,
          error: null
        });
        return;
      }

      setPermissions(prev => ({ ...prev, loading: true, error: null }));

      try {
        const [viewObj, editObj, viewBud, editBud] = await Promise.all([
          canViewObjectives(projectId, loginUser.jwtToken),
          canEditObjectives(projectId, loginUser.jwtToken),
          canViewBudgets(projectId, loginUser.jwtToken),
          canEditBudgets(projectId, loginUser.jwtToken)
        ]);

        setPermissions({
          viewObjectives: viewObj,
          editObjectives: editObj,
          viewBudgets: viewBud,
          editBudgets: editBud,
          loading: false,
          error: null
        });
      } catch (error) {
        console.error('Error fetching permissions:', error);
        setPermissions(prev => ({
          ...prev,
          loading: false,
          error: 'Failed to fetch permissions'
        }));
      }
    };

    fetchPermissions();
  }, [projectId, loginUser.jwtToken]);

  return (
    <ProjectPermissionsContext.Provider value={permissions}>
      {children}
    </ProjectPermissionsContext.Provider>
  );
};

export default ProjectPermissionsProvider; 