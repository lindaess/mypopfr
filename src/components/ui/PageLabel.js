/**
 * Styled page title component with consistent typography and spacing.
 * 
 * This component provides a standardized way to display page headers throughout
 * the application. It uses emotion's styled API to create a reusable component
 * with predefined styling for page titles, ensuring visual consistency across
 * different pages and sections.
 * 
 * The component applies a consistent color scheme, font size, and text alignment
 * that matches the application's design system. It's designed to be used as
 * the main heading for page content and provides clear visual hierarchy.
 * 
 * @component
 * @example
 * <PageLabel>Dashboard</PageLabel>
 * <PageLabel>User Profile</PageLabel>
 */
import styled from "@emotion/styled"
import Colors from "./Colors"

const PageLabel = styled.p(({
  color: Colors.labelColor,
  fontSize: "2rem",
  textAlign: "center",
  fontWeight: 700,
  margin: 0,
}))

export default PageLabel