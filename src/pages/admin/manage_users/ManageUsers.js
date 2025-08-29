/**
 * ManageUsers component provides a comprehensive interface for administrators to search, view, and manage users.
 * This component acts as a page component that allows administrators to perform various user management
 * operations including blocking/unblocking users, editing user information, and deleting user accounts.
 * 
 * The component integrates with the backend API to fetch user data and perform administrative actions.
 * It provides a search interface through an autocomplete dropdown and displays user details in a
 * structured format. The component includes proper error handling, loading states, and confirmation
 * dialogs for destructive actions. It's a central part of the user administration system.
 */
import React from 'react';
import {Box, Grid, TextField, Typography, Button, Autocomplete, List, ListItem, Dialog, ListItemButton, Avatar} from "@mui/material";
import swal from "sweetalert";
import {getAllUsernames, getSingleUser, handleBlockUser, deleteWellnessUser} from '../../../utilityFunctions/WellnessUtil';
import Colors from "../../../components/ui/Colors";
import { loaderAnimation } from '../../../Api';
import BlockIcon from '@mui/icons-material/Block';
import ChangeCircleIcon from '@mui/icons-material/ChangeCircle';
import HighlightOffIcon from '@mui/icons-material/HighlightOff';
import { useHistory } from "react-router-dom";

/**
 * ManageUsers component provides an interface for administrators to search, view, and manage users.
 * Allows for actions such as blocking/unblocking, editing user info, and deleting users.
 * 
 * @param {Object} props - Component props
 * @param {Object} props.loginUser - The logged-in admin user with authentication token
 * @returns {JSX.Element} The ManageUsers component
 */
