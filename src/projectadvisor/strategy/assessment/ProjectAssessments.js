/**
 * ProjectAssessments - Project Assessment Management Component
 * 
 * This is a page component that displays and manages project assessments for selected projects.
 * It provides a comprehensive view of assessment data including key insights, risks, activities,
 * blockers, and recommendations. The component integrates with project permissions to control
 * access and editing capabilities based on user roles.
 * 
 * Role: Page component for viewing and managing project assessments
 * Architecture: Uses Material-UI for layout and integrates with ProjectPermissions context
 * Dependencies: Requires project selection and user authentication with proper permissions
 */
import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Typography, 
  Grid, 
  Autocomplete, 
  TextField, 
  CircularProgress, 
  Card, 
  CardContent, 
  List, 
  ListItem, 
  ListItemText, 
  Divider,
  Paper,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Alert
} from '@mui/material';
import { format } from 'date-fns';
import { getAllProjects, getProjectAssessments } from '../../../utilityFunctions/BackendApis';
import Colors from '../../../components/ui/Colors';
import CustomLoader from '../../../components/CustomLoader';
import { useHistory } from 'react-router-dom';
import AssessmentIcon from '@mui/icons-material/Assessment';
import BarChartIcon from '@mui/icons-material/BarChart';
import { ProjectPermissionsProvider, useProjectPermissions } from '../ProjectPermissions';

/**
 * ProjectAssessmentsContent - Inner component that handles assessment display logic
 * @param {Object} props - Component props
 * @param {Object} props.loginUser - Current authenticated user information
 * @param {Object} props.selectedProject - Currently selected project object
 */
