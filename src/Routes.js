/**
 * Routes.js - Public User Routing and Navigation
 * 
 * This is a routing component that handles all public (unauthenticated) user routes
 * and navigation. It provides routing for public pages including home, user
 * registration, login, password recovery, and password reset functionality.
 * The component uses React Router for navigation management and renders routes
 * within a container layout for consistent presentation.
 * 
 * Role: Routing component for public user navigation and authentication flows
 * Architecture: React Router with public route definitions and container layout
 * Dependencies: React Router, container layout, and various authentication page components
 */

import React from "react"
import { Router, Route, Switch, Redirect } from "react-router-dom"
// import { Router, Route, Switch, Redirect } from "react-router-dom"
import Home from "./pages/Home"
import {
  Register,
  Login,
  PasswordRecovery,
  ResetPassword
} from "./pages/auth"

import Container from "./layout/Container"

import history from "./HistoryExport"

/**
 * Main public routes component
 * Manages routing for unauthenticated users and public pages
 * @param {Object} mainProps - Main component properties for route configuration
 * @returns {JSX.Element} Complete public routing system with container layout
 */
const Routes = (mainProps) => {
  return (
    <Router history={history}>
      <Container>
        <Switch>
          <Route exact path="/" component={Home} />
          <Route exact path="/home" component={Home} />
          <Route exact path="/register" render={(props) => React.createElement(Register, { ...props, ...mainProps })} />
          <Route exact path="/login" render={(props) => React.createElement(Login, { ...props, ...mainProps })} />
          <Route exact path="/forgot-password" render={(props) => React.createElement(PasswordRecovery, { ...props, ...mainProps })} />
          <Route exact path="/reset" render={(props) => React.createElement(ResetPassword, { ...props, ...mainProps })} />
          <Redirect to="/" />
          <Route path="*">
            <Redirect to="/" />
          </Route>
        </Switch>
      </Container>
    </Router>
  )
}

export default Routes;