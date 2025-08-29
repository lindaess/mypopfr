/**
 * ManageSystemPrompts component provides an administrative interface for viewing and modifying
 * AI system prompts used throughout the application. This component acts as a page component
 * that allows administrators to select existing system prompts from a dropdown and edit their
 * content through a text area interface.
 * 
 * The component integrates with the backend API to fetch all available system prompts and
 * submit updates. It provides a user-friendly interface for prompt management and includes
 * proper error handling and success feedback. The component is part of the admin LLM management
 * system and helps maintain the quality and consistency of AI interactions.
 */
import React from 'react';
import {Box, Grid, TextField, Typography, Button, Autocomplete} from "@mui/material";
import swal from "sweetalert";
import {getAllSystemPrompts, updateSystemPrompts} from '../../../utilityFunctions/WellnessUtil';
import Colors from "../../../components/ui/Colors";
import { loaderAnimation } from '../../../Api';
import { useHistory } from "react-router-dom";

const promptRequest={};

/**
 * ManageSystemPrompts component allows administrators to view and modify system prompts.
 * 
 * @param {Object} props - Component props
 * @param {Object} props.loginUser - User object containing authentication information
 * @returns {JSX.Element} The ManageSystemPrompts component
 */
export default function ManageSystemPrompts(props) {

    const {loginUser} = props;

    let history = useHistory();

    const [loading, setLoading] = React.useState(false);

    const [systemPrompts, setSystemPrompts] = React.useState(null);
    const [systemPrompt, setSystemPrompt] = React.useState(null);
    const [editableSystemPrompt, setEditableSystemPrompt] = React.useState(null);

    React.useEffect(() => {
        /**
         * Initializes the component by loading system prompts when the component mounts.
         */
        const loadInitialValues = async () => {
            await initialValues();
        }
        loadInitialValues();
    }, []);

    /**
     * Fetches all system prompts from the server and updates the component state.
     * This function is called during component initialization to populate the dropdown
     * with available system prompts. It handles loading states and displays error
     * messages if the API call fails.
     * 
     * @async
     * @returns {Promise<void>}
     */
    const initialValues = async () => {
        
        setLoading(true);
        const response = await getAllSystemPrompts(loginUser.jwtToken);
        setLoading(false);

        if(!response){
            swal({
                title: "Error",
                text: "Failed to get system prompts",
                icon: "error",
                button: "OK",
            });
            return;
        }

        setSystemPrompts(response);
    };

    /**
     * Handles the selection of a system prompt from the dropdown menu.
     * When a prompt is selected, this function updates the component state with the
     * selected prompt data and populates the editable text field. It also prepares
     * the request object for potential updates.
     * 
     * @param {Event} e - The change event object from the autocomplete component
     * @param {Object} value - The selected system prompt object containing id and message
     * @returns {void}
     */
    const systemPromptChange = (e, value) => {
        if(!value){
            return;
        }

        setSystemPrompt(value);
        setEditableSystemPrompt(value.message);
        promptRequest.id = value.id;
        promptRequest.message = value.message;
    };

    /**
     * Updates the editable system prompt text as the user types in the text field.
     * This function maintains synchronization between the displayed text and the
     * request object that will be sent to the server when submitting changes.
     * 
     * @param {Event} e - The change event object from the text field
     * @returns {void}
     */
    const changeSystemPromptText = (e) => {
        setEditableSystemPrompt(e.target.value);
        promptRequest.message = e.target.value;
    }

    /**
     * Submits the updated system prompt to the server for persistence.
     * This function sends the modified prompt data to the backend API and handles
     * the response appropriately. On success, it shows a confirmation message and
     * redirects the user back to the profile page. On failure, it displays an error message.
     * 
     * @async
     * @returns {Promise<void>}
     */
    const submitPromptChange = async () => {
        setLoading(true);
        const response = await updateSystemPrompts(promptRequest, loginUser.jwtToken);
        setLoading(false);

        if(!response){
            swal({
                title: "Error",
                text: "Failed to modify system prompt",
                icon: "error",
                button: "OK",
            });
            return;
        }

        swal({
            title: "Success",
            text: "System prompt modified successfully",
            icon: "success",
            button: "OK",
        }).then(() => {
            history.push({
                pathname: "/handle_profile",
            })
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
                    <Grid container direction="row" spacing={2}>
                        {systemPrompts &&
                            <>
                            <Grid item xs={12} sm={12} md={12} sx={{display: "flex", justifyContent: "center"}}>
                                <Autocomplete
                                    sx={{width: {xs: "90%", sm: "80%", md: "60%"}}}
                                    options={systemPrompts}
                                    getOptionLabel={(option) => `${option.reference} - ${option.subReference}`}
                                    clearOnEscape
                                    autoComplete = {true}
                                    noOptionsText = {"prompt not found"}
                                    fullWidth
                                    onChange={systemPromptChange}
                                    renderInput={(params) => (
                                        <TextField  {...params} label="System prompt" variant="standard" />
                                    )}
                                />
                            </Grid>
                            {systemPrompt && editableSystemPrompt &&
                            <>
                                <Grid item xs={12} sm={12} md={12} sx={{marginTop: "1rem"}}>
                                    <TextField
                                        variant="outlined"
                                        fullWidth={true}
                                        multiline
                                        rows={6}
                                        label={<Typography variant="body2">System prompt</Typography>}
                                        value={editableSystemPrompt}
                                        onChange={(e)=> changeSystemPromptText(e)}
                                        autoComplete="off"
                                    />
                                </Grid>
                                <Grid item xs={12} sm={12} md={12}>
                                    <Button onClick={submitPromptChange} variant="contained" sx={{backgroundColor: Colors.primary, marginTop: "2rem",}}>
                                        Submit
                                    </Button>
                                </Grid>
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
