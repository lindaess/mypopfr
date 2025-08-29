/**
 * LlmChat - Main chat interface component for AI-powered project advisory conversations
 * 
 * This is a page-level component that serves as the primary interface for users to interact
 * with the MyPop AI Advisor. It handles text and voice-based conversations, manages chat
 * sessions, and provides project assessment capabilities. The component integrates with
 * the LLM backend services and speech-to-text functionality to create an interactive
 * AI advisory experience.
 * 
 * Architecture Role: Page component that orchestrates chat functionality, audio processing,
 * and project management within the project advisor module.
 * 
 * Component Interactions: 
 * - Uses useAudioStream hook for voice recording and playback
 * - Integrates with WellnessUtil for LLM API calls
 * - Connects to BackendApis for project data
 * - Utilizes Material-UI components for the user interface
 * - Integrates with React Router for navigation
 */
import React from 'react';
import {Box, Grid, TextField, Typography, Button, List, ListItem, Avatar, LinearProgress, Autocomplete, CircularProgress} from "@mui/material";
import swal from "sweetalert";
import {manageChatCompletions, createChatSession, updateChatSessionSystemPrompts, generateProjectAssessment} from '../../utilityFunctions/WellnessUtil';
import { 
    getAllProjects,
  } from '../../utilityFunctions/BackendApis';
import Colors from "../../components/ui/Colors";
import CustomLoader from "../../components/CustomLoader";
import PlayCircleFilledIcon from '@mui/icons-material/PlayCircleFilled';
import MicIcon from '@mui/icons-material/Mic';
import StopIcon from '@mui/icons-material/Stop';
import PersonIcon from '@mui/icons-material/Person';
import SaveIcon from '@mui/icons-material/Save';
import { useAudioStream } from '../speechai/useAudioStream';
import { useHistory } from "react-router-dom";

const newSessionRequest={};
const completionsRequest={};

