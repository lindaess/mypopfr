/**
 * ProjectJiraIntegration - Jira Project Integration Management Component
 * 
 * This is a page component that manages integration between projects and Jira systems.
 * It provides functionality to connect projects to Jira instances, sync issue data,
 * and visualize Jira metrics through charts. The component handles authentication,
 * data synchronization, and displays issue statistics by status and priority.
 * 
 * Role: Page component for Jira integration management and visualization
 * Architecture: Uses Recharts for data visualization and Material-UI for interface elements
 * Dependencies: Requires project context, Jira credentials, and backend integration APIs
 */
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
  syncProjectWithJira,
  getJiraIntegrationsForProject,
  deleteJiraIntegration,
  refreshJiraIntegration
} from '../../../utilityFunctions/BackendApis';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  Box,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Tooltip
} from '@mui/material';
// Replace MUI Charts with Recharts
import { PieChart, Pie, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, Cell, ResponsiveContainer } from 'recharts';
import DeleteIcon from '@mui/icons-material/Delete';
import RefreshIcon from '@mui/icons-material/Refresh';
import AddIcon from '@mui/icons-material/Add';
import LaunchIcon from '@mui/icons-material/Launch';
import { Alert } from '@mui/material';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

/**
 * ProjectJiraIntegration component for managing Jira project integrations
 * @param {Object} props - Component props
 * @param {Object} props.loginUser - Current authenticated user information
 */
