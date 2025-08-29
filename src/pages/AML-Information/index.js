/**
 * AML-Information module index file that centralizes the export of all AML-related components.
 * This file serves as a module index that provides a single import point for all Anti-Money
 * Laundering compliance and information collection components. It organizes the AML functionality
 * into logical groups including personal information collection, company verification, and
 * regulatory compliance forms.
 * 
 * The exported components are used throughout the application for user onboarding and
 * compliance verification processes. They are typically imported by routing configurations
 * and parent components that need to render AML-related interfaces. This centralized export
 * pattern improves maintainability and provides a clear overview of available AML functionality.
 */

import PersonalInformation from "./PersonalInformation"

export{
    PersonalInformation
}