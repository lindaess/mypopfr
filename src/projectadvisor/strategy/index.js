/**
 * Strategy Module - Project Strategy Management Components
 * 
 * This module exports all strategy-related components for project management, including
 * project creation, objectives, budgets, assessments, and integrations. It serves as
 * the main entry point for the strategy functionality in the project advisor application.
 * 
 * Role: Module index for strategy component exports
 * Architecture: Centralized export hub for strategy management components
 * Dependencies: All strategy components and their respective dependencies
 */

/**
 * Projects - Main project management component with CRUD operations
 */
import Projects from './Projects';

/**
 * ProjectObjectives - Strategic objectives management and tracking
 */
import ProjectObjectives from './objectives/ProjectObjectives';

/**
 * ProjectBudgets - Budget management and financial tracking
 */
import ProjectBudgets from './budget/ProjectBudgets';

/**
 * ProjectForm - Project creation and editing form component
 */
import ProjectForm from './ProjectForm';

/**
 * ProjectMembers - Team member management and role assignment
 */
import ProjectMembers from './ProjectMembers';

/**
 * ProjectAssessments - Project assessment viewing and management
 */
import ProjectAssessments from './assessment/ProjectAssessments';

/**
 * AssessmentDashboard - Detailed assessment visualization and analytics
 */
import AssessmentDashboard from './assessment/AssessmentDashboard';

/**
 * ProjectJiraIntegration - Jira project integration management
 */
import ProjectJiraIntegration from './jira/ProjectJiraIntegration';

/**
 * ProjectMeetings - Microsoft Teams meeting integration and management
 */
import ProjectMeetings from './teams/ProjectMeetings';

/**
 * ProjectPermissionsProvider - Context provider for project-level permissions
 * useProjectPermissions - Hook for accessing project permissions
 */
import { ProjectPermissionsProvider, useProjectPermissions } from './ProjectPermissions';

/**
 * Export all strategy components and utilities for external use
 */
export { 
    Projects, 
    ProjectObjectives, 
    ProjectBudgets, 
    ProjectForm, 
    ProjectMembers,
    ProjectAssessments,
    AssessmentDashboard,
    ProjectJiraIntegration,
    ProjectMeetings,
    ProjectPermissionsProvider,
    useProjectPermissions
};