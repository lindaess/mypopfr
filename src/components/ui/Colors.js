/**
 * Centralized color palette configuration for the application.
 * 
 * This utility object defines the complete color scheme used throughout the React
 * application. It provides consistent color values for primary, secondary, and
 * specialized UI elements like buttons, status indicators, and text labels.
 * 
 * The color palette is designed to maintain visual consistency across all components
 * and follows a cohesive design system. Colors are organized by purpose and include
 * both primary brand colors and functional colors for specific UI states.
 * 
 * @constant
 * @example
 * // Usage in components
 * backgroundColor: Colors.primary
 * color: Colors.button1
 */
const Colors = {
  // primary: "#34f2c6", //wupo's color
  // primary: "#0F3876", //Dark blue 0F3876
  // primary: "#14549C", // Azul BBVA
  primary: "#5F3DC4", // purple
  secondary: "#5F3DC4", // purple
  third: "#E2062C", // cool red
  hover: "#021B79",

  fourth: "#C28100", // wupo
  fifth: "#C7C4C4", // Grey
  credit: "#6DD47E", //wupo Green
  debit: "#ff003f", // wupo red
  labelColor: "#333",  // Dark grey
  button1: "#c7357c", //pink
  button2: "#6DD47E", // green
  button3: "#FFD55A" // yellow
}

export default Colors