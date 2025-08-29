/**
 * i18n Configuration - Internationalization Setup and Configuration
 * 
 * This is a utility component that configures and initializes the internationalization
 * system for the React application. It sets up i18next with React integration,
 * configures language resources (English and Spanish), sets default language settings,
 * and provides the i18n instance for use throughout the application components.
 * 
 * Role: Utility component for internationalization system configuration
 * Architecture: i18next configuration with React integration and language resource setup
 * Dependencies: Requires i18next, react-i18next, and translation JSON files
 */

/**
 * i18next library for internationalization functionality
 * Provides core internationalization capabilities
 */
import i18n from 'i18next';

/**
 * React integration for i18next
 * Enables React component integration with i18n system
 */
import { initReactI18next } from 'react-i18next';

/**
 * English translation resources
 * Contains all English language text organized by feature modules
 */
import enTranslation from './en.json';

/**
 * Spanish translation resources
 * Contains all Spanish language text organized by feature modules
 */
import esTranslation from './es.json';

/**
 * Initializes and configures the i18n system
 * Sets up language resources, default language, fallback language, and interpolation settings
 * Side effects: Configures global i18n instance for application use
 */
i18n.use(initReactI18next).init({
  /**
   * Language resources configuration
   * Maps language codes to their respective translation objects
   */
  resources: {
    /**
     * English language resource
     * Contains all English translations organized by feature
     */
    en: {
      translation: enTranslation,
    },
    /**
     * Spanish language resource
     * Contains all Spanish translations organized by feature
     */
    es: {
      translation: esTranslation,
    },
  },
  /**
   * Default language setting
   * Sets English as the initial application language
   */
  lng: 'en',
  /**
   * Fallback language setting
   * Uses English as fallback when translations are missing
   */
  fallbackLng: 'en',
  /**
   * Interpolation configuration
   * Disables HTML escaping for translation values
   */
  interpolation: {
    escapeValue: false,
  },
});

/**
 * Exports the configured i18n instance
 * Provides access to internationalization functionality throughout the application
 * @type {Object} Configured i18n instance with language resources and settings
 */
export default i18n;
