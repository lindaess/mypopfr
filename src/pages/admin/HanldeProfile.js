/**
 * HanldeProfile component serves as the main navigation and profile management interface for users.
 * This component acts as a page component that provides role-based navigation options through a sidebar drawer.
 * It dynamically renders different navigation menus based on user roles (USER, ADMIN) and handles
 * navigation to various sections of the application including project management, user administration,
 * and system configuration.
 * 
 * The component integrates with the authentication system to determine user permissions and
 * renders appropriate navigation options. It uses Material-UI components for the responsive
 * drawer interface and provides both desktop and mobile navigation experiences.
 */
import React, {useEffect} from 'react'
import {Grid, Drawer, List, ListItem, ListItemButton, ListItemText, 
    IconButton, Box} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import ExpandLess from '@mui/icons-material/ExpandLess';
import ExpandMore from '@mui/icons-material/ExpandMore';
import Collapse from '@mui/material/Collapse';
import { useTranslation } from 'react-i18next';
import {setUxLanguage, setUserLanguage} from "../../utilityFunctions/AuthUtil";
import swal from "sweetalert";
import CustomLoader from "../../components/CustomLoader";
import { useHistory } from "react-router-dom";


  
let openLanguage=false;
let openStructure=false;
let openConfigGrace=false;
let openGraceSessions=false;
let openAdvisorClients=false;
let openManageClients=false;
  
