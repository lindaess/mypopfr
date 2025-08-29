/**
 * AuthedRoutes.js - Authenticated User Routing and Navigation
 * 
 * This is a routing component that handles all authenticated user routes and navigation.
 * It provides a comprehensive routing system with navigation bar, sidebar profile management,
 * and various application sections including admin functions, project management, and
 * user onboarding. The component dynamically adjusts layout based on route requirements
 * and navigation preferences.
 * 
 * Role: Routing component for authenticated user navigation and layout management
 * Architecture: React Router with dynamic layout and conditional navigation rendering
 * Dependencies: React Router, Material-UI Grid system, and various page components
 */

import React from "react";
import { Router, Route, Switch, Redirect } from "react-router-dom";
import {Grid} from '@mui/material';
import NavBar from "./layout/NavBar";
import HandleProfile from "./pages/admin/HanldeProfile";
import Container from "./layout/Container";

/**
 * Admin page components for user management and system administration
 * Provides access to profile management, user reports, and system configuration
 */
import {
  HanldeProfile,
  ClientsReport,
  ManageSystemPrompts,
  ChatSessionsList,
  ChatSessionDetail,
  ManageUsers,
  ChangeUserInfo,
} from "./pages/admin";

/**
 * AML information collection components
 * Handles personal information collection for compliance requirements
 */
import {
  PersonalInformation
} from "./pages/AML-Information";

/**
 * Project advisor strategy components
 * Provides project management, objectives, budgets, and assessment functionality
 */
import {
  ProjectObjectives,
  ProjectBudgets,
  Projects,
  ProjectAssessments,
  AssessmentDashboard,
  ProjectJiraIntegration,
  ProjectMeetings,
} from "./projectadvisor/strategy";

/**
 * LLM chat components for AI-powered interactions
 * Enables intelligent chat functionality for user assistance
 */
import {
  LlmChat,
} from "./projectadvisor/llm";

/**
 * History export for navigation management
 * Provides browser history functionality for routing
 */
import history from "./HistoryExport";

/**
 * Main authenticated routes component
 * Manages routing, layout, and navigation for authenticated users
 * @param {Object} mainProps - Main component properties including navigation settings
 * @param {boolean} mainProps.navBarEnabled - Whether to show the navigation bar
 * @returns {JSX.Element} Complete routing system with dynamic layout
 */
