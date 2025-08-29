/**
 * Auth module index file that centralizes the export of all authentication-related components.
 * This file serves as a module index that provides a single import point for all auth-related
 * React components. It organizes the authentication functionality into logical groups including
 * user registration, login, password recovery, and profile management.
 * 
 * The exported components are used throughout the application for user authentication and
 * account management. They are typically imported by routing configurations and parent
 * components that need to render authentication interfaces. This centralized export pattern
 * improves maintainability and provides a clear overview of available authentication functionality.
 */

import Register from "./Register"
import Login from "./Login"
import PasswordRecovery from "./PasswordRecovery"
import ResetPassword from "./ResetPassword"
import HanldeProfile from "../admin/HanldeProfile"

export {
  Register,
  Login,
  PasswordRecovery,
  ResetPassword,
  HanldeProfile,
}