export default function ManageUsers(props) {

    const {loginUser} = props;

    let history = useHistory();

    const [loading, setLoading] = React.useState(false);

    const[usernames, setUsernames] = React.useState(null);
    const[username, setUsername] = React.useState(null);
    const[wellnessUser, setWellnessUser] = React.useState(null);

    React.useEffect(() => {
        /**
         * Initializes the component by loading all usernames when the component mounts.
         */
        const loadInitialValues = async () => {
            await initialValues();
        }
        loadInitialValues();
    }, []);

    /**
     * Fetches all usernames from the server and populates the user selection dropdown.
     * This function is called during component initialization to load the list of available
     * users for selection. It manages loading states and displays error messages if the
     * API call fails.
     * 
     * @async
     * @returns {Promise<void>}
     */
    const initialValues = async () => {
        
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

    };

    /**
     * Handles the selection of a username from the dropdown menu.
     * When a user is selected, this function updates the component state and triggers
     * the fetching of detailed user information. It serves as the entry point for
     * user-specific operations.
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
     * Fetches detailed information for a specific user, including their account status and
     * other profile details. This function retrieves comprehensive user data that is needed
     * for administrative actions and displays it in the user details section.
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
        
        
        setWellnessUser(response);
    };

    React.useEffect(() => {
        if(wellnessUser){
            openActionBox();
        }else{
            closeActionBox();
        }
    }, [wellnessUser]);

    const[actionBox, setActionBox] = React.useState(false);

    /**
     * Opens the action dialog box that contains user management options.
     * This function controls the visibility of the modal dialog that displays
     * available administrative actions for the selected user.
     * 
     * @returns {void}
     */
    const openActionBox = () => {
        setActionBox(true);
    };

    /**
     * Closes the action dialog box that contains user management options.
     * This function hides the modal dialog and prevents user interaction with
     * administrative actions.
     * 
     * @returns {void}
     */
    const closeActionBox = () => {
        setActionBox(false);
    };

    /**
     * Toggles the block status of the selected user account.
     * This function sends a request to the backend to either block or unblock
     * the selected user. It updates the local state with the response and
     * provides user feedback through success/error messages.
     * 
     * @async
     * @returns {Promise<void>}
     */
    const blockUser = async () => {

        setLoading(true);
        const response = await handleBlockUser({username: username}, loginUser.jwtToken);
        setLoading(false);

        if(!response){
            swal({
                title: "Error",
                text: "Failed to block user",
                icon: "error",
                button: "OK",
            });
            return;
        }

        setWellnessUser(response);

        swal({
            title: "Success",
            text: "User blocked",
            icon: "success",
            button: "OK",
        });

    };

    /**
     * Navigates to the user information change page with the selected user's data.
     * This function uses React Router to navigate to the user editing interface,
     * passing the current user information through navigation state for editing.
     * 
     * @returns {void}
     */
    const goToChangeUser = () => {
        history.push({
            pathname: '/admin/change_user_info',
            state: {user: wellnessUser}
        });
    };

    /**
     * Deletes the selected user from the system permanently.
     * This function sends a deletion request to the backend and handles the response
     * appropriately. On success, it refreshes the user list and provides confirmation
     * feedback. This is a destructive action that requires careful consideration.
     * 
     * @async
     * @returns {Promise<void>}
     */
    const deleteUser = async () => {


            
        setLoading(true);
        const response = await deleteWellnessUser(username, loginUser.jwtToken);
        setLoading(false);

        if(!response){
            swal({
                title: "Error",
                text: "Failed to delete user",
                icon: "error",
                button: "OK",
            });
            return;
        }

        swal({
            title: "Success",
            text: "User deleted",
            icon: "success",
            button: "OK",
        });

        initialValues();

    };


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
                    <>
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
                            </>
                        }
                    </Grid>

                    <Dialog open={actionBox} onClose={closeActionBox}
                        sx={{
                            "& .MuiDialog-container": {
                                "& .MuiPaper-root": {
                                    width: {xs: "80%", sm: "40%", md: "30%"},
                                    padding: "1.5rem", // Add padding to the dialog
                                    borderRadius: "16px", // Softer corners
                                },
                            },
                        }}
                        >
                            <List sx={{width: "100%",}}>
                                <ListItem disablePadding sx={{marginBottom: "0.3rem", marginTop: "0.3rem"}}>
                                    <ListItemButton  onClick={blockUser}>
                                        <Grid container>
                                            <Grid item xs={2} sm={2} md={2} sx={{display: "flex", justifyContent: "center", alignItems: "center"}}>
                                                <Avatar sx={{ backgroundColor: Colors.primary, width: "3rem", height: "3rem" }}>
                                                    <BlockIcon sx={{ fontSize: "1.5remrem", color: "white" }} />
                                                </Avatar>
                                            </Grid>
                                            <Grid item xs={9} sm={9} md={9} sx={{display: "flex", justifyContent: "start", alignItems: "center"}}>
                                                <Typography variant="h6" sx={{ml:{xs: "0.8rem", sm: "1rem"}}}>{"Block Or Unblock"}</Typography>
                                            </Grid>
                                        </Grid>
                                    </ListItemButton>
                                </ListItem>
                                <ListItem disablePadding sx={{marginBottom: "0.3rem", marginTop: "0.3rem"}}>
                                    <ListItemButton  onClick={goToChangeUser}>
                                        <Grid container>
                                            <Grid item xs={2} sm={2} md={2} sx={{display: "flex", justifyContent: "center", alignItems: "center"}}>
                                                <Avatar sx={{ backgroundColor: Colors.primary, width: "3rem", height: "3rem" }}>
                                                    <ChangeCircleIcon sx={{ fontSize: "1.5remrem", color: "white" }} />
                                                </Avatar>
                                            </Grid>
                                            <Grid item xs={9} sm={9} md={9} sx={{display: "flex", justifyContent: "start", alignItems: "center"}}>
                                                <Typography variant="h6" sx={{ml:{xs: "0.8rem", sm: "1rem"}}}>{"Change Info"}</Typography>
                                            </Grid>
                                        </Grid>
                                    </ListItemButton>
                                </ListItem>
                                <ListItem disablePadding sx={{marginBottom: "0.3rem", marginTop: "0.3rem"}}>
                                    <ListItemButton  onClick={deleteUser}>
                                        <Grid container>
                                            <Grid item xs={2} sm={2} md={2} sx={{display: "flex", justifyContent: "center", alignItems: "center"}}>
                                                <Avatar sx={{ backgroundColor: Colors.primary, width: "3rem", height: "3rem" }}>
                                                    <HighlightOffIcon sx={{ fontSize: "1.5remrem", color: "white" }} />
                                                </Avatar>
                                            </Grid>
                                            <Grid item xs={9} sm={9} md={9} sx={{display: "flex", justifyContent: "start", alignItems: "center"}}>
                                                <Typography variant="h6" sx={{ml:{xs: "0.8rem", sm: "1rem"}}}>{"Delete User"}</Typography>
                                            </Grid>
                                        </Grid>
                                    </ListItemButton>
                                </ListItem>
                            </List>
                        </Dialog>
                    </>
                    
                }
            </Box>
        </Box>
    )
}
