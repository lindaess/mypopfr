/**
 * setupTests.js - Jest Testing Framework Configuration and Setup
 * 
 * This is a configuration component that sets up the Jest testing framework
 * with custom DOM matchers and testing utilities. It imports jest-dom library
 * which extends Jest with custom matchers for DOM element testing, enabling
 * more intuitive assertions for React component testing. This file runs
 * automatically before each test to ensure consistent testing environment setup.
 * 
 * Role: Testing configuration component for Jest framework setup and DOM matchers
 * Architecture: Jest testing framework configuration with custom DOM assertions
 * Dependencies: @testing-library/jest-dom for enhanced DOM testing capabilities
 */

// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom

/**
 * Jest DOM testing library import
 * Extends Jest with custom DOM matchers for enhanced React component testing
 * Provides additional assertion methods for DOM element validation
 */
import '@testing-library/jest-dom';
