/**
 * Flexible container component for layout management.
 * 
 * This styled component provides a flexible container that grows to fill available
 * space in its parent container. It uses flexbox layout to ensure proper spacing
 * and alignment of child elements within the layout structure.
 * 
 * The component is designed to be used as a wrapper for main content areas,
 * providing consistent spacing and layout behavior across different sections
 * of the application. It automatically adjusts its size based on available space.
 * 
 * @component
 * @example
 * <Container>
 *   <div>Content goes here</div>
 * </Container>
 */
import styled from "@emotion/styled"

const Container = styled.div(() => ({
  display: "flex",
  flexGrow: 1,
}))

export default Container
