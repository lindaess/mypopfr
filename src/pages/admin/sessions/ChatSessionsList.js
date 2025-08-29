/**
 * ChatSessionsList component displays a comprehensive list of chat sessions for selected users.
 * This component acts as a page component that allows administrators and advisors to view
 * session summaries, sentiment analysis, and other metadata for AI conversation sessions.
 * It supports both regular admin mode and advisor-specific mode with different user access patterns.
 * 
 * The component integrates with the backend API to fetch user data and their associated chat sessions.
 * It provides a hierarchical selection interface where users first select a username, then choose
 * from available sessions. The component displays session analytics including sentiment scores,
 * summaries, and provides navigation to detailed session views. It's part of the administrative
 * session monitoring and quality assurance system.
 */
import React from 'react';
import {Box, Grid, TextField, Typography, Button, Autocomplete, List, ListItem} from "@mui/material";
import NumberFormat from "react-number-format";
import swal from "sweetalert";
import {getAllUsernames, getSingleUser, getAllAdvisorClientsInfo} from '../../../utilityFunctions/WellnessUtil';
import Colors from "../../../components/ui/Colors";
import { loaderAnimation } from '../../../Api';
import { useHistory } from "react-router-dom";

const dateOptions = {
    // weekday: "short",
    day: "numeric",
    month: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
};

/**
 * ChatSessionsList component displays a list of chat sessions for selected users.
 * Allows administrators to view session details and navigate to specific session history.
 * Supports both regular admin mode and advisor-specific mode.
 * 
 * @param {Object} props - Component props
 * @param {Object} props.loginUser - The logged-in user with authentication token
 * @param {string} props.retirementRole - Optional role identifier, affects available functionalities
 * @returns {JSX.Element} The ChatSessionsList component
 */
