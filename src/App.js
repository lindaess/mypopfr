/**
 * App.js - Main Application Component and Configuration
 * 
 * This is the main application component that serves as the root of the React application.
 * It sets up the Material-UI theme provider, localization provider for date handling,
 * and renders the main authentication component. The component also includes styled
 * components for viewport management and theme configuration for consistent UI styling.
 * 
 * Role: Main application component and configuration root
 * Architecture: Theme provider wrapper with styled components and routing setup
 * Dependencies: Material-UI theme system, date localization, styled components, and authentication
 */

import React from "react";
import styled from "@emotion/styled";
import Auth from "./auth/Auth";
import { ThemeProvider, StyledEngineProvider, createTheme } from "@mui/material/styles";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import "./App.css";

/**
 * Styled viewport container component
 * Provides flexible layout container with full dimensions and white background
 * @type {React.Component} Styled div component for main application layout
 */
const ViewPortStyle = styled.div(() => ({
  display: "flex",
  flex: 1,
  flexDirection: "column",
  height: "100%",
  width: "100%",
  backgroundColor: "white",
  // alignItems: "center"
}));

/*Stylesheet*/
// const THEME = createTheme(adaptV4Theme({
//   typography: {
//     fontFamily: "Montserrat",
    
//   },
// }));

/**
 * Primary Material-UI theme configuration
 * Sets up the main theme with Montserrat font family for consistent typography
 * @type {Object} Material-UI theme object with typography configuration
 */
const THEME = createTheme({
  typography: {
    fontFamily: "Montserrat",
    
  },
});

/**
 * Secondary theme configuration for specific use cases
 * Alternative theme with Montserrat font family
 * @type {Object} Material-UI theme object with typography configuration
 */
const myTheme = createTheme({
  typography: {
    fontFamily: "Montserrat",
    
  },
});

/**
 * Experimental theme configuration with responsive typography
 * Demonstrates responsive font sizing for different breakpoints
 * @type {Object} Material-UI theme object with responsive typography
 */
const theme2 = createTheme();

theme2.typography.h5 = {
  fontSize: '10rem',
  '@media (min-width:600px)': {
    fontSize: '1.5rem',
  },
  [theme2.breakpoints.up('md')]: {
    fontSize: '10rem',
  },
};

/**
 * Main application component
 * Renders the application with theme providers, localization, and authentication
 * @returns {JSX.Element} The main application component with all providers and routing
 */
const App = () => {
  return (
    <StyledEngineProvider injectFirst>
      <ThemeProvider theme={THEME}>
        <LocalizationProvider dateAdapter={AdapterDayjs}>
          <ViewPortStyle>
            <Auth />
          </ViewPortStyle>
        </LocalizationProvider>
      </ThemeProvider>
    </StyledEngineProvider>
  );
};

export default App;
