/**
 * ProjectMeetings - Microsoft Teams Meeting Management Component
 * 
 * This is a page component that manages integration between projects and Microsoft Teams
 * for meeting scheduling and management. It provides functionality to sync Teams meetings,
 * display meeting information, and manage meeting data including recordings and transcripts.
 * The component handles Azure authentication and displays meeting statistics and details.
 * 
 * Role: Page component for Teams meeting integration and management
 * Architecture: Uses Material-UI for interface and integrates with Azure Graph API
 * Dependencies: Requires project context, Azure credentials, and backend meeting APIs
 */
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
  syncProjectWithTeams,
  getMeetingsForProject,
  getMeetingsForProjectInDateRange,
  getMeetingById,
  deleteMeeting,
  loadMeetingsInDateRange,
  refreshTeamsMeetings
} from '../../../utilityFunctions/BackendApis';
// Fix the Auth import
import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  FormControlLabel,
  Grid,
  IconButton,
  Paper,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
// Replace the date picker imports
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DesktopDatePicker } from "@mui/x-date-pickers/DesktopDatePicker";
import dayjs from "dayjs";

import DeleteIcon from '@mui/icons-material/Delete';
import RefreshIcon from '@mui/icons-material/Refresh';
import AddIcon from '@mui/icons-material/Add';
import VideocamIcon from '@mui/icons-material/Videocam';
import PeopleIcon from '@mui/icons-material/People';
import EventIcon from '@mui/icons-material/Event';
import { Alert } from '@mui/material';

/**
 * ProjectMeetings component for managing Microsoft Teams meeting integrations
 * @param {Object} props - Component props
 * @param {Object} props.loginUser - Current authenticated user information
 */
