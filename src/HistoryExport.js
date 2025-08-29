/**
 * HistoryExport.js - Browser History Configuration and Export
 * 
 * This is a utility component that provides browser history configuration for the
 * React Router navigation system. It creates a browser history instance using the
 * history library, which enables programmatic navigation and location management
 * throughout the application. This centralized history object ensures consistent
 * navigation behavior across all routing components.
 * 
 * Role: Utility component for browser history configuration and management
 * Architecture: Browser history instance creation and export
 * Dependencies: history library for browser history functionality
 */

import { createBrowserHistory } from 'history';

/**
 * Browser history instance for React Router navigation
 * Provides programmatic navigation control and location management
 * @type {Object} Browser history object with navigation methods
 */
const history = createBrowserHistory();

/**
 * Default export for the browser history instance
 * Provides centralized history object for use throughout the application
 * @type {Object} Browser history instance for React Router
 */
export default history;