export default function HanldeProfile(props) {
    const {loginUser} = props

    let history = useHistory();

    const [loading, setLoading] = React.useState(false);

    const { t, i18n } = useTranslation();

    const [mainRole, setMainRole] = React.useState(null);

    useEffect(() => {
        
        handleAdmin();
    }, []);

    /**
     * Manages the change of user interface language and updates the backend with the selected language preference.
     * This function integrates with the i18n system to change the current language and persists the selection
     * to the user's profile in the backend system.
     * 
     * @param {string} selectedLanguage - The language code to switch to (e.g., 'en', 'es')
     * @returns {Promise<void>}
     */
    const handleLanguageChange = async (selectedLanguage) => {
        i18n.changeLanguage(selectedLanguage);
        
        const UserLanguage={
            language: selectedLanguage
        }
        const langResponse = await setUxLanguage(UserLanguage, loginUser.jwtToken);
    };

    /**
     * Updates the user's language preference in the backend system.
     * Similar to handleLanguageChange but specifically updates the user's stored language preference
     * rather than just the current session language.
     * 
     * @param {string} selectedLanguage - The language code to set as user preference
     * @returns {Promise<void>}
     */
    const handleUserLanguageChange = async (selectedLanguage) => {
        i18n.changeLanguage(selectedLanguage);

        const UserLanguage={
            language: selectedLanguage
        }
        const langResponse = await setUserLanguage(UserLanguage, loginUser.jwtToken);

    };


    /**
     * Initializes the admin profile by determining the user's primary role and generating
     * the appropriate navigation menu. This function analyzes the user's roles array and
     * sets up the main navigation options based on their highest authority level.
     * 
     * @returns {void}
     */
    const handleAdmin = () => {

        if(loginUser.roles && !(Object.keys(loginUser.roles).length === 0 && loginUser.roles.constructor === Object)){
            
            profileOptionsDrawer(loginUser.roles[0]);
            setMainRole(loginUser.roles[0].authority);
        }

    };
    
    const[profileOptions, setProfileOptions] = React.useState("");

    /**
     * Dynamically generates the profile options navigation menu based on user role.
     * Creates a structured list of navigation items that vary depending on whether the user
     * is a regular USER or an ADMIN. For users, it shows project-related navigation;
     * for admins, it shows user management and system configuration options.
     * 
     * @param {Object} userAuth - The user's authentication object containing role information
     * @returns {void}
     */
    const profileOptionsDrawer = (userAuth) => {

        const userProfile = userAuth.authority;
        console.log("userProfile: ", userProfile);
        setProfileOptions(
            <List sx={{width: "100%"}}>
                {userProfile && userProfile==="USER" &&
                    <>
                        <ListItem disablePadding>
                            <ListItemButton onClick={goToCreateProject} sx={{justifyContent: "center"}}>
                                <ListItemText primary="Projects" primaryTypographyProps={{variant: "body1", color: "GrayText"}}/>
                            </ListItemButton>
                        </ListItem>
                        <ListItem disablePadding>
                            <ListItemButton onClick={goToProjectObjectives} sx={{justifyContent: "center"}}>
                                <ListItemText primary="Project Objectives" primaryTypographyProps={{variant: "body1", color: "GrayText"}}/>
                            </ListItemButton>
                        </ListItem>
                        <ListItem disablePadding>
                            <ListItemButton onClick={goToProjectBudgets} sx={{justifyContent: "center"}}>
                                <ListItemText primary="Project Budgets" primaryTypographyProps={{variant: "body1", color: "GrayText"}}/>
                            </ListItemButton>
                        </ListItem>
                        <ListItem disablePadding>
                            <ListItemButton onClick={goToProjectAssessments} sx={{justifyContent: "center"}}>
                                <ListItemText primary="Project Assessments" primaryTypographyProps={{variant: "body1", color: "GrayText"}}/>
                            </ListItemButton>
                        </ListItem>
                        <ListItem disablePadding>
                            <ListItemButton onClick={goToAdvisorAgent} sx={{justifyContent: "center"}}>
                                <ListItemText primary="Project Advisor Agent" primaryTypographyProps={{variant: "body1", color: "GrayText"}}/>
                            </ListItemButton>
                        </ListItem>
                    </>
                }
                {userProfile && userProfile==="ADMIN" &&
                    <>
                        <ListItem disablePadding>
                            <ListItemButton onClick={handleExpandMangeClients} sx={{justifyContent: "center"}}>
                                <Grid container direction="column">
                                    <Grid item xs={12} sm={12} md={12} lg={12} sx={{display: "flex", flexDirection: "row"}}>
                                        <ListItemText primary="Manage Users" primaryTypographyProps={{variant: "body1"}}/>
                                        {openManageClients ? <ExpandLess /> : <ExpandMore />}
                                    </Grid>
                                    <Grid item xs={12} sm={12} md={12} lg={12}>
                                        <Collapse in={openManageClients} timeout="auto">
                                            <ListItem disablePadding>
                                                <ListItemButton onClick={gotoManageClients} sx={{justifyContent: "center"}}>
                                                    <ListItemText primary="Manage USers" primaryTypographyProps={{variant: "body2"}}/>
                                                </ListItemButton>
                                            </ListItem>
                                            <ListItem disablePadding>
                                                <ListItemButton onClick={goToConsumers} sx={{justifyContent: "center"}}>
                                                    <ListItemText primary="Users List" primaryTypographyProps={{variant: "body2"}}/>
                                                </ListItemButton>
                                            </ListItem>
                                        </Collapse>
                                    </Grid>
                                </Grid>
                            </ListItemButton>
                        </ListItem>
                        <ListItem disablePadding>
                            <ListItemButton onClick={handleExpandGrace} sx={{justifyContent: "center"}}>
                                <Grid container direction="column">
                                    <Grid item xs={12} sm={12} md={12} lg={12} sx={{display: "flex", flexDirection: "row"}}>
                                        <ListItemText primary="Manage Prompts" primaryTypographyProps={{variant: "body1"}}/>
                                        {openConfigGrace ? <ExpandLess /> : <ExpandMore />}
                                    </Grid>
                                    <Grid item xs={12} sm={12} md={12} lg={12}>
                                        <Collapse in={openConfigGrace} timeout="auto">
                                            <ListItem disablePadding>
                                                <ListItemButton onClick={gotoManagePrompts} sx={{justifyContent: "center"}}>
                                                    <ListItemText primary="System prompts" primaryTypographyProps={{variant: "body2"}}/>
                                                </ListItemButton>
                                            </ListItem>
                                        </Collapse>
                                    </Grid>
                                </Grid>
                            </ListItemButton>
                        </ListItem>
                    </>
                }
                
            </List>
        );
    };
    
    /**
     * Toggles the expansion state of the structure management section in the navigation menu.
     * Updates the global state variable and regenerates the navigation menu to reflect
     * the new expanded/collapsed state.
     * 
     * @returns {void}
     */
    const handleExpandStructure = () => {
        openStructure=!openStructure;
        handleAdmin(); 
    };

    /**
     * Toggles the expansion state of the language settings section in the navigation menu.
     * Updates the global state variable and regenerates the navigation menu to reflect
     * the new expanded/collapsed state.
     * 
     * @returns {void}
     */
    const handleExpandLanguage = () => {
        openLanguage=!openLanguage;
        handleAdmin(); 
    };

    /**
     * Toggles the expansion state of the advisor clients section in the navigation menu.
     * Updates the global state variable and regenerates the navigation menu to reflect
     * the new expanded/collapsed state.
     * 
     * @returns {void}
     */
    const  handleExpandAdvisorClients = () => {
        openAdvisorClients=!openAdvisorClients;
        handleAdmin(); 
    };

    /**
     * Toggles the expansion state of the Grace system configuration section in the navigation menu.
     * Updates the global state variable and regenerates the navigation menu to reflect
     * the new expanded/collapsed state.
     * 
     * @returns {void}
     */
    const handleExpandGrace = () => {
        openConfigGrace=!openConfigGrace;
        handleAdmin();
    };

    /**
     * Toggles the expansion state of the Grace sessions section in the navigation menu.
     * Updates the global state variable and regenerates the navigation menu to reflect
     * the new expanded/collapsed state.
     * 
     * @returns {void}
     */
    const handleExpandSessions = () => {
        openGraceSessions=!openGraceSessions;
        handleAdmin();
    };

    /**
     * Toggles the expansion state of the manage clients section in the navigation menu.
     * Updates the global state variable and regenerates the navigation menu to reflect
     * the new expanded/collapsed state.
     * 
     * @returns {void}
     */
    const handleExpandMangeClients = () => {
        openManageClients=!openManageClients;
        handleAdmin();
    };

    /**
     * Navigates to the Grace AI system interface for consumer interactions.
     * Routes the user to the AI Grace system with a specific reference identifier
     * for tracking the navigation source.
     * 
     * @returns {void}
     */
    const goToGrace = () =>{
        history.push({
            pathname: "/consumer/ai-grace",
            state:{
                reference: "grace_system_initial",
            }
        });
    };

    /**
     * Navigates to the project creation interface.
     * Routes the user to the project creation page where they can set up new projects.
     * 
     * @returns {void}
     */
    const goToCreateProject = () =>{
        history.push({pathname: "/projectadvisor/create_project"});
    };

    /**
     * Navigates to the project objectives management interface.
     * Routes the user to the page where they can view and manage project objectives.
     * 
     * @returns {void}
     */
    const goToProjectObjectives = () =>{
        history.push({pathname: "/projectadvisor/objectives"});
    };

    /**
     * Navigates to the project budgets management interface.
     * Routes the user to the page where they can view and manage project budgets.
     * 
     * @returns {void}
     */
    const goToProjectBudgets = () =>{
        history.push({pathname: "/projectadvisor/budgets"});
    };

    /**
     * Navigates to the project assessments interface.
     * Routes the user to the page where they can view and manage project assessments.
     * 
     * @returns {void}
     */
    const goToProjectAssessments = () =>{
        history.push({pathname: "/projectadvisor/strategy/project-assessments"});
    };

    /**
     * Navigates to the project advisor agent interface.
     * Routes the user to the LLM chat interface where they can interact with the AI advisor.
     * 
     * @returns {void}
     */
    const goToAdvisorAgent = () =>{
        history.push({pathname: "/projectadvisor/llm_chat"});
    };

    /**
     * Navigates to the consumer information and questions interface.
     * Routes the user to the page where they can answer questions and provide personal information.
     * 
     * @returns {void}
     */
    const goToConsumerInfo = () =>{
        history.push({pathname: "/consumer/questions_options"});
    };

    /**
     * Navigates to the consumer goals management interface.
     * Routes the user to the page where they can set and manage their personal goals.
     * 
     * @returns {void}
     */
    const goToConsumerGoals = () =>{
        history.push({pathname: "/consumer/goals"});
    };

    /**
     * Navigates to the retirement plan dashboard.
     * Routes the user to the main retirement planning interface.
     * 
     * @returns {void}
     */
    const GoToConsumerPlan = () =>{
        history.push({pathname: "/retirement_plan/dashboard"});
    };

    /**
     * Navigates to the advisor profile management interface.
     * Routes the user to the page where they can manage their advisor profile information.
     * 
     * @returns {void}
     */
    const goToAdvisorProf = () =>{
        history.push({pathname: "/advisor/profile"});
    };

    /**
     * Navigates to the advisor clients dashboard.
     * Routes the user to the interface where advisors can view and manage their client relationships.
     * 
     * @returns {void}
     */
    const goToAdvisorClientsDashboard = () =>{
        history.push({pathname: "/advisors/client_dashboard"});
    };

    /**
     * Navigates to the advisor clients sessions interface.
     * Routes the user to the page where advisors can view their clients' session history.
     * 
     * @returns {void}
     */
    const goToAdvisorClientsSessions = () =>{
        history.push({pathname: "/advisors/clients_sessions"});
    };

    /**
     * Navigates to the advisor client plan creation interface.
     * Routes the user to the page where advisors can create retirement plans for their clients.
     * 
     * @returns {void}
     */
    const goToAdvisorClientForm = () =>{
        history.push({pathname: "/advisors/client_plan"});
        // history.push({pathname: "/consumer/manual_plan"});
    };

    /**
     * Navigates to the new client creation interface for advisors.
     * Routes the user to the page where advisors can add new clients to their portfolio.
     * 
     * @returns {void}
     */
    const goToAdvisorNewClient = () =>{
        history.push({pathname: "/advisors/new_client"});
    };

    /**
     * Navigates to the admin clients dashboard.
     * Routes the user to the interface where administrators can view and manage all clients.
     * 
     * @returns {void}
     */
    const goToAdminClientsDashboard = () =>{
        history.push({pathname: "/admin/clients_dashboard"});
    };

    /**
     * Navigates to the consumers report interface.
     * Routes the user to the page where administrators can view reports about consumer users.
     * 
     * @returns {void}
     */
    const goToConsumers = () =>{
        history.push({pathname: "/admin/reports_consumers"});
    };

    /**
     * Navigates to the advisors report interface.
     * Routes the user to the page where administrators can view reports about advisor users.
     * 
     * @returns {void}
     */
    const goToAdvisors = () =>{
        history.push({pathname: "/admin/reports_advisors"});
    };

    /**
     * Navigates to the new topic creation interface for wellness structure management.
     * Routes the user to the page where administrators can create new wellness topics.
     * 
     * @returns {void}
     */
    const gotoNewTopic = () =>{
        history.push({pathname: "/admin/wellness_structure/new_topic"});
    };

    /**
     * Navigates to the new attribute creation interface for wellness structure management.
     * Routes the user to the page where administrators can create new wellness attributes.
     * 
     * @returns {void}
     */
    const gotoNewAttribute = () =>{
        history.push({pathname: "/admin/wellness_structure/new_attribute"});
    };

    /**
     * Navigates to the new answer creation interface for wellness structure management.
     * Routes the user to the page where administrators can create new wellness answers.
     * 
     * @returns {void}
     */
    const gotoNewAnswer = () =>{
        history.push({pathname: "/admin/wellness_structure/new_answer"});
    };

    /**
     * Navigates to the topic modification interface for wellness structure management.
     * Routes the user to the page where administrators can modify existing wellness topics.
     * 
     * @returns {void}
     */
    const gotoChangeTopics = () =>{
        history.push({pathname: "/admin/wellness_structure/change_topics"});
    };

    /**
     * Navigates to the attribute modification interface for wellness structure management.
     * Routes the user to the page where administrators can modify existing wellness attributes.
     * 
     * @returns {void}
     */
    const gotoChangeAttributes = () =>{
        history.push({pathname: "/admin/wellness_structure/change_attributes"});
    };

    /**
     * Navigates to the answer modification interface for wellness structure management.
     * Routes the user to the page where administrators can modify existing wellness answers.
     * 
     * @returns {void}
     */
    const gotoChangeAnswers = () =>{
        history.push({pathname: "/admin/wellness_structure/change_answers"});
    };

    /**
     * Navigates to the system prompts management interface.
     * Routes the user to the page where administrators can manage AI system prompts.
     * 
     * @returns {void}
     */
    const gotoManagePrompts = () =>{
        history.push({pathname: "/admin/grace_system_prompts"});
    };

    /**
     * Navigates to the Grace sessions list interface.
     * Routes the user to the page where administrators can view all AI chat sessions.
     * 
     * @returns {void}
     */
    const gotoSessionsList = () =>{
        history.push({pathname: "/admin/grace_sessions"});
    };

    /**
     * Navigates to the user management interface.
     * Routes the user to the page where administrators can manage user accounts.
     * 
     * @returns {void}
     */
    const gotoManageClients = () =>{
        history.push({pathname: "/admin/manage_users"});
    };
    
    /**
     * Shows a "coming soon" message for the meeting recording feature.
     * Displays a sweet alert informing users that this feature is not yet available.
     * 
     * @returns {void}
     */
    const goToRecordMeeting = () =>{
        swal({
            title: t("HandleProfile.comingSoon"),
            icon: "info",
            button: "OK",
        });
        // history.push({pathname: "/consumer/speech_to_text"});
        // return;
    };


    /**
     * Shows a "coming soon" message for the settings feature.
     * Displays a sweet alert informing users that this feature is not yet available.
     * 
     * @returns {void}
     */
    const goToSettings = () =>{
        swal({
            title: t("HandleProfile.comingSoon"),
            icon: "info",
            button: "OK",
        });
        return;
    };

    /**
     * Shows a "coming soon" message for the help feature.
     * Displays a sweet alert informing users that this feature is not yet available.
     * 
     * @returns {void}
     */
    const goToHelp = () =>{
        swal({
            title: t("HandleProfile.comingSoon"),
            icon: "info",
            button: "OK",
        });
        return;
    };

    /**
     * Logs the user out and redirects to the home page.
     * Clears the current session and returns the user to the application's main entry point.
     * 
     * @returns {void}
     */
    const goToExit = () =>{
        history.push({pathname: "/"});
        return;
    };

    const [mobileOpen, setMobileOpen] = React.useState(false);

    /**
     * Toggles the mobile navigation drawer open/closed state.
     * Updates the mobileOpen state to control the visibility of the mobile navigation menu.
     * 
     * @returns {void}
     */
    const handleDrawerToggle = () => {
      setMobileOpen(!mobileOpen);
    };

    return (
        <React.Fragment>
          {loading ? <CustomLoader /> :
              <>
                  <Box display={{ xs: "flex", sm: "flex", md: "none", lg: "none"}} style={{justifyContent: {xs: "end", sm: "center"}, width: "100%"}}>
                      <IconButton
                          color="inherit"
                          //   edge="start"
                          onClick={handleDrawerToggle}
                          sx={{ mr: 2, display: { sm: 'flex',  md: "none"} }}
                          size="large">
                          <MenuIcon />
                      </IconButton>
                  </Box>
                  <Drawer
                      // container={container}
                      variant="temporary"
                      open={mobileOpen}
                      onClose={handleDrawerToggle}
                      ModalProps={{
                          keepMounted: true, // Better open performance on mobile.
                      }}
                      sx={{
                          display: { xs: 'block', sm: 'block', md: "none" },
                          '& .MuiDrawer-paper': { boxSizing: 'border-box'},
                      }}
                      PaperProps={{
                          sx:{
                              marginTop: "5rem",
                              width: {sx: "50%", sm: "35%"},
                          }
                      }}
                      >
                      <Grid container sx= {{width: "50%"}}>
                          <Grid item xs={12}>
                              {profileOptions}
                          </Grid>
                          {mainRole && mainRole==="USER" &&
                              <>
                                  <Grid item xs={12} sx={{display: "flex", justifyContent: "center", marginTop: "2rem"}}>
                                      <List sx={{width: "100%"}}>
                                          <ListItem disablePadding>
                                              <ListItemButton onClick={goToSettings} sx={{justifyContent: "center"}}>
                                                  <ListItemText 
                                                      primary="Settings" 
                                                      primaryTypographyProps={{
                                                          variant: "body2",
                                                          align: "center"
                                                      }}
                                                  />
                                              </ListItemButton>
                                          </ListItem>
                                          <ListItem disablePadding>
                                              <ListItemButton onClick={goToHelp} sx={{justifyContent: "center"}}>
                                                  <ListItemText 
                                                      primary="Help" 
                                                      primaryTypographyProps={{
                                                          variant: "body2",
                                                          align: "center"
                                                      }}
                                                  />
                                              </ListItemButton>
                                          </ListItem>
                                      </List>
                                  </Grid>
                              </>
                          }
                      </Grid>
                  </Drawer>
                  <Box style={{marginTop: "5rem"}}>
                      <Drawer
                          variant="permanent"
                          sx={{
                              display: { xs: 'none', sm: 'none', md: 'flex'},
                              '& .MuiDrawer-paper': { boxSizing: 'border-box'}
                          }}
                          PaperProps={{
                              sx:{marginTop: "5rem",width: "20%",}
                          }}
                          open
                          >
                          <Grid container>
                              <Grid item xs={12}>
                                  {profileOptions}
                              </Grid>
                              {mainRole && mainRole==="USER" &&
                              <>
                                {/* <Grid item xs={12} sx={{marginTop: "2rem"}}>
                                    <List sx={{width: "100%"}}>
                                        <ListItem disablePadding>
                                            <ListItemButton onClick={goToSettings} sx={{justifyContent: "center"}}>
                                                <ListItemText 
                                                    primary="Settings" 
                                                    primaryTypographyProps={{
                                                        variant: "body2",
                                                        align: "center"
                                                    }}
                                                />
                                            </ListItemButton>
                                        </ListItem>
                                        <ListItem disablePadding>
                                            <ListItemButton onClick={goToHelp} sx={{justifyContent: "center"}}>
                                                <ListItemText 
                                                    primary="Help" 
                                                    primaryTypographyProps={{
                                                        variant: "body2",
                                                        align: "center"
                                                    }}
                                                />
                                            </ListItemButton>
                                        </ListItem>
                                    </List>
                                </Grid> */}
                              </>
                              }
                          </Grid>
                      </Drawer>
                  </Box>
              </>                    
          }
  
         </React.Fragment>
    );
}
