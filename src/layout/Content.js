/**
 * Centered content layout component with configurable width constraints.
 * 
 * This styled component provides a centered content area with flexible width
 * management. It centers content both horizontally and vertically, with optional
 * maximum width constraints to ensure optimal readability on larger screens.
 * 
 * The component uses flexbox layout to distribute content evenly and provides
 * consistent padding and spacing. It's designed for main content areas where
 * content should be centered and have controlled maximum width for better
 * user experience across different screen sizes.
 * 
 * @component
 * @param {Object} props - Component props
 * @param {string} [props.maxWidth] - Maximum width constraint for the content area
 * @example
 * <Content maxWidth="800px">
 *   <h1>Page Title</h1>
 *   <p>Page content goes here</p>
 * </Content>
 */
import styled from "@emotion/styled"


const Content = styled.div(props=>({
  width: "100%",
  maxWidth: props.maxWidth ? props.maxWidth : "100%",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  // padding: "20px 25px",
  paddingTop: "1rem",
  paddingBottom: "1rem",
  justifyContent: "space-evenly",
}))

export default Content