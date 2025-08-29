/**
 * Form-specific content layout component with optimized spacing and width.
 * 
 * This styled component is specifically designed for form layouts, providing
 * a centered content area with a fixed maximum width optimized for form
 * readability and user interaction. It ensures forms are properly centered
 * and have consistent spacing for optimal user experience.
 * 
 * The component uses a fixed maximum width of 615px, which is optimized
 * for form layouts to prevent lines from becoming too long and maintain
 * good readability. It provides consistent padding and vertical spacing
 * that works well with form elements and their labels.
 * 
 * @component
 * @example
 * <ContentForm>
 *   <form>
 *     <input type="text" placeholder="Enter your name" />
 *     <button type="submit">Submit</button>
 *   </form>
 * </ContentForm>
 */
import styled from "@emotion/styled"


const ContentForm = styled.div(({
  width: "100%",
  maxWidth: "615px",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  padding: "20px 25px",
  justifyContent: "space-evenly",
}))

export default ContentForm