const ProjectMeetings = ({ loginUser }) => {
  const { projectId } = useParams();
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [selectedMeeting, setSelectedMeeting] = useState(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [meetingToDelete, setMeetingToDelete] = useState(null);
  const [dateRange, setDateRange] = useState({
    startDate: dayjs().subtract(30, 'day').toDate(), // 30 days ago
    endDate: dayjs().add(30, 'day').toDate() // 30 days from now
  });
  const [formData, setFormData] = useState({
    clientId: '',
    clientSecret: '',
    tenantId: '',
    userEmail: '',
    includeRecordings: false,
    includeTranscripts: false,
    includeAttachments: false
  });
  const [formErrors, setFormErrors] = useState({});
  const [showAzureHelp, setShowAzureHelp] = useState(false);
  
  // Load meetings on component mount
  useEffect(() => {
    if (loginUser && loginUser.jwtToken) {
      loadMeetings();
    }
  }, [projectId, loginUser]);
  
  /**
   * Loads meetings data for the current project
   * Side effects: Updates meetings state and loading state
   * @async
   */
  const loadMeetings = async () => {
    setLoading(true);
    try {
      const data = await getMeetingsForProject(projectId, loginUser.jwtToken);
      if (data) {
        setMeetings(data);
      }
      setError(null);
    } catch (err) {
      console.error('Error loading meetings:', err);
      setError('Failed to load meetings. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  /**
   * Loads meetings within a specified date range
   * Side effects: Updates meetings state and loading state
   * @param {Date} startDate - Start date for meeting range
   * @param {Date} endDate - End date for meeting range
   * @async
   */
  const loadMeetingsInDateRangeHandler = async (startDate, endDate) => {
    setLoading(true);
    try {
      const data = await loadMeetingsInDateRange(
        projectId, 
        startDate.toISOString(), 
        endDate.toISOString(), 
        loginUser.jwtToken
      );
      if (data) {
        setMeetings(data);
      }
      setError(null);
    } catch (err) {
      console.error('Error loading meetings in date range:', err);
      setError('Failed to load meetings for the selected date range. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  /**
   * Refreshes Teams meetings data for the current project
   * Side effects: Updates meetings data and loading state
   * @async
   */
  const handleRefreshMeetings = async () => {
    setLoading(true);
    try {
      await refreshTeamsMeetings(
        projectId,
        dateRange.startDate.toISOString(),
        dateRange.endDate.toISOString(),
        false, // includeRecordings
        false, // includeTranscripts
        false, // includeAttachments
        loginUser.jwtToken
      );
      
      await loadMeetings();
      setError(null);
    } catch (err) {
      console.error('Error refreshing meetings:', err);
      setError('Failed to refresh meetings. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  /**
   * Opens the dialog for adding new Teams integration
   * Side effects: Sets dialog open state to true
   */
  const handleOpenDialog = () => {
    setOpenDialog(true);
  };
  
  /**
   * Closes the Teams integration dialog and resets form state
   * Side effects: Closes dialog and resets form data and errors
   */
  const handleCloseDialog = () => {
    setOpenDialog(false);
    setFormData({
      clientId: '',
      clientSecret: '',
      tenantId: '',
      userEmail: '',
      includeRecordings: false,
      includeTranscripts: false,
      includeAttachments: false
    });
    setFormErrors({});
    setShowAzureHelp(false);
  };
  
  /**
   * Handles input field changes in the integration form
   * @param {Event} e - Change event from input elements
   */
  const handleInputChange = (e) => {
    const { name, value, checked } = e.target;
    const newValue = e.target.type === 'checkbox' ? checked : value;
    setFormData({
      ...formData,
      [name]: newValue
    });
  };
  
  /**
   * Handles date range field changes for meeting filtering
   * @param {string} field - Field name ('startDate' or 'endDate')
   * @param {Date|Object} value - New date value (Date object or dayjs object)
   */
  const handleDateRangeChange = (field, value) => {
    setDateRange({
      ...dateRange,
      [field]: value instanceof Date ? value : value.toDate()
    });
  };
  
  /**
   * Validates the Teams integration form data
   * Side effects: Sets form errors state
   * @returns {boolean} True if form is valid, false otherwise
   */
  const validateForm = () => {
    const errors = {};
    
    if (!formData.clientId) {
      errors.clientId = 'Client ID is required';
    }
    
    if (!formData.clientSecret) {
      errors.clientSecret = 'Client Secret is required';
    }
    
    if (!formData.tenantId) {
      errors.tenantId = 'Tenant ID is required';
    }
    
    if (!formData.userEmail) {
      errors.userEmail = 'User email is required';
    } else if (!formData.userEmail.includes('@')) {
      errors.userEmail = 'Please enter a valid email address';
    }
    
    if (dateRange.startDate >= dateRange.endDate) {
      errors.dateRange = 'End date must be after start date';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  /**
   * Submits the Teams integration form to connect project with Teams
   * Side effects: Calls backend API, closes dialog, and reloads meetings
   * @param {Event} e - Form submission event
   * @async
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);
    
    try {
      await syncProjectWithTeams(
        projectId,
        formData.clientId,
        formData.clientSecret,
        formData.tenantId,
        formData.userEmail,
        dateRange.startDate.toISOString(),
        dateRange.endDate.toISOString(),
        formData.includeRecordings,
        formData.includeTranscripts,
        formData.includeAttachments,
        loginUser.jwtToken
      );
      
      handleCloseDialog();
      await loadMeetings();
    } catch (err) {
      console.error('Error syncing with Teams:', err);
      setError('Failed to sync with Teams. Please check your credentials and try again.');
    } finally {
      setLoading(false);
    }
  };
  
  /**
   * Initiates the meeting deletion process
   * Side effects: Sets meeting to delete and opens confirmation dialog
   * @param {Object} meeting - Meeting object to delete
   */
  const handleDeleteClick = (meeting) => {
    setMeetingToDelete(meeting);
    setDeleteConfirmOpen(true);
  };
  
  /**
   * Confirms and executes meeting deletion
   * Side effects: Deletes meeting from backend and updates meetings state
   * @async
   */
  const handleDeleteConfirm = async () => {
    if (!meetingToDelete) return;
    
    setDeletingId(meetingToDelete.id);
    
    try {
      await deleteMeeting(meetingToDelete.id, loginUser.jwtToken);
      setMeetings((prev) => prev.filter((m) => m.id !== meetingToDelete.id));
      setDeleteConfirmOpen(false);
      setMeetingToDelete(null);
    } catch (err) {
      console.error('Error deleting meeting:', err);
      setError('Failed to delete meeting. Please try again.');
    } finally {
      setDeletingId(null);
    }
  };
  
  /**
   * Selects a meeting for detailed view
   * @param {Object} meeting - Meeting object to select
   */
  const handleSelectMeeting = (meeting) => {
    setSelectedMeeting(meeting);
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
   * Formats duration in minutes to human-readable format
   * @param {number} minutes - Duration in minutes
   * @returns {string} Formatted duration string (e.g., "2h 30m")
   */
  const formatDuration = (minutes) => {
    if (!minutes) return 'N/A';
    
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    } else {
      return `${mins}m`;
    }
  };
  
  /**
   * Renders meeting type badge with appropriate color and icon
   * @param {string} type - Meeting type string
   * @returns {React.ReactElement|null} Meeting type badge component or null
   */
  const renderMeetingTypeBadge = (type) => {
    if (!type) return null;
    
    let color = 'default';
    if (type === 'ONLINE') color = 'primary';
    if (type === 'IN_PERSON') color = 'success';
    if (type === 'HYBRID') color = 'warning';
    
    return (
      <Chip 
        label={type} 
        color={color} 
        size="small" 
        icon={type === 'ONLINE' ? <VideocamIcon /> : <PeopleIcon />} 
      />
    );
  };

  /**
   * Renders the Teams integration form dialog
   * @returns {React.ReactElement} Dialog component for adding new integrations
   */
  const renderFormDialog = () => {
    return (
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>Connect to Microsoft Teams</DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ mb: 2 }}>
            Enter your Microsoft Azure credentials to sync meetings with this project.
            Your credentials are used only for the API call and are not stored on our servers.
          </DialogContentText>
          
          <Box sx={{ mb: 2 }}>
            <Button 
              size="small" 
              onClick={() => setShowAzureHelp(!showAzureHelp)}
              variant="outlined"
              color="info"
              sx={{ mb: 2 }}
            >
              {showAzureHelp ? 'Hide Azure Setup Instructions' : 'Show Azure Setup Instructions'}
            </Button>
            
            {showAzureHelp && (
              <Paper sx={{ p: 2, bgcolor: 'background.paper', borderRadius: 1, border: '1px solid #ddd' }}>
                <Typography variant="subtitle2" gutterBottom>How to set up Azure App Registration:</Typography>
                <ol>
                  <li>Go to the <a href="https://portal.azure.com/#blade/Microsoft_AAD_RegisteredApps/ApplicationsListBlade" target="_blank" rel="noopener noreferrer">Azure Portal App Registrations</a></li>
                  <li>Click "New registration"</li>
                  <li>Enter a name for your application</li>
                  <li>Select "Accounts in this organizational directory only" for supported account types</li>
                  <li>Click "Register"</li>
                  <li>Copy the "Application (client) ID" and "Directory (tenant) ID" from the overview page</li>
                  <li>Go to "Certificates & secrets" and create a new client secret</li>
                  <li>Copy the client secret value (it will only be shown once)</li>
                  <li>Go to "API permissions" and add the following Microsoft Graph permissions:
                    <ul>
                      <li>Calendars.Read</li>
                      <li>User.Read</li>
                    </ul>
                  </li>
                  <li>Click "Grant admin consent"</li>
                </ol>
                <Typography variant="caption" color="text.secondary">
                  Note: For security reasons, client secrets are shown only once. Store them securely.
                </Typography>
              </Paper>
            )}
          </Box>
          
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <TextField
                name="clientId"
                label="Azure Application (Client) ID"
                fullWidth
                margin="normal"
                value={formData.clientId}
                onChange={handleInputChange}
                error={!!formErrors.clientId}
                helperText={formErrors.clientId || "The Application ID from your Azure App Registration"}
                required
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                name="tenantId"
                label="Azure Directory (Tenant) ID"
                fullWidth
                margin="normal"
                value={formData.tenantId}
                onChange={handleInputChange}
                error={!!formErrors.tenantId}
                helperText={formErrors.tenantId || "The Directory ID from your Azure App Registration"}
                required
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                name="clientSecret"
                label="Client Secret"
                fullWidth
                margin="normal"
                type="password"
                value={formData.clientSecret}
                onChange={handleInputChange}
                error={!!formErrors.clientSecret}
                helperText={formErrors.clientSecret || "The client secret value from your Azure App Registration"}
                required
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                name="userEmail"
                label="User Email"
                fullWidth
                margin="normal"
                value={formData.userEmail}
                onChange={handleInputChange}
                error={!!formErrors.userEmail}
                helperText={formErrors.userEmail || "The email of the user whose calendar to access"}
                required
              />
            </Grid>
            
            <Grid item xs={12}>
              <Typography variant="subtitle2" gutterBottom>
                Date Range for Meetings
              </Typography>
              
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <DesktopDatePicker
                      label="Start Date"
                      inputFormat="MM/DD/YYYY"
                      value={dayjs(dateRange.startDate)}
                      onChange={(newValue) => handleDateRangeChange('startDate', newValue)}
                      renderInput={(params) => 
                        <TextField 
                          {...params} 
                          fullWidth 
                          margin="normal"
                          error={!!formErrors.dateRange}
                        />
                      }
                    />
                  </LocalizationProvider>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <DesktopDatePicker
                      label="End Date"
                      inputFormat="MM/DD/YYYY"
                      value={dayjs(dateRange.endDate)}
                      onChange={(newValue) => handleDateRangeChange('endDate', newValue)}
                      renderInput={(params) => 
                        <TextField 
                          {...params} 
                          fullWidth 
                          margin="normal"
                          error={!!formErrors.dateRange}
                          helperText={formErrors.dateRange}
                        />
                      }
                    />
                  </LocalizationProvider>
                </Grid>
              </Grid>
            </Grid>
            
            <Grid item xs={12}>
              <Typography variant="subtitle2" gutterBottom>
                Additional Options
              </Typography>
              
              <Grid container spacing={2}>
                <Grid item xs={12} md={4}>
                  <FormControlLabel
                    control={
                      <Switch
                        name="includeAttachments"
                        checked={formData.includeAttachments}
                        onChange={handleInputChange}
                        color="primary"
                      />
                    }
                    label="Include Attachments"
                  />
                </Grid>
                
                <Grid item xs={12} md={4}>
                  <FormControlLabel
                    control={
                      <Switch
                        name="includeRecordings"
                        checked={formData.includeRecordings}
                        onChange={handleInputChange}
                        color="primary"
                      />
                    }
                    label="Include Recordings"
                  />
                </Grid>
                
                <Grid item xs={12} md={4}>
                  <FormControlLabel
                    control={
                      <Switch
                        name="includeTranscripts"
                        checked={formData.includeTranscripts}
                        onChange={handleInputChange}
                        color="primary"
                      />
                    }
                    label="Include Transcripts"
                  />
                </Grid>
              </Grid>
              
              <Typography variant="caption" color="text.secondary">
                Note: Including recordings and transcripts requires additional permissions in Azure.
              </Typography>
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
        Project Meetings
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
          Sync Teams Meetings
        </Button>
        
        <LocalizationProvider dateAdapter={AdapterDayjs}>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <DesktopDatePicker
              label="From"
              inputFormat="MM/DD/YYYY"
              value={dayjs(dateRange.startDate)}
              onChange={(newValue) => handleDateRangeChange('startDate', newValue)}
              renderInput={(params) => <TextField size="small" {...params} />}
            />
            <DesktopDatePicker
              label="To"
              inputFormat="MM/DD/YYYY"
              value={dayjs(dateRange.endDate)}
              onChange={(newValue) => handleDateRangeChange('endDate', newValue)}
              renderInput={(params) => <TextField size="small" {...params} />}
            />
            <Button 
              variant="outlined" 
              onClick={() => loadMeetingsInDateRangeHandler(dateRange.startDate, dateRange.endDate)}
              disabled={loading}
            >
              Filter
            </Button>
            <Tooltip title="Refresh meetings">
              <IconButton 
                color="primary" 
                onClick={handleRefreshMeetings}
                disabled={loading}
              >
                <RefreshIcon />
              </IconButton>
            </Tooltip>
          </Box>
        </LocalizationProvider>
      </Box>
      
      {loading && !openDialog ? (
        <CircularProgress />
      ) : (
        <>
          {meetings.length === 0 ? (
            <Alert severity="info">
              No meetings found. Sync with Microsoft Teams to see your project meetings.
            </Alert>
          ) : (
            <Grid container spacing={3}>
              <Grid item xs={12} md={selectedMeeting ? 6 : 12}>
                <Card>
                  <CardHeader title="Meetings" />
                  <CardContent>
                    <TableContainer component={Paper}>
                      <Table>
                        <TableHead>
                          <TableRow>
                            <TableCell>Subject</TableCell>
                            <TableCell>Start Time</TableCell>
                            <TableCell>Type</TableCell>
                            <TableCell>Organizer</TableCell>
                            <TableCell>Actions</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {meetings.map((meeting) => (
                            <TableRow 
                              key={meeting.id} 
                              hover
                              selected={selectedMeeting?.id === meeting.id}
                              onClick={() => handleSelectMeeting(meeting)}
                            >
                              <TableCell>{meeting.subject || 'Untitled'}</TableCell>
                              <TableCell>{formatDate(meeting.startTime)}</TableCell>
                              <TableCell>{renderMeetingTypeBadge(meeting.meetingType)}</TableCell>
                              <TableCell>{meeting.organizerName || meeting.organizerEmail || 'Unknown'}</TableCell>
                              <TableCell>
                                <Tooltip title="Delete">
                                  <IconButton 
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleDeleteClick(meeting);
                                    }}
                                    disabled={deletingId === meeting.id}
                                    size="small"
                                  >
                                    {deletingId === meeting.id ? (
                                      <CircularProgress size={24} />
                                    ) : (
                                      <DeleteIcon fontSize="small" />
                                    )}
                                  </IconButton>
                                </Tooltip>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </CardContent>
                </Card>
              </Grid>
              
              {selectedMeeting && (
                <Grid item xs={12} md={6}>
                  <Card>
                    <CardHeader 
                      title={selectedMeeting.subject || 'Untitled Meeting'}
                      subheader={formatDate(selectedMeeting.startTime)}
                      action={renderMeetingTypeBadge(selectedMeeting.meetingType)}
                    />
                    <CardContent>
                      <Grid container spacing={2}>
                        <Grid item xs={12} md={6}>
                          <Typography variant="subtitle1">Meeting Information</Typography>
                          <Typography variant="body2">
                            <strong>Start:</strong> {formatDate(selectedMeeting.startTime)}
                          </Typography>
                          <Typography variant="body2">
                            <strong>End:</strong> {formatDate(selectedMeeting.endTime)}
                          </Typography>
                          <Typography variant="body2">
                            <strong>Duration:</strong> {formatDuration(selectedMeeting.durationMinutes)}
                          </Typography>
                          <Typography variant="body2">
                            <strong>Location:</strong> {selectedMeeting.location || 'N/A'}
                          </Typography>
                          {selectedMeeting.onlineMeetingUrl && (
                            <Typography variant="body2">
                              <strong>Meeting URL:</strong>{' '}
                              <a href={selectedMeeting.onlineMeetingUrl} target="_blank" rel="noopener noreferrer">
                                Join Meeting
                              </a>
                            </Typography>
                          )}
                          {selectedMeeting.isRecurring && (
                            <Typography variant="body2">
                              <strong>Recurring:</strong> Yes
                            </Typography>
                          )}
                          {selectedMeeting.isCancelled && (
                            <Typography variant="body2" color="error">
                              <strong>Cancelled:</strong> Yes
                            </Typography>
                          )}
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <Typography variant="subtitle1">Attendees</Typography>
                          <Typography variant="body2">
                            <strong>Total:</strong> {selectedMeeting.attendeeCount || 0}
                          </Typography>
                          <Typography variant="body2">
                            <strong>Accepted:</strong> {selectedMeeting.acceptedCount || 0}
                          </Typography>
                          <Typography variant="body2">
                            <strong>Declined:</strong> {selectedMeeting.declinedCount || 0}
                          </Typography>
                          <Typography variant="body2">
                            <strong>Tentative:</strong> {selectedMeeting.tentativeCount || 0}
                          </Typography>
                        </Grid>
                      </Grid>
                      
                      {selectedMeeting.meetingNotes && (
                        <>
                          <Divider sx={{ my: 2 }} />
                          <Typography variant="subtitle1">Meeting Notes</Typography>
                          <Paper sx={{ p: 2, mt: 1, maxHeight: 200, overflow: 'auto' }}>
                            <div dangerouslySetInnerHTML={{ __html: selectedMeeting.meetingNotes }} />
                          </Paper>
                        </>
                      )}
                      
                      <Box sx={{ mt: 2 }}>
                        {selectedMeeting.recordingUrl && (
                          <Button 
                            variant="outlined" 
                            color="primary" 
                            href={selectedMeeting.recordingUrl} 
                            target="_blank"
                            sx={{ mr: 1 }}
                          >
                            View Recording
                          </Button>
                        )}
                        {selectedMeeting.transcriptUrl && (
                          <Button 
                            variant="outlined" 
                            color="primary" 
                            href={selectedMeeting.transcriptUrl} 
                            target="_blank"
                          >
                            View Transcript
                          </Button>
                        )}
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              )}
            </Grid>
          )}
        </>
      )}
      
      {renderFormDialog()}
      
      {/* Delete confirmation dialog */}
      <Dialog
        open={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
      >
        <DialogTitle>Delete Meeting</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this meeting? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteConfirmOpen(false)}>Cancel</Button>
          <Button onClick={handleDeleteConfirm} color="error" autoFocus>
            {deletingId ? <CircularProgress size={24} /> : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default ProjectMeetings; 