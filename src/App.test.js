/**
 * App.test.js - Application Testing Suite
 * 
 * This is a testing component that provides unit tests for the main App component.
 * It uses React Testing Library to render components and verify their behavior.
 * The test suite ensures that the application renders correctly and displays
 * expected content for quality assurance and regression testing.
 * 
 * Role: Testing component for application quality assurance
 * Architecture: Jest testing framework with React Testing Library
 * Dependencies: React Testing Library, Jest, and the main App component
 */

import { render, screen } from '@testing-library/react';
import App from './App';

/**
 * Tests that the App component renders correctly
 * Verifies that the application displays the expected "learn react" link
 * @returns {void} Test execution result
 * Side effects: Renders the App component in test environment
 */
test('renders learn react link', () => {
  render(<App />);
  const linkElement = screen.getByText(/learn react/i);
  expect(linkElement).toBeInTheDocument();
});
