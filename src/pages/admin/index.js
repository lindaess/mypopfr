/**
 * Admin module index file that centralizes the export of all administrative components.
 * This file serves as a module index that provides a single import point for all admin-related
 * React components. It organizes the admin functionality into logical groups including user
 * management, reporting, system configuration, and session monitoring.
 * 
 * The exported components are used throughout the application for administrative functions
 * and are typically imported by routing configurations and parent components that need
 * to render admin interfaces. This centralized export pattern improves maintainability
 * and provides a clear overview of available admin functionality.
 */

import HanldeProfile from "./HanldeProfile.js";
import ClientsReport from "./reports/ClientsReport.js";
import ManageSystemPrompts from "./llm/ManageSystemPrompts.js";
import ChatSessionsList from "./sessions/ChatSessionsList.js";
import ChatSessionDetail from "./sessions/ChatSessionDetail.js";
import ManageUsers from "./manage_users/ManageUsers.js";
import ChangeUserInfo from "./manage_users/ChangeUserInfo.js";

export {

  HanldeProfile,
  ClientsReport,
  ManageSystemPrompts,
  ChatSessionsList,
  ChatSessionDetail,
  ManageUsers,
  ChangeUserInfo,
};