export default function ChatSessionsList(props) {

    const {loginUser, retirementRole} = props;

    let history = useHistory();

    const [loading, setLoading] = React.useState(false);

    const[usernames, setUsernames] = React.useState(null);
    const[username, setUsername] = React.useState(null);
    const[wellnessUser, setWellnessUser] = React.useState(null);
    const[session, setSession] = React.useState(null);

    React.useEffect(() => {
        /**
         * Initializes the component by loading users when the component mounts.
         */
        const loadInitialValues = async () => {
            await initialValues();
        }
        loadInitialValues();
    }, []);

    /**
     * Fetches users from the server based on the current user's role and permissions.
     * For advisors, this function fetches only their assigned clients; for administrators,
     * it fetches all users in the system. The function manages loading states and provides
     * appropriate error handling for failed API calls.
     * 
     * @async
     * @returns {Promise<void>}
     */
    const initialValues = async () => {
        
        if(retirementRole && retirementRole === "advisor"){
            setLoading(true);
            const response = await getAllAdvisorClientsInfo(loginUser.jwtToken);
            setLoading(false);

            if(!response){
                swal({
                    title: "Error",
                    text: "Failed to get users",
                    icon: "error",
                    button: "OK",
                });
                return;
            }
    
            setUsernames(response);
        }
        else{
            setLoading(true);
            const response = await getAllUsernames(loginUser.jwtToken);
            setLoading(false);

            if(!response){
                swal({
                    title: "Error",
                    text: "Failed to get users",
                    icon: "error",
                    button: "OK",
                });
                return;
            }
    
            setUsernames(response);
        }

    };

    /**
     * Handles the selection of a username from the dropdown menu.
     * When a user is selected, this function updates the component state and triggers
     * the fetching of detailed user information including their chat session history.
     * It serves as the first step in the session selection process.
     * 
     * @async
     * @param {Event} e - The change event object from the autocomplete component
     * @param {Object} value - The selected username object containing user identification
     * @returns {Promise<void>}
     */
    const usernameChange = async (e, value) => {
        if(!value){
            return;
        }

        setUsername(value);

        getlClient(value);
        
    };

    /**
     * Fetches detailed information for a specific user, including their complete chat session history.
     * This function retrieves comprehensive user data and their associated AI conversation sessions.
     * It resets the current session selection when a new user is chosen and manages loading states
     * during the API call.
     * 
     * @async
     * @param {string} value - The username identifier for the user to fetch details for
     * @returns {Promise<void>}
     */
    const getlClient = async (value) => {
        setLoading(true);
        const response = await getSingleUser(value, loginUser.jwtToken);
        setLoading(false);

        if(!response){
            swal({
                title: "Error",
                text: "Failed to get user",
                icon: "error",
                button: "OK",
            });
            return;
        };
        
        setSession(null);
        setWellnessUser(response);
    };

    /**
     * Handles the selection of a specific chat session from the available sessions dropdown.
     * When a session is selected, this function updates the component state to display
     * the session's detailed information including summary, sentiment, and other analytics.
     * 
     * @param {Event} e - The change event object from the autocomplete component
     * @param {Object} value - The selected chat session object containing session metadata
     * @returns {void}
     */
    const sessionChange = (e, value) => {
        if(!value){
            return;
        }

        setSession(value);
    };

    /**
     * Navigates to the detailed view of the selected chat session.
     * This function checks if chat history data is available and then uses React Router
     * to navigate to the session detail page. If no history is found, it displays an
     * informational message to the user.
     * 
     * @returns {void}
     */
    const gotToSessionDetail = () => {

        if(!session.chatSessionData){
            swal({
                title: "Information",
                text: "No chat history found",
                icon: "info",
                button: "OK",
            });
            return;
        }

        console.log(session);
        history.push({
            pathname: "/admin/grace-sessions/detail",
            state: {chatHistory: session.chatSessionData}
        });
        return;
    }

    return (
        <Box sx={{display: "flex", justifyContent: "center", width: "100%", height: "100%"}}>
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    width: "95%",
                    height: "90%",
                    textAlign: "center",
                    marginTop: {xs: "1.3rem", sm: 0},
                }}
            >
                {loading ? loaderAnimation :
                    <Grid container direction="row" spacing={1} sx={{justifyContent: "center"}}>
                        {usernames &&
                            <>
                            <Grid item xs={12} sx={{display: "flex", justifyContent: "center"}}>
                                <Autocomplete
                                    sx={{width: {xs: "90%", sm: "80%", md: "60%"}}}
                                    options={usernames}
                                    getOptionLabel={(option) => option.username}
                                    clearOnEscape
                                    autoComplete = {true}
                                    noOptionsText = {"username not found"}
                                    fullWidth
                                    onChange={usernameChange}
                                    renderInput={(params) => (
                                        <TextField  {...params} label="Username" variant="standard" />
                                    )}
                                />
                            </Grid>
                            {wellnessUser && wellnessUser.chatSessions &&
                                <>
                                <Grid item xs={12} sx={{display: "flex", justifyContent: "center"}}>
                                    <Autocomplete
                                        sx={{width: {xs: "90%", sm: "80%", md: "60%"}}}
                                        options={
                                            [...wellnessUser.chatSessions].sort(
                                            (a, b) => new Date(b.startTime) - new Date(a.startTime)
                                            )
                                        }
                                        getOptionLabel={(option) => `${new Intl.DateTimeFormat('en-US', dateOptions).format(new Date(option.startTime))} - Sentiment: ${option.sentiment ? option.sentiment : "Pending"}`}
                                        clearOnEscape
                                        autoComplete = {true}
                                        noOptionsText = {"Session not found"}
                                        fullWidth
                                        onChange={sessionChange}
                                        renderInput={(params) => (
                                            <TextField  {...params} label="Client's sessions" variant="standard" />
                                        )}
                                    />
                                </Grid>
                                {session &&
                                    <>
                                    <List sx={{width: {xs: "100%", sm: "80%"}, marginTop: {xs: "3rem", sm: "2rem", md: "2rm"}}}>
                                        <ListItem disablePadding divider sx={{marginBottom: "1.5rem"}}>
                                            <Grid container spacing={1}>
                                                <Grid item xs={12} sx={{display: "flex", justifyContent: "start"}}>
                                                    <Typography variant="body2" sx={{fontSize: "12px", color: "grey"}}>Session Summary</Typography>
                                                </Grid>
                                                <Grid item xs={12} sx={{display: "flex", justifyContent: "start"}}>
                                                    <Typography variant="body2">{session.sessionSummary}</Typography>
                                                </Grid>
                                            </Grid>
                                        </ListItem>
                                        <ListItem disablePadding divider sx={{marginBottom: "1.5rem"}}>
                                            <Grid container spacing={1}>
                                                <Grid item xs={12} sx={{display: "flex", justifyContent: "start"}}>
                                                    <Typography variant="body2" sx={{fontSize: "12px", color: "grey"}}>Session Sentiment</Typography>
                                                </Grid>
                                                <Grid item xs={12} sx={{display: "flex", justifyContent: "start"}}>
                                                    <Typography variant="body2">{session.sentiment}</Typography>
                                                </Grid>
                                            </Grid>
                                        </ListItem>
                                        <ListItem disablePadding divider sx={{marginBottom: "1.5rem"}}>
                                            <Grid container spacing={1}>
                                                <Grid item xs={12} sx={{display: "flex", justifyContent: "start"}}>
                                                    <Typography variant="body2" sx={{fontSize: "12px", color: "grey"}}>Sentiment Summary</Typography>
                                                </Grid>
                                                <Grid item xs={12} sx={{display: "flex", justifyContent: "start"}}>
                                                    <Typography variant="body2">{session.sentimentDetail}</Typography>
                                                </Grid>
                                            </Grid>
                                        </ListItem>
                                        <ListItem disablePadding divider sx={{marginBottom: "1.5rem"}}>
                                            <Grid container spacing={1}>
                                                <Grid item xs={12} sx={{display: "flex", justifyContent: "start"}}>
                                                    <Typography variant="body2" sx={{fontSize: "12px", color: "grey"}}>Session Emotion</Typography>
                                                </Grid>
                                                <Grid item xs={12} sx={{display: "flex", justifyContent: "start"}}>
                                                    <Typography variant="body2">{"Coming soon..."}</Typography>
                                                </Grid>
                                            </Grid>
                                        </ListItem> 
                                        <ListItem disablePadding divider sx={{marginBottom: "1.5rem"}}>
                                            <Grid container spacing={1}>
                                                <Grid item xs={12} sx={{display: "flex", justifyContent: "start"}}>
                                                    <Typography variant="body2" sx={{fontSize: "12px", color: "grey"}}>Emotion Summary</Typography>
                                                </Grid>   
                                                <Grid item xs={12} sx={{display: "flex", justifyContent: "start"}}>
                                                    <Typography variant="body2">{"Coming Soon..."}</Typography>
                                                </Grid>
                                            </Grid>
                                        </ListItem>
                                        {!retirementRole &&
                                        <Grid item xs={12}>
                                            <Button onClick={gotToSessionDetail} variant="contained" sx={{backgroundColor: Colors.primary, marginTop: "2rem",}}>
                                                Detail
                                            </Button>
                                        </Grid>
                                        }
                                    </List>
                                    </>
                                }
                                </>
                            }
                            </>
                        }
                    </Grid>
                }
            </Box>
        </Box>
    );
}
