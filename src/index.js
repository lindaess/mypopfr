/**
 * index.js - Application Entry Point and Initialization
 * 
 * This is the main entry point component that initializes the React application
 * and renders it to the DOM. It sets up React Strict Mode for development
 * debugging, imports the internationalization configuration, and initializes
 * performance monitoring. This file serves as the bootstrap for the entire
 * application and is responsible for mounting the main App component.
 * 
 * Role: Main entry point component for application initialization and mounting
 * Architecture: React application bootstrap with performance monitoring setup
 * Dependencies: React, ReactDOM, App component, i18n configuration, and performance monitoring
 */

import React from 'react';
import ReactDOM from 'react-dom';
import App from './App';
import reportWebVitals from './reportWebVitals';

/**
 * Internationalization configuration import
 * Initializes the i18n system for multi-language support
 */
import '../src/translation/i18n.js';

/**
 * Application rendering and mounting
 * Renders the main App component to the DOM root element with React Strict Mode
 * @returns {void} Mounts the application to the DOM
 * Side effects: Renders React application to the DOM and initializes performance monitoring
 */
ReactDOM.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
  document.getElementById('root')
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals

/**
 * Performance monitoring initialization
 * Sets up web vitals measurement for application performance tracking
 * @returns {void} Initializes performance monitoring system
 * Side effects: Begins collecting performance metrics for the application
 */
reportWebVitals();