const ProjectAssessmentsContent = ({ loginUser, selectedProject }) => {
  const history = useHistory();
  const { viewObjectives, editObjectives, loading: permissionsLoading, error: permissionsError } = useProjectPermissions();
  
  const [loading, setLoading] = useState(false);
  const [assessments, setAssessments] = useState([]);
  const [selectedAssessment, setSelectedAssessment] = useState(null);
  
  useEffect(() => {
    console.log("Permission status:", { viewObjectives, editObjectives, permissionsLoading, permissionsError });
    
    if (selectedProject && (viewObjectives || editObjectives)) {
      fetchAssessments();
    } else if (selectedProject && !viewObjectives && !editObjectives && !permissionsLoading) {
      setAssessments([]);
      setSelectedAssessment(null);
    }
  }, [selectedProject, viewObjectives, editObjectives, permissionsLoading]);
  
  /**
   * Fetches assessment data for the selected project
   * Side effects: Updates assessments state and loading state
   * @async
   */
  const fetchAssessments = async () => {
    if (!selectedProject) return;
    
    setLoading(true);
    try {
      const response = await getProjectAssessments(selectedProject.id, loginUser.jwtToken);
      if (response) {
        // Sort assessments by creation time (newest first)
        const sortedAssessments = response.sort((a, b) => 
          new Date(b.creationTime) - new Date(a.creationTime)
        );
        setAssessments(sortedAssessments);
        
        // Select the most recent assessment by default
        if (sortedAssessments.length > 0) {
          setSelectedAssessment(sortedAssessments[0]);
        } else {
          setSelectedAssessment(null);
        }
      }
    } catch (err) {
      console.error('Error fetching assessments:', err);
    } finally {
      setLoading(false);
    }
  };
  
  /**
   * Handles assessment selection change from dropdown
   * @param {Event} event - Change event from select element
   */
  const handleAssessmentChange = (event) => {
    const assessmentId = event.target.value;
    const assessment = assessments.find(a => a.id === assessmentId);
    setSelectedAssessment(assessment);
  };
  
  /**
   * Formats date strings into readable format
   * @param {string} dateString - ISO date string to format
   * @returns {string} Formatted date string in "MMM dd, yyyy HH:mm" format
   */
  const formatDate = (dateString) => {
    if (!dateString) return '';
    return format(new Date(dateString), 'MMM dd, yyyy HH:mm');
  };
  
  /**
   * Navigates to the assessment dashboard for detailed view
   * Side effects: Changes route using React Router history
   */
  const navigateToDashboard = () => {
    if (selectedAssessment) {
      history.push(`/projectadvisor/strategy/assessment-dashboard/${selectedAssessment.id}`);
    }
  };

  if (permissionsLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (permissionsError && selectedProject) {
    return (
      <Alert severity="error" sx={{ mt: 2 }}>
        {permissionsError}
      </Alert>
    );
  }

  if (selectedProject && !viewObjectives && !editObjectives && !permissionsLoading) {
    return (
      <Alert severity="warning" sx={{ mt: 2 }}>
        You don't have permission to view assessments for this project.
      </Alert>
    );
  }
  
  return (
    <Box sx={{ display: "flex", justifyContent: "center", width: "100%", height: "100%" }}>
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", width: {xs: "90%", sm: "90%", md: "95%"}, height: "90%", textAlign: "center", marginTop: { xs: "1.3rem", sm: 0 }}}>
        {loading ? <CustomLoader /> : (
          <Grid container direction="row" sx={{justifyContent: "center", mt: "2.3rem", width: "100%"}}>
            {selectedProject && assessments.length > 0 && (
              <>
                <Grid item xs={12} sx={{mt: 3}}>
                  <FormControl fullWidth>
                    <InputLabel id="assessment-select-label">Select Assessment</InputLabel>
                    <Select
                      labelId="assessment-select-label"
                      id="assessment-select"
                      value={selectedAssessment ? selectedAssessment.id : ''}
                      label="Select Assessment"
                      onChange={handleAssessmentChange}
                    >
                      {assessments.map((assessment) => (
                        <MenuItem key={assessment.id} value={assessment.id}>
                          {formatDate(assessment.creationTime)}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                
                {selectedAssessment && (
                  <>
                    <Grid item xs={12} sx={{mt: 3, mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                      <Typography variant="h5" sx={{fontWeight: 'bold'}}>
                        Project Assessment
                      </Typography>
                      <Button 
                        variant="contained" 
                        color="primary"
                        startIcon={<BarChartIcon />}
                        onClick={navigateToDashboard}
                      >
                        View Dashboard
                      </Button>
                    </Grid>
                    
                    <Grid item xs={12}>
                      <Paper elevation={3} sx={{p: 3, mb: 3, backgroundColor: '#f8f9fa'}}>
                        <Typography variant="h6" sx={{mb: 1, fontWeight: 'bold', color: Colors.primary}}>
                          Project Health Summary
                        </Typography>
                        <Typography variant="body1">
                          {selectedAssessment.projectHealthSummary}
                        </Typography>
                      </Paper>
                    </Grid>
                    
                    <Grid container spacing={2}>
                      <Grid item xs={12} md={6}>
                        <Card sx={{height: '100%'}}>
                          <CardContent>
                            <Typography variant="h6" sx={{mb: 2, fontWeight: 'bold', color: Colors.primary}}>
                              Key Insights
                            </Typography>
                            <List>
                              {selectedAssessment.keyInsights.map((insight, index) => (
                                <React.Fragment key={index}>
                                  <ListItem>
                                    <ListItemText primary={insight} />
                                  </ListItem>
                                  {index < selectedAssessment.keyInsights.length - 1 && <Divider />}
                                </React.Fragment>
                              ))}
                            </List>
                          </CardContent>
                        </Card>
                      </Grid>
                      
                      <Grid item xs={12} md={6}>
                        <Card sx={{height: '100%'}}>
                          <CardContent>
                            <Typography variant="h6" sx={{mb: 2, fontWeight: 'bold', color: Colors.primary}}>
                              Deviations and Risks
                            </Typography>
                            <List>
                              {selectedAssessment.deviationsAndRisks.map((item, index) => (
                                <React.Fragment key={index}>
                                  <ListItem>
                                    <ListItemText primary={item} />
                                  </ListItem>
                                  {index < selectedAssessment.deviationsAndRisks.length - 1 && <Divider />}
                                </React.Fragment>
                              ))}
                            </List>
                          </CardContent>
                        </Card>
                      </Grid>
                      
                      <Grid item xs={12} md={6}>
                        <Card sx={{height: '100%'}}>
                          <CardContent>
                            <Typography variant="h6" sx={{mb: 2, fontWeight: 'bold', color: Colors.primary}}>
                              Proper Activities
                            </Typography>
                            <List>
                              {selectedAssessment.properActivities.map((activity, index) => (
                                <React.Fragment key={index}>
                                  <ListItem>
                                    <ListItemText primary={activity} />
                                  </ListItem>
                                  {index < selectedAssessment.properActivities.length - 1 && <Divider />}
                                </React.Fragment>
                              ))}
                            </List>
                          </CardContent>
                        </Card>
                      </Grid>
                      
                      <Grid item xs={12} md={6}>
                        <Card sx={{height: '100%'}}>
                          <CardContent>
                            <Typography variant="h6" sx={{mb: 2, fontWeight: 'bold', color: Colors.primary}}>
                              Potential Blockers
                            </Typography>
                            <List>
                              {selectedAssessment.potentialBlockers.map((blocker, index) => (
                                <React.Fragment key={index}>
                                  <ListItem>
                                    <ListItemText primary={blocker} />
                                  </ListItem>
                                  {index < selectedAssessment.potentialBlockers.length - 1 && <Divider />}
                                </React.Fragment>
                              ))}
                            </List>
                          </CardContent>
                        </Card>
                      </Grid>
                      
                      <Grid item xs={12}>
                        <Card>
                          <CardContent>
                            <Typography variant="h6" sx={{mb: 2, fontWeight: 'bold', color: Colors.primary}}>
                              Recommendations
                            </Typography>
                            <List>
                              {selectedAssessment.recommendations.map((recommendation, index) => (
                                <React.Fragment key={index}>
                                  <ListItem>
                                    <ListItemText primary={recommendation} />
                                  </ListItem>
                                  {index < selectedAssessment.recommendations.length - 1 && <Divider />}
                                </React.Fragment>
                              ))}
                            </List>
                          </CardContent>
                        </Card>
                      </Grid>
                    </Grid>
                  </>
                )}
              </>
            )}
            
            {selectedProject && assessments.length === 0 && (
              <Grid item xs={12} sx={{mt: 5}}>
                <Paper elevation={3} sx={{p: 4, textAlign: 'center'}}>
                  <AssessmentIcon sx={{fontSize: 60, color: Colors.primary, mb: 2}} />
                  <Typography variant="h5" sx={{mb: 2}}>No Assessments Found</Typography>
                  <Typography variant="body1">
                    There are no assessments for this project yet. Generate an assessment using the AI chat feature.
                  </Typography>
                  <Button 
                    variant="contained" 
                    color="primary" 
                    sx={{mt: 3}}
                    onClick={() => history.push('/projectadvisor/llm')}
                  >
                    Go to AI Chat
                  </Button>
                </Paper>
              </Grid>
            )}
          </Grid>
        )}
      </Box>
    </Box>
  );
};

/**
 * ProjectAssessments - Main component for project assessment management
 * @param {Object} props - Component props
 * @param {Object} props.loginUser - Current authenticated user information
 */
export default function ProjectAssessments(props) {
  const { loginUser } = props;
  const history = useHistory();
  
  const [projects, setProjects] = useState([]);
  const [projectsLoading, setProjectsLoading] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  
  useEffect(() => {
    fetchProjects();
  }, []);
  
  /**
   * Fetches all available projects for the current user
   * Side effects: Updates projects state and loading state
   * @async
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
    } finally {
      setProjectsLoading(false);
    }
  };
  
  return (
    <Box sx={{ display: "flex", justifyContent: "center", width: "100%", height: "100%" }}>
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", width: {xs: "90%", sm: "90%", md: "95%"}, height: "90%", textAlign: "center", marginTop: { xs: "1.3rem", sm: 0 }}}>
        <Grid container direction="row" sx={{justifyContent: "center", mt: "2.3rem", width: "100%"}}>
          <Grid item xs={12} sx={{display: "flex", justifyContent: "center", mt:"1rem", width: "100%"}}>
            <Autocomplete
              sx={{width: "100%"}}
              id="project-select"
              options={projects}
              loading={projectsLoading}
              value={selectedProject}
              onChange={(event, newValue) => {
                console.log("Selected project:", newValue);
                setSelectedProject(newValue);
              }}
              getOptionLabel={(option) => `${option.id} - ${option.name}`}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Select Project"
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
          
          {selectedProject ? (
            <ProjectPermissionsProvider 
              projectId={selectedProject.id} 
              loginUser={loginUser}
            >
              <ProjectAssessmentsContent 
                loginUser={loginUser}
                selectedProject={selectedProject}
              />
            </ProjectPermissionsProvider>
          ) : (
            <Grid item xs={12} sx={{mt: 5}}>
              <Alert severity="info">
                Please select a project to view its assessments.
              </Alert>
            </Grid>
          )}
        </Grid>
      </Box>
    </Box>
  );
} 