const AuthedRoutes = (mainProps) => {

  // Get the current path
  const currentPath = history.location.pathname;

  /**
   * Paths that should not display the navigation menu
   * Routes that require full-screen experience without sidebar
   * @type {Array<string>} Array of paths that hide navigation
   */
  const noMenuPaths = [
    '/onboarding/personalinformation',
  ];

  /**
   * Determines whether to show the navigation menu
   * Based on current path and navigation bar enabled setting
   * @type {boolean} Whether navigation menu should be displayed
   */
  const showMenu = !noMenuPaths.includes(currentPath) && mainProps.navBarEnabled;

  /**
   * Grid sizing for navigation menu across different breakpoints
   * Responsive design for various screen sizes
   * @type {number} Grid size for extra small screens
   */
  const menuGridXs = showMenu ? 2 : 0;
  /**
   * @type {number} Grid size for small screens
   */
  const menuGridSm = showMenu ? 4 : 0;
  /**
   * @type {number} Grid size for medium and larger screens
   */
  const menuGridMd = showMenu ? 3 : 0;

  /**
   * Grid sizing for main content area across different breakpoints
   * Responsive content sizing that adjusts based on menu visibility
   * @type {number} Grid size for extra small screens
   */
  const contentGridXs = showMenu ? 10 : 12;
  /**
   * @type {number} Grid size for small screens
   */
  const contentGridSm = showMenu ? 8 : 12;
  /**
   * @type {number} Grid size for medium and larger screens
   */
  const contentGridMd = showMenu ? 9 : 12;

  return (
    <Router history={history}>
    {mainProps.navBarEnabled ? <NavBar {...mainProps} /> : "" }
      <Grid container sx={{ position: 'relative' }}>
        {showMenu && (
          <Grid item xs={menuGridXs} sm={menuGridSm} md={menuGridMd} 
            sx={{
              paddingLeft: "1rem",
              position: "fixed",
              top: "4.7rem",
              height: "calc(100vh - 4.7rem)",
              overflowY: "auto"
            }}>
            <HandleProfile {...mainProps} />
          </Grid>
        )}
        <Grid item xs={contentGridXs} sm={contentGridSm} md={contentGridMd}
          sx={{
            marginLeft: showMenu ? {
              xs: `${(menuGridXs/12)*100}%`,
              sm: `${(menuGridSm/12)*100}%`,
              md: `${(menuGridMd/12)*100}%`
            } : 0
          }}>
          <Container>
            <Switch>
            
              {/* <Route exact path="/" component={Home} /> */}

              <Route
                exact
                strict
                path="/handle_profile"
                render={(props) =>
                  React.createElement(HanldeProfile, { ...props, ...mainProps })}
              />

              <Route 
                exact 
                path="/onboarding/personalinformation" 
                render={(props) => 
                React.createElement(PersonalInformation, { ...props, ...mainProps })} 
              />

              <Route 
                exact 
                path="/admin/reports_consumers" 
                render={(props) => 
                React.createElement(ClientsReport, { ...props, ...mainProps })} 
              />
              <Route 
                exact 
                path="/admin/grace_system_prompts" 
                render={(props) => 
                React.createElement(ManageSystemPrompts, { ...props, ...mainProps })} 
              />
              <Route 
                exact 
                path="/admin/grace_sessions" 
                render={(props) => 
                React.createElement(ChatSessionsList, { ...props, ...mainProps })} 
              />
              <Route 
                exact 
                path="/admin/grace-sessions/detail" 
                render={(props) => 
                React.createElement(ChatSessionDetail, { ...props, ...mainProps })} 
              />
              <Route 
                exact 
                path="/admin/manage_users" 
                render={(props) => 
                React.createElement(ManageUsers, { ...props, ...mainProps })} 
              />
              <Route 
                exact 
                path="/admin/change_user_info" 
                render={(props) => 
                React.createElement(ChangeUserInfo, { ...props, ...mainProps })} 
              />
              {/* Project Objectives */}
              <Route 
                exact 
                path="/projectadvisor/objectives" 
                render={(props) => 
                React.createElement(ProjectObjectives, { ...props, ...mainProps })} 
              />

              <Route 
                exact 
                path="/projectadvisor/budgets" 
                render={(props) => 
                React.createElement(ProjectBudgets, { ...props, ...mainProps })} 
              />

              <Route 
                exact 
                path="/projectadvisor/create_project" 
                render={(props) => 
                React.createElement(Projects, { ...props, ...mainProps })} 
              />
              <Route 
                exact 
                path="/projectadvisor/llm_chat" 
                render={(props) => 
                React.createElement(LlmChat, { ...props, ...mainProps })} 
              />
              <Route 
                exact 
                path="/projectadvisor/strategy/project-assessments" 
                render={(props) => 
                React.createElement(ProjectAssessments, { ...props, ...mainProps })} 
              />
              <Route 
                exact 
                path="/projectadvisor/strategy/assessment-dashboard/:assessmentId" 
                render={(props) => 
                React.createElement(AssessmentDashboard, { ...props, ...mainProps })} 
              />
              <Route 
                exact 
                path="/projectadvisor/strategy/jira-integration/:projectId" 
                render={(props) => 
                React.createElement(ProjectJiraIntegration, { ...props, ...mainProps })} 
              />
              <Route 
                exact 
                path="/projectadvisor/strategy/meetings/:projectId" 
                render={(props) => 
                React.createElement(ProjectMeetings, { ...props, ...mainProps })} 
              />
              {/* Add a catch-all route at the end to redirect to root */}
              <Route path="*">
                <Redirect to="/" />
              </Route>
            
            </Switch>
          </Container>
        </Grid>
      </Grid>
    </Router>
  );
}

export default AuthedRoutes;