const ProjectJiraIntegration = ({ loginUser }) => {
  const { projectId } = useParams();
  const [integrations, setIntegrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [refreshingId, setRefreshingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [selectedIntegration, setSelectedIntegration] = useState(null);
  const [formData, setFormData] = useState({
    jiraUrl: '',
    jiraProjectKey: '',
    username: '',
    apiToken: ''
  });
  const [formErrors, setFormErrors] = useState({});
  const [showApiTokenHelp, setShowApiTokenHelp] = useState(false);
  
  // Load integrations on component mount
  useEffect(() => {
    if (loginUser && loginUser.jwtToken) {
      loadIntegrations();
    }
  }, [projectId, loginUser]);
  
  /**
   * Loads existing Jira integrations for the current project
   * Side effects: Updates integrations state and loading state
   * @async
   */
  const loadIntegrations = async () => {
    setLoading(true);
    try {
      const data = await getJiraIntegrationsForProject(projectId, loginUser.jwtToken);
      if (data) {
        setIntegrations(data);
        if (data.length > 0) {
          setSelectedIntegration(data[0]);
        }
      }
      setError(null);
    } catch (err) {
      console.error('Error loading Jira integrations:', err);
      setError('Failed to load Jira integrations. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  /**
   * Opens the dialog for adding new Jira integration
   * Side effects: Sets dialog open state to true
   */
  const handleOpenDialog = () => {
    setOpenDialog(true);
  };
  
  /**
   * Closes the Jira integration dialog and resets form state
   * Side effects: Closes dialog and resets form data and errors
   */
  const handleCloseDialog = () => {
    setOpenDialog(false);
    setFormData({
      jiraUrl: '',
      jiraProjectKey: '',
      username: '',
      apiToken: ''
    });
    setFormErrors({});
    setShowApiTokenHelp(false);
  };
  
  /**
   * Handles input field changes in the integration form
   * @param {Event} e - Change event from input elements
   */
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  /**
   * Validates the Jira integration form data
   * Side effects: Sets form errors state
   * @returns {boolean} True if form is valid, false otherwise
   */
  const validateForm = () => {
    const errors = {};
    
    if (!formData.jiraUrl) {
      errors.jiraUrl = 'Jira URL is required';
    } else if (!formData.jiraUrl.startsWith('https://')) {
      errors.jiraUrl = 'Jira URL must start with https://';
    }
    
    if (!formData.jiraProjectKey) {
      errors.jiraProjectKey = 'Project key is required';
    }
    
    if (!formData.username) {
      errors.username = 'Email is required';
    } else if (!formData.username.includes('@')) {
      errors.username = 'Please enter a valid email address';
    }
    
    if (!formData.apiToken) {
      errors.apiToken = 'API token is required';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  /**
   * Submits the Jira integration form to connect project with Jira
   * Side effects: Calls backend API, closes dialog, and reloads integrations
   * @param {Event} e - Form submission event
   * @async
   */
  const handleSubmit = async (e) => {
    e.preventDefault();

    console.log(formData);
    
    if (!validateForm()) {
      console.log("Form not passed validation");
      return;
    }
    
    setLoading(true);
    
    try {
      await syncProjectWithJira(
        projectId,
        formData.jiraUrl,
        formData.jiraProjectKey,
        formData.username,
        formData.apiToken,
        loginUser.jwtToken
      );
      
      handleCloseDialog();
      await loadIntegrations();
    } catch (err) {
      console.error('Error syncing with Jira:', err);
      setError('Failed to sync with Jira. Please check your credentials and try again.');
    } finally {
      setLoading(false);
    }
  };
  
  /**
   * Refreshes Jira integration data for the specified integration
   * Side effects: Updates integration data and reloads integrations list
   * @param {Object} integration - Integration object to refresh
   * @async
   */
  const handleRefresh = async (integration) => {
    setRefreshingId(integration.id);
    
    try {
      await refreshJiraIntegration(
        integration.id,
        projectId,
        integration.jiraUrl,
        integration.jiraProjectKey,
        '', // We don't have the username stored for security reasons
        '', // We don't have the API token stored for security reasons
        loginUser.jwtToken
      );
      
      await loadIntegrations();
    } catch (err) {
      console.error('Error refreshing Jira integration:', err);
      setError('Failed to refresh Jira integration. Please try again.');
    } finally {
      setRefreshingId(null);
    }
  };
  
  /**
   * Deletes a Jira integration from the project
   * Side effects: Removes integration and reloads integrations list
   * @param {string} integrationId - ID of the integration to delete
   * @async
   */
  const handleDelete = async (integrationId) => {
    setDeletingId(integrationId);
    
    try {
      await deleteJiraIntegration(integrationId, loginUser.jwtToken);
      await loadIntegrations();
    } catch (err) {
      console.error('Error deleting Jira integration:', err);
      setError('Failed to delete Jira integration. Please try again.');
    } finally {
      setDeletingId(null);
    }
  };
  
  /**
   * Selects an integration for detailed view and chart display
   * @param {Object} integration - Integration object to select
   */
  const handleSelectIntegration = (integration) => {
    setSelectedIntegration(integration);
  };
  
  /**
   * Formats date strings into readable format
   * @param {string} dateString - ISO date string to format
   * @returns {string} Formatted date string in locale format
   */
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleString();
  };
  
  /**
   * Renders status badge with appropriate color and severity
   * @param {string} status - Status string to render
   * @returns {React.ReactElement|null} Status badge component or null
   */
  const renderStatusBadge = (status) => {
    if (!status) return null;
    
    let color = 'info';
    if (status === 'SUCCESS') color = 'success';
    if (status === 'FAILED') color = 'error';
    if (status === 'IN_PROGRESS') color = 'warning';
    
    return (
      <Alert severity={color} sx={{ display: 'inline-flex', py: 0 }}>
        {status}
      </Alert>
    );
  };
  
  /**
   * Renders charts for the selected Jira integration
   * @returns {React.ReactElement|null} Charts grid component or null if no integration selected
   */
  const renderCharts = () => {
    if (!selectedIntegration) return null;
    
    const statusData = [
      { name: 'Open', value: selectedIntegration.openIssues || 0 },
      { name: 'In Progress', value: selectedIntegration.inProgressIssues || 0 },
      { name: 'Done', value: selectedIntegration.doneIssues || 0 }
    ];
    
    const priorityData = [
      { name: 'Blocker', value: selectedIntegration.blockerIssues || 0 },
      { name: 'Critical', value: selectedIntegration.criticalIssues || 0 },
      { name: 'Major', value: selectedIntegration.majorIssues || 0 },
      { name: 'Minor', value: selectedIntegration.minorIssues || 0 },
      { name: 'Trivial', value: selectedIntegration.trivialIssues || 0 }
    ];
    
    // Filter out zero values
    const filteredStatusData = statusData.filter(item => item.value > 0);
    const filteredPriorityData = priorityData.filter(item => item.value > 0);
    
    return (
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardHeader title="Issues by Status" />
            <CardContent>
              {filteredStatusData.length > 0 ? (
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={filteredStatusData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {filteredStatusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <RechartsTooltip formatter={(value, name) => [`${value} issues`, name]} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <Typography variant="body2" color="textSecondary">
                  No status data available
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card>
            <CardHeader title="Issues by Priority" />
            <CardContent>
              {filteredPriorityData.length > 0 ? (
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart
                    data={filteredPriorityData}
                    margin={{
                      top: 5,
                      right: 30,
                      left: 20,
                      bottom: 5,
                    }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <RechartsTooltip formatter={(value) => [`${value} issues`]} />
                    <Bar dataKey="value" fill="#8884d8">
                      {filteredPriorityData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <Typography variant="body2" color="textSecondary">
                  No priority data available
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    );
  };

  /**
   * Renders the Jira integration form dialog
   * @returns {React.ReactElement} Dialog component for adding new integrations
   */
  const renderFormDialog = () => {
    return (
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>Connect to Jira</DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ mb: 2 }}>
            Enter your Jira credentials to sync issues with this project. 
            Your credentials are used only for the API call and are not stored on our servers.
          </DialogContentText>
          
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                name="jiraUrl"
                label="Jira URL"
                fullWidth
                margin="normal"
                value={formData.jiraUrl}
                onChange={handleInputChange}
                placeholder="https://your-domain.atlassian.net"
                error={!!formErrors.jiraUrl}
                helperText={formErrors.jiraUrl || "Example: https://your-domain.atlassian.net"}
                required
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                name="jiraProjectKey"
                label="Jira Project Key"
                fullWidth
                margin="normal"
                value={formData.jiraProjectKey}
                onChange={handleInputChange}
                placeholder="PROJECT"
                error={!!formErrors.jiraProjectKey}
                helperText={formErrors.jiraProjectKey || "The project key as shown in Jira (e.g., PROJ)"}
                required
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                name="username"
                label="Email Address"
                fullWidth
                margin="normal"
                value={formData.username}
                onChange={handleInputChange}
                placeholder="your.email@company.com"
                error={!!formErrors.username}
                helperText={formErrors.username || "The email address you use to log in to Jira"}
                required
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                name="apiToken"
                label="API Token"
                fullWidth
                margin="normal"
                type="password"
                value={formData.apiToken}
                onChange={handleInputChange}
                error={!!formErrors.apiToken}
                helperText={
                  formErrors.apiToken || 
                  <span>
                    Your Atlassian API token 
                    <Button 
                      size="small" 
                      onClick={() => setShowApiTokenHelp(!showApiTokenHelp)}
                      sx={{ ml: 1 }}
                    >
                      {showApiTokenHelp ? 'Hide Help' : 'How to get it?'}
                    </Button>
                  </span>
                }
                required
              />
              
              {showApiTokenHelp && (
                <Box sx={{ mt: 1, p: 2, bgcolor: 'background.paper', borderRadius: 1, border: '1px solid #ddd' }}>
                  <Typography variant="subtitle2" gutterBottom>How to create an API token:</Typography>
                  <ol>
                    <li>Log in to <a href="https://id.atlassian.com/manage-profile/security/api-tokens" target="_blank" rel="noopener noreferrer">Atlassian account settings</a></li>
                    <li>Click "Create API token"</li>
                    <li>Enter a label (e.g., "Project Advisor Integration")</li>
                    <li>Click "Create" and copy your token</li>
                  </ol>
                  <Typography variant="caption" color="text.secondary">
                    Note: For security reasons, the token is shown only once. Store it securely.
                  </Typography>
                </Box>
              )}
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button 
            onClick={handleSubmit} 
            variant="contained" 
            color="primary" 
            disabled={loading}
          >
            {loading ? <CircularProgress size={24} /> : 'Connect'}
          </Button>
        </DialogActions>
      </Dialog>
    );
  };

  return (
    <div>
      <Typography variant="h4" gutterBottom>
        Jira Integration
      </Typography>
      
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={handleOpenDialog}
        >
          Connect to Jira
        </Button>
      </Box>
      
      {loading && !openDialog ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          {integrations.length === 0 ? (
            <Paper sx={{ p: 3, textAlign: 'center' }}>
              <Typography variant="body1" color="textSecondary">
                No Jira integrations found. Click "Connect to Jira" to add one.
              </Typography>
            </Paper>
          ) : (
            <>
              <Grid container spacing={3}>
                <Grid item xs={12} md={4}>
                  <Card sx={{ height: '100%' }}>
                    <CardHeader title="Connected Projects" />
                    <Divider />
                    <CardContent sx={{ p: 0 }}>
                      <List>
                        {integrations.map((integration) => (
                          <ListItem
                            key={integration.id}
                            button
                            selected={selectedIntegration && selectedIntegration.id === integration.id}
                            onClick={() => handleSelectIntegration(integration)}
                          >
                            <ListItemText
                              primary={integration.jiraProjectName || integration.jiraProjectKey}
                              secondary={`${integration.jiraUrl} • Last synced: ${formatDate(integration.lastSyncTime)}`}
                            />
                            <ListItemSecondaryAction>
                              <Tooltip title="Refresh">
                                <IconButton
                                  edge="end"
                                  aria-label="refresh"
                                  onClick={() => handleRefresh(integration)}
                                  disabled={refreshingId === integration.id}
                                >
                                  {refreshingId === integration.id ? (
                                    <CircularProgress size={20} />
                                  ) : (
                                    <RefreshIcon />
                                  )}
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Delete">
                                <IconButton
                                  edge="end"
                                  aria-label="delete"
                                  onClick={() => handleDelete(integration.id)}
                                  disabled={deletingId === integration.id}
                                >
                                  {deletingId === integration.id ? (
                                    <CircularProgress size={20} />
                                  ) : (
                                    <DeleteIcon />
                                  )}
                                </IconButton>
                              </Tooltip>
                            </ListItemSecondaryAction>
                          </ListItem>
                        ))}
                      </List>
                    </CardContent>
                  </Card>
                </Grid>
                
                <Grid item xs={12} md={8}>
                  {selectedIntegration ? (
                    <Card>
                      <CardHeader
                        title={selectedIntegration.jiraProjectName || selectedIntegration.jiraProjectKey}
                        subheader={`${selectedIntegration.totalIssues || 0} issues • ${renderStatusBadge(selectedIntegration.syncStatus)}`}
                        action={
                          <Tooltip title="Open in Jira">
                            <IconButton 
                              component="a" 
                              href={`${selectedIntegration.jiraUrl}/projects/${selectedIntegration.jiraProjectKey}`}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <LaunchIcon />
                            </IconButton>
                          </Tooltip>
                        }
                      />
                      <Divider />
                      <CardContent>
                        {renderCharts()}
                      </CardContent>
                    </Card>
                  ) : (
                    <Paper sx={{ p: 3, height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Typography variant="body1" color="textSecondary">
                        Select a Jira integration to view details
                      </Typography>
                    </Paper>
                  )}
                </Grid>
              </Grid>
            </>
          )}
        </>
      )}
      
      {renderFormDialog()}
    </div>
  );
};

export default ProjectJiraIntegration; 