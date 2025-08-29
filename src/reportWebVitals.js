/**
 * reportWebVitals.js - Web Performance Metrics Collection and Reporting
 * 
 * This is a utility component that provides web performance monitoring and
 * reporting functionality. It collects Core Web Vitals metrics including
 * Cumulative Layout Shift (CLS), First Input Delay (FID), First Contentful
 * Paint (FCP), Largest Contentful Paint (LCP), and Time to First Byte (TTFB).
 * These metrics help measure and optimize the application's user experience
 * and performance characteristics.
 * 
 * Role: Utility component for web performance monitoring and metrics collection
 * Architecture: Dynamic import of web-vitals library with performance measurement setup
 * Dependencies: web-vitals library for performance metric collection
 */

/**
 * Initializes web performance monitoring and metric collection
 * Dynamically imports web-vitals library and sets up measurement callbacks
 * for various performance metrics to track application performance
 * 
 * @param {Function} onPerfEntry - Callback function to receive performance metrics
 * @returns {void} Sets up performance monitoring without returning a value
 * Side effects: Dynamically imports web-vitals library and begins metric collection
 */
const reportWebVitals = onPerfEntry => {
  if (onPerfEntry && onPerfEntry instanceof Function) {
    import('web-vitals').then(({ getCLS, getFID, getFCP, getLCP, getTTFB }) => {
      getCLS(onPerfEntry);
      getFID(onPerfEntry);
      getFCP(onPerfEntry);
      getLCP(onPerfEntry);
      getTTFB(onPerfEntry);
    });
  }
};

/**
 * Default export for the web vitals reporting function
 * Provides the main performance monitoring function for use in the application
 * @type {Function} Performance monitoring and reporting function
 */
export default reportWebVitals;