export default function LlmChat(props) {
    
    const { loginUser } = props;
    const history = useHistory();
    const [loading, setLoading] = React.useState(false);
    const [chatLoading, setChatLoading] = React.useState(false);

    const { startRecording, stopRecording, playReceivedAudio, stopPlayingAudio, isSourceActive } = useAudioStream();
    const [isRecording, setIsRecording] = React.useState(false);

    const[userMessage, setUserMessage] = React.useState("");
    const[chatHistory, setChatHistory] = React.useState(null);
    const[newSession, setNewSession] = React.useState(null);
    const[projects, setProjects] = React.useState([]);
    const[projectsLoading, setProjectsLoading] = React.useState(false);
    const[selectedProject, setSelectedProject] = React.useState(null);
    const[assessmentGenerating, setAssessmentGenerating] = React.useState(false);

    React.useEffect(() => {
        // const createSession = async() => {
        //     createNewSession();
        // }
        // createSession();
        
        fetchProjects();

        return () => {
            
            const cleanup = async () => {
                console.log("Cleaning up chat session");
                // updateChatSession(); // Closing the chat session
              };
            cleanup(); // Call the async cleanup function
            
        };
    }, []);

    /**
     * Fetches all available projects from the backend API
     * 
     * Retrieves the list of projects that the user can select for chat sessions.
     * Updates the projects state and handles loading states and error scenarios.
     * 
     * @returns {Promise<void>} Resolves when projects are fetched or error is handled
     * @sideEffects Updates projects state, projectsLoading state, and shows error alerts
     */
    const fetchProjects = async () => {
        setProjectsLoading(true);
        try {
          const response = await getAllProjects(loginUser.jwtToken);
          if (response) {
            setProjects(response);
          }
        } catch (err) {
          console.error('Error fetching projects:', err);

          swal({ title: "Error", text: "Failed to fetch projects", icon: "error", button: "OK" });
        } finally {
          setProjectsLoading(false);
        }
    };

    React.useEffect(() => {
        if(selectedProject){
            createNewSession();
        }
    }, [selectedProject]);
        

    /**
     * Creates a new chat session for the selected project
     * 
     * Initializes a new chat session with the selected project ID and predefined
     * reference values. Sets up the session request and calls the backend API to
     * create the session. Updates the component state with the new session data.
     * 
     * @returns {Promise<void>} Resolves when session is created or error is handled
     * @sideEffects Updates newSession state, completionsRequest, chatHistory state, and shows error alerts
     */
    const createNewSession = async() => {
        newSessionRequest.projectId = selectedProject.id;
        newSessionRequest.reference = "project_assessment";
        newSessionRequest.subReference = "chat_project_assessment";


        setLoading(true);
        const response = await createChatSession(newSessionRequest, loginUser.jwtToken);
        setLoading(false);

        if (!response) {
            swal({ title: "Error", text: "Failed to create new session", icon: "error", button: "OK" });
            return;
        }

        setNewSession(response.chatSession);
        completionsRequest.sessionId = response.chatSession.id;

        if(response.chatSession.chatSessionData && response.chatSession.chatSessionData.length > 0) {
            setChatHistory(response.chatSession);
        }
    
    };

    /**
     * Handles user message input changes and updates the completions request
     * 
     * Updates the local userMessage state and prepares the completions request
     * with the user's input for sending to the LLM backend.
     * 
     * @param {Event} e - The change event from the input field
     * @sideEffects Updates userMessage state and completionsRequest.userMessage
     */
    const userMessageChange = async(e) => {
        setUserMessage(e.target.value);
        completionsRequest.userMessage = e.target.value;
    };

    /**
     * Sends a chat completion request to the LLM backend
     * 
     * Processes the user's message (text or audio) and sends it to the backend
     * for AI response generation. Handles both text and speech-based interactions.
     * Updates the chat history and plays audio responses if available.
     * 
     * @returns {Promise<void>} Resolves when completion is received or error is handled
     * @sideEffects Updates chatHistory state, clears userMessage, shows loading states, plays audio, and shows error alerts
     */
    const getChatCopletion = async() => {

        completionsRequest.projectId = selectedProject.id;
        setUserMessage("");
        
        setChatLoading(true);
        const response = await manageChatCompletions(completionsRequest, loginUser.jwtToken);
        setChatLoading(false);

        cleanAudioMessage();

        if (!response) {
            swal({ title: "Error", text: "Failed to get chat completion", icon: "error", button: "OK" });
            return;
        }

        setChatHistory(response.chatSession);

        if(response.base64AudioData){
            playReceivedAudio(response.base64AudioData);
        }

    };

    /**
     * Updates the chat session with completion status
     * 
     * Marks the chat session as completed by sending a final message to the backend.
     * This is typically called during cleanup to properly close the session.
     * 
     * @returns {Promise<void>} Resolves when session is updated or error is handled
     * @sideEffects Shows loading states and error alerts
     */
    const updateChatSession = async() => {

        const updateSessionRequest ={
            sessionId: completionsRequest.sessionId ,
            reference: "grace_system_final",
            userMessage: "Conversation completed",
        }

        setLoading(true);
        const response = await updateChatSessionSystemPrompts(updateSessionRequest, loginUser.jwtToken);
        setLoading(false);

        if (!response) {
            swal({ title: "Error", text: "Failed to update chat session", icon: "error", button: "OK" });
            return;
        }

        // setChatHistory(response);
    }
    
    /**
     * Generates a project assessment based on the current chat session
     * 
     * Creates a comprehensive project assessment using the accumulated chat data
     * and saves it to the backend. This function is available after meaningful
     * conversation has occurred.
     * 
     * @returns {Promise<void>} Resolves when assessment is generated or error is handled
     * @sideEffects Updates assessmentGenerating state and shows success/error alerts
     */
    const handleGenerateAssessment = async() => {
        if (!newSession || !selectedProject) {
            swal({ title: "Error", text: "No active chat session or project selected", icon: "error", button: "OK" });
            return;
        }
        
        const request = {
            sessionId: newSession.id,
            projectId: selectedProject.id
        };
        
        setAssessmentGenerating(true);
        const response = await generateProjectAssessment(request, loginUser.jwtToken);
        setAssessmentGenerating(false);
        
        if (!response) {
            swal({ title: "Error", text: "Failed to generate project assessment", icon: "error", button: "OK" });
            return;
        }
        
        swal({ 
            title: "Success", 
            text: "Project assessment has been successfully generated and saved", 
            icon: "success", 
            button: "OK" 
        });
    }

    //Trigger scroll when chatHistory changes
    const chatEndRef = React.useRef(null);

    /**
     * Scrolls the chat interface to the bottom to show the latest messages
     * 
     * Provides smooth scrolling behavior to ensure users can see the most recent
     * conversation entries without manual scrolling.
     * 
     * @sideEffects Scrolls the DOM to the chat end reference
     */
    const scrollToBottom = () => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    React.useEffect(() => {
        scrollToBottom();
    }, [chatHistory]);

    /**
     * Initiates voice recording for speech-to-text functionality
     * 
     * Starts the audio recording process and updates the component state to reflect
     * the recording status. Prepares the interface for voice input.
     * 
     * @sideEffects Updates isPlaying and isRecording states, starts audio recording
     */
    const handleStartRecording = async () => {
        setIsPlaying(false);
        setIsRecording(true);
        await startRecording();
    };
    
    /**
     * Stops voice recording and processes the recorded audio
     * 
     * Terminates the recording session and processes the captured audio data.
     * Prepares the audio request for sending to the LLM backend and automatically
     * triggers a chat completion with the speech input.
     * 
     * @sideEffects Updates isPlaying and isRecording states, stops recording, updates completionsRequest, and triggers chat completion
     */
    const handleStopRecording = async () => {
        setIsPlaying(true);
        setIsRecording(false);
        const audioRequest = await stopRecording();

        console.log(audioRequest);

        completionsRequest.audioData = audioRequest.audioData;
        completionsRequest.sampleRate = audioRequest.sampleRate;
        completionsRequest.isSpeechRequest = true;


        
        getChatCopletion();
        
    };

    /**
     * Clears audio-related data from the completions request
     * 
     * Resets the audio data fields in the completions request after processing
     * to ensure clean state for subsequent text-based interactions.
     * 
     * @sideEffects Updates completionsRequest audio fields
     */
    const cleanAudioMessage = () => {
        completionsRequest.audioData = null;
        completionsRequest.sampleRate = null;
        completionsRequest.isSpeechRequest = false;
    };

    /**
     * Stops the currently playing audio response
     * 
     * Terminates audio playback and updates the component state to reflect
     * that no audio is currently playing.
     * 
     * @sideEffects Stops audio playback and updates isPlaying state
     */
    const handleStopPlayingAudio = async () => {
        stopPlayingAudio();
        setIsPlaying(false);
    };

    const[isPlaying, setIsPlaying] = React.useState(false);

    React.useEffect(() => {
        // Update state whenever sourceRef.current changes
        console.log("isSourceActive: ", isSourceActive);
        if(isSourceActive === false){
            setIsPlaying(false);
        }
    }, [isSourceActive]);

    //Functions for buffered loader
    const [progress, setProgress] = React.useState(0);
    const [buffer, setBuffer] = React.useState(10);
  
    const progressRef = React.useRef(() => {});
    React.useEffect(() => {
        progressRef.current = () => {
          if (progress === 100) {
            setProgress(0);
            setBuffer(10);
          } else {
            setProgress((prevProgress) => prevProgress + 1);
            if (buffer < 100 && progress % 5 === 0) {
              const newBuffer = buffer + 1 + Math.random() * 10;
              setBuffer(newBuffer > 100 ? 100 : newBuffer);
            }
          }
        };
      }, [progress, buffer]); // Depend on progress and buffer
      
      React.useEffect(() => {
        if (!chatLoading) {
          // Reset progress and buffer when chatLoading is false
          setProgress(0);
          setBuffer(10);
          return; // Stop execution if chatLoading is false
        }
      
        const timer = setInterval(() => {
          progressRef.current();
        }, 100);
      
        return () => {
          clearInterval(timer);
        };
      }, [chatLoading]);

      

    return (
        <Box sx={{ display: "flex", justifyContent: "center", width: "100%", height: "100%" }}>
            <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", width: {xs: "90%", sm: "90%", md: "95%"}, height: "90%", textAlign: "center", marginTop: { xs: "1.3rem", sm: 0 }}}>
                {loading ? <CustomLoader /> :
                    <Grid container direction="row" sx={{justifyContent: "center", mt: "2.3rem", width: "100%"}}>
                        <Grid item xs={12} sx={{display: "flex", justifyContent: "center", mt:"1rem", width: "100%"}}>
                            <Autocomplete
                                sx={{width: "100%"}}
                                id="project-select"
                                options={projects}
                                loading={projectsLoading}
                                value={selectedProject}
                                onChange={(event, newValue) => setSelectedProject(newValue)}
                                getOptionLabel={(option) => `${option.id} - ${option.name}`}
                                renderInput={(params) => (
                                <TextField
                                    {...params}
                                    label="Filter by Project"
                                    variant="outlined"
                                    InputProps={{
                                    ...params.InputProps,
                                    endAdornment: (
                                        <>
                                        {projectsLoading ? <CircularProgress color="inherit" size={20} /> : null}
                                        {params.InputProps.endAdornment}
                                        </>
                                    ),
                                    }}
                                />
                                )}
                            />
                        </Grid>
                        {selectedProject &&
                            <>
                                                                            <Grid item xs={12} sx={{display: "flex", justifyContent: "space-between", alignItems: "center", mt: "2rem"}}>
                                <Typography>
                                    <Box component="span" sx={{ fontSize: {xs: "1.7rem", sm: "2rem"}, fontWeight: "bold" }}>{`Hello ${loginUser.firstName}!`}</Box> 
                                </Typography>
                                <Box sx={{ display: 'flex', gap: 2 }}>
                                    <Button 
                                        variant="outlined" 
                                        color="primary" 
                                        onClick={() => history.push('/projectadvisor/strategy/project-assessments')}
                                        sx={{ 
                                            borderRadius: '8px', 
                                            textTransform: 'none',
                                            fontWeight: 'bold',
                                        }}
                                    >
                                        View Assessments
                                    </Button>
                                    {chatHistory && chatHistory.chatSessionData && chatHistory.chatSessionData.length > 0 && (
                                        <Button 
                                            variant="contained" 
                                            color="primary" 
                                            onClick={handleGenerateAssessment}
                                            disabled={assessmentGenerating}
                                            sx={{ 
                                                borderRadius: '8px', 
                                                textTransform: 'none',
                                                fontWeight: 'bold',
                                                minWidth: '200px'
                                            }}
                                        >
                                            {assessmentGenerating ? "Generating..." : (
                                                <>
                                                    <SaveIcon sx={{ mr: 1 }} />
                                                    Save Project Assessment
                                                </>
                                            )}
                                        </Button>
                                    )}
                                </Box>
                            </Grid>
                            <Grid item xs={12} sx={{display: "flex", justifyContent: "center", mt:"1rem"}}>
                                <Grid container
                                    sx={{
                                        display: "flex", 
                                        justifyContent: "center",
                                        padding: {xs: "0.8rem", sm: "1rem"},
                                        borderRadius: "0.75rem",
                                        backgroundColor: "#f9f9f9",
                                        gap: {xs: "0.5rem", sm: "1.8rem"},
                                    }}
                                >
                                    {/*Chat section*/}
                                    <Grid item xs={12} sx={{display: "flex", justifyContent: "center", padding: "1rem", borderRadius: "0.75rem", backgroundColor: "white"}}>
                                        <Grid container sx={{height: { xs: '80vh', sm: '80vh', md: '80vh'}, overflowY: 'auto', marginTop: {sx: "1rem", sm: "1rem", md: "3rem"}}}>
                                            <Grid item xs={3} sm={3} sx={{ display: "flex", justifyContent: "start" }}>
                                                {/* <Avatar sx={{ bgcolor: Colors.primary, mr: "2%"}}>G</Avatar> */}
                                                <Avatar sx={{ bgcolor: Colors.primary, mr: "2%", width: {xs: "3rem", sm: "4rem"}, height: {xs: "3rem", sm: "4rem"}}}>
                                                    <PersonIcon sx={{fontSize: {xs: "2rem", sm: "3rem"}, color: "white"}}/>
                                                </Avatar>
                                            </Grid>
                                            <Grid item xs={9} sm={9} sx={{ display: "flex", justifyContent: "start",  height: { xs: "65px", sm: "100px" },}}>
                                                <Grid container sx={{display: "flex", justifyContent: "start", width: {xs: "100%", sm: "85%"}, gap: 0, rowGap: 0}}>
                                                    <Grid item xs={12} sx={{textAlign: "left"}}>
                                                        <Grid container direction="column">
                                                            <Grid item sx={{display: "flex", justifyContent: "start"}}>
                                                                <Typography variant="body1" sx={{ color: "black", fontWeight: "bold", fontSize: {xs: "1.1rem", sm: "1.4rem"} }}>{"MyPop AI Advisor"}</Typography>
                                                            </Grid>
                                                            <Grid item sx={{display: "flex", justifyContent: "start"}}>
                                                                <Typography variant="body2" sx={{ color: "black", fontSize: {xs: "0.8rem", sm: "1rem"} }}>{"Your personal, AI Advisor."}</Typography>
                                                            </Grid>
                                                        </Grid>     
                                                    </Grid>
                                                </Grid>
                                            </Grid>
                                            {chatHistory && chatHistory.chatSessionData &&
                                                <Grid item xs={12} sx={{mt: {xs: "1.5rem", sm: 0}}}>
                                                    <List sx={{ width: "95%", marginTop: { xs: "3rem", sm: "2rem", md: "2rem" } }}>
                                                    {chatHistory.chatSessionData
                                                        .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp)) // Sort by startTime (latest first)
                                                        .map((data, index) => (
                                                            <Grid key={data.id} container spacing={1}>
                                                                {data.userMessage &&
                                                                    <Grid item xs={12} sx={{ display: "flex", justifyContent: "end", textAlign: "end" }}>
                                                                        <ListItem disablePadding sx={{ width: {xs: "75%", sm: "60%"}, marginBottom: "1.5rem", bgcolor: "#d0ebff", borderRadius: "16px", boxShadow: "0px 2px 4px rgba(0, 0, 0, 0.1)", padding: "0.75rem 1rem"}}>
                                                                            {/* <Typography variant="body2" sx={{ fcolor: "black" }}>{data.userMessage}</Typography> */}
                                                                            <Typography variant="body2" sx={{ color: "black" }}>
                                                                                {data.userMessage.split(/\r?\n/).map((line, index) => (
                                                                                    <React.Fragment key={index}>
                                                                                        {line}
                                                                                        <br />
                                                                                    </React.Fragment>
                                                                                ))}
                                                                            </Typography>
                                                                        </ListItem>
                                                                    </Grid>
                                                                }
                                                                <Grid item xs={12} sx={{ display: "flex", justifyContent: "start", textAlign: "start" }}>
                                                                    <ListItem disablePadding sx={{ width: {xs: "90%", sm: "65%"}, marginBottom: "1.5rem", bgcolor: "grey.200", borderRadius: "16px", boxShadow: "0px 2px 4px rgba(0, 0, 0, 0.1)", padding: "0.75rem 1rem" }}>
                                                                        {/* <Typography variant="body2" sx={{ color: "black" }}>{data.assistantMessage}</Typography> */}
                                                                        <Typography variant="body2" sx={{ color: "black" }}>
                                                                            {data.assistantMessage.split(/\r?\n/).map((line, index) => (
                                                                                <React.Fragment key={index}>
                                                                                    {line}
                                                                                    <br />
                                                                                </React.Fragment>
                                                                            ))}
                                                                        </Typography>
                                                                    </ListItem>
                                                                </Grid>
                                                            </Grid>
                                                            
                                                        ))}
                                                        {/* Scroll anchor */}
                                                        <div ref={chatEndRef} />
                                                    </List>
                                                </Grid>
                                            }
                                            {chatLoading ? 
                                                <Grid item xs={12} sx={{ display: "flex", justifyContent: "center", width: "100%"}}>
                                                    {/* <CircularProgress />  */}
                                                    <Box sx={{ width: {xs: "50%", sm: "30%"} }}>
                                                        <LinearProgress variant="buffer" value={progress} valueBuffer={buffer} />
                                                    </Box>
                                                </Grid>
                                            :
                                            <>
                                                <Grid item xs={9} sm={8} md={8} sx={{display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "2rem"}}>
                                                    <TextField
                                                        value={userMessage}
                                                        onChange={(e) => userMessageChange(e)}
                                                        placeholder="Type your message or click microphone to speak..."
                                                        multiline
                                                        minRows={1}
                                                        maxRows={5} // Adjust to set maximum height
                                                        fullWidth
                                                        sx={{
                                                                width: {xs:"95%", sm: "85%"},
                                                            '& .MuiInputBase-root': {
                                                                borderRadius: '16px', // Optional: Add rounded edges
                                                            },
                                                            '& .MuiInputBase-input': {
                                                                fontSize: { xs: "0.8rem", sm: "1rem", md: "1rem" }, // Input text font size
                                                            },
                                                            '& .MuiInputBase-input::placeholder': {
                                                                fontSize: { xs: "0.8rem", sm: "1rem", md: "1rem" }, // Placeholder text font size
                                                            },
                                                            
                                                        }}
                                                        onKeyDown={(e) => {
                                                            if (e.key === 'Enter' && !e.shiftKey) {
                                                                e.preventDefault(); // Prevents new line on Enter key
                                                                getChatCopletion(); // Calls the function when Enter is pressed
                                                            }
                                                        }}
                                                    />
                                                </Grid>
                                                {userMessage &&
                                                <Grid item xs={3} sm={4} md={4} sx={{display: "flex", alignItems: "center", justifyContent: {xs:"center", sm: "start"}, marginBottom: "2rem"}}>
                                                    <Button
                                                        variant="contained"
                                                        sx={{backgroundColor: Colors.primary, color: Colors.white, borderRadius: '16px'}}
                                                        onClick={getChatCopletion}
                                                    >
                                                        <PlayCircleFilledIcon sx={{fontSize: {xs: "1.5rem", sm: "2rem"}}}/>
                                                    </Button>
                                                </Grid>
                                                }
                                                {!userMessage && isRecording === false && isPlaying===false &&
                                                <Grid item xs={3} sm={4} md={4} sx={{display: "flex", alignItems: "center", justifyContent: {xs:"center", sm: "start"}, marginBottom: "2rem"}}>
                                                    <Button
                                                        variant="contained"
                                                        sx={{backgroundColor: `${Colors.primary} !important`, color: Colors.white, borderRadius: '16px'}}
                                                        onClick={handleStartRecording}
                                                    >
                                                        <MicIcon sx={{fontSize: {xs: "1.5rem", sm: "2rem"}}}/>
                                                    </Button>
                                                </Grid>
                                                }
                                                {!userMessage && isRecording === true &&
                                                <Grid item xs={3} sm={4} md={4} sx={{display: "flex", alignItems: "center", justifyContent: {xs:"center", sm: "start"}, marginBottom: "2rem"}}>
                                                    <Button
                                                        variant="contained"
                                                        sx={{backgroundColor: `red !important`, color: Colors.white, borderRadius: '16px'}}
                                                        onClick={handleStopRecording}
                                                    >
                                                        <MicIcon sx={{fontSize: {xs: "1.5rem", sm: "2rem"}}}/>
                                                    </Button>
                                                </Grid>
                                                }
                                                {isPlaying===true &&
                                                <Grid item xs={3} sm={4} md={4} sx={{display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "2rem"}}>
                                                    <Grid container sx={{display: "flex", justifyContent: "center", alignItems: "center", mt: {xs:0, sm: "1.2rem"}}}>
                                                        <Grid item xs={12} sm={4} md={4} sx={{display: "flex", alignItems: "center", justifyContent: "center", marginBottom: {xs: "0.5rem", sm: "2rem"}}}>
                                                            <Button
                                                                variant="contained"
                                                                sx={{backgroundColor: `${Colors.primary} !important`, color: Colors.white, borderRadius: '16px'}}
                                                                onClick={handleStartRecording}
                                                            >
                                                                <MicIcon sx={{fontSize: {xs: "1.2rem", sm: "2rem"}}}/>
                                                            </Button>
                                                        </Grid>
                                                        <Grid item xs={12} sm={8} md={8} sx={{display: "flex", alignItems: "center", justifyContent: {xs:"center", sm: "start"}, marginBottom: {xs: 0, sm: "2rem"}}}>
                                                            <Button
                                                                variant="contained"
                                                                sx={{backgroundColor: `red !important`, color: Colors.white, borderRadius: '16px'}}
                                                                onClick={handleStopPlayingAudio}
                                                            >
                                                                <StopIcon sx={{fontSize: {xs: "1.2rem", sm: "2rem"}}}/>
                                                            </Button>
                                                        </Grid>
                                                    </Grid>
                                                </Grid>
                                                }
                                            </>
                                            }
                                        </Grid>
                                    </Grid>
                                </Grid>
                            </Grid>
                            </>
                        }
                    </Grid>
                }
            </Box>
        </Box>
    );
}