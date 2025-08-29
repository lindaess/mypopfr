/**
 * Projects - Project Management and Overview Component
 * 
 * This is a page component that provides comprehensive project management functionality.
 * It displays a list of projects, allows creation and editing of projects, manages project
 * members, and provides navigation to project-specific features like Jira integration
 * and Teams meetings. The component uses tabs to organize different project management views.
 * 
 * Role: Page component for project overview and management
 * Architecture: Uses Material-UI tabs and table layout with dialog components
 * Dependencies: Requires user authentication, project APIs, and various project management components
 */
import React, { useState, useEffect } from 'react';
import { useHistory, useLocation } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Button,
  CircularProgress,
  Alert,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tabs,
  Tab
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import GroupIcon from '@mui/icons-material/Group';
import IntegrationInstructionsIcon from '@mui/icons-material/IntegrationInstructions';
import VideocamIcon from '@mui/icons-material/Videocam';
import ProjectForm from './ProjectForm';
import ProjectMembers from './ProjectMembers';
import { getProjectsByClient, deleteProject } from '../../utilityFunctions/BackendApis';

/**
 * TabPanel - Utility component for tab content display
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Content to display in the tab panel
 * @param {number} props.value - Current tab value
 * @param {number} props.index - Index of this tab panel
 */
function TabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`project-tabpanel-${index}`}
      aria-labelledby={`project-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

/**
 * Projects component for project management and overview
 * @param {Object} props - Component props
 * @param {Object} props.loginUser - Current authenticated user information
 */
const Projects = (props) => {
  const { loginUser } = props;
  const history = useHistory();
  const location = useLocation();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [clientId, setClientId] = useState('default'); // In a real app, this would come from auth context
  const [showForm, setShowForm] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);
  const [tabValue, setTabValue] = useState(0);

  useEffect(() => {
    fetchProjects();
    
    // Check if we need to redirect after selecting a project
    const redirectTo = location.state?.redirectTo;
    if (redirectTo && projects.length > 0) {
      // Show a message that user needs to select a project
      setError(`Please select a project to continue to ${redirectTo}`);
    }
  }, [location]);

  /**
   * Fetches projects data for the current client
   * Side effects: Updates projects state and loading state
   * @async
   */
  const fetchProjects = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await getProjectsByClient({ clientId: clientId }, loginUser.jwtToken);
      
      if (!response) {
        console.log("Failed to fetch projects");
        setLoading(false);
        setError("Failed to fetch projects");
        return;
      }

      setProjects(response);
    } catch (err) {
      setError(err.message || 'Failed to fetch projects');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Initiates project creation process
   * Side effects: Shows project form and resets editing state
   */
  const handleCreateProject = () => {
    setEditingProject(null);
    setShowForm(true);
  };

  /**
   * Initiates project editing process
   * Side effects: Shows project form with existing project data
   * @param {Object} project - Project object to edit
   */
  const handleEditProject = (project) => {
    setEditingProject(project);
    setShowForm(true);
  };

  /**
   * Initiates project deletion process
   * Side effects: Sets project to delete and opens confirmation dialog
   * @param {Object} project - Project object to delete
   */
  const handleDeleteClick = (project) => {
    setProjectToDelete(project);
    setDeleteConfirmOpen(true);
  };

  /**
   * Confirms and executes project deletion
   * Side effects: Deletes project from backend and updates projects state
   * @async
   */
  const handleDeleteConfirm = async () => {
    if (!projectToDelete) return;

    setLoading(true);
    try {
      const response = await deleteProject(projectToDelete.id, loginUser.jwtToken);
      
      if (!response) {
        setError("Failed to delete project");
      } else {
        setProjects((prev) => prev.filter((p) => p.id !== projectToDelete.id));
      }
    } catch (err) {
      setError(err.message || 'Failed to delete project');
    } finally {
      setLoading(false);
      setDeleteConfirmOpen(false);
      setProjectToDelete(null);
    }
  };

  /**
   * Handles successful project form submission
   * Side effects: Updates projects list and closes form
   * @param {Object} project - Project object from form submission
   */
  const handleFormSuccess = (project) => {
    if (editingProject) {
      // Update existing project in the list
      setProjects((prev) => 
        prev.map((p) => (p.id === project.id ? project : p))
      );
    } else {
      // Add new project to the list
      setProjects((prev) => [project, ...prev]);
    }
    
    setShowForm(false);
    setEditingProject(null);
  };

  /**
   * Handles pagination page changes
   * @param {Event} event - Change event from pagination component
   * @param {number} newPage - New page number to navigate to
   */
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  /**
   * Handles pagination rows per page changes
   * @param {Event} event - Change event from pagination component
   */
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  /**
   * Selects a project for detailed view and member management
   * Side effects: Sets selected project and switches to members tab
   * @param {Object} project - Project object to select
   */
  const handleProjectSelect = (project) => {
    setSelectedProject(project);
    setTabValue(1); // Switch to members tab
  };

  /**
   * Handles tab changes in the project management interface
   * @param {Event} event - Change event from tabs component
   * @param {number} newValue - New tab value to switch to
   */
  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  /**
   * Navigates to Jira integration page for the specified project
   * Side effects: Changes route using React Router history
   * @param {Object} project - Project object to integrate with Jira
   */
  const handleJiraIntegration = (project) => {
    history.push(`/projectadvisor/strategy/jira-integration/${project.id}`);
  };

  /**
   * Navigates to Teams meetings page for the specified project
   * Side effects: Changes route using React Router history
   * @param {Object} project - Project object to manage meetings for
   */
  const handleTeamsMeetings = (project) => {
    history.push(`/projectadvisor/strategy/meetings/${project.id}`);
  };

  return (
    <Container maxWidth="xl">
      <Box sx={{ my: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Box>
            <Typography variant="h4" component="h1">
              Projects
            </Typography>
            <Typography variant="subtitle1" color="text.secondary">
              Manage your projects and access project-specific features like Jira Integration and Teams Meetings
            </Typography>
          </Box>
          
          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={handleCreateProject}
          >
            Create Project
          </Button>
        </Box>

        {showForm && (
          <ProjectForm 
            loginUser={loginUser}
            existingProject={editingProject}
            onSuccess={handleFormSuccess}
          />
        )}

        {error && (
          <Alert severity="info" sx={{ mb: 2 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        {selectedProject ? (
          <>
            <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
              <Tabs value={tabValue} onChange={handleTabChange} aria-label="project tabs">
                <Tab label="Project Details" id="project-tab-0" />
                <Tab label="Members" id="project-tab-1" />
              </Tabs>
            </Box>
            
            <TabPanel value={tabValue} index={0}>
              <Typography variant="h5" gutterBottom>
                {selectedProject.name}
              </Typography>
              <Typography variant="body1" paragraph>
                {selectedProject.description || 'No description provided.'}
              </Typography>
              <Button 
                variant="outlined" 
                onClick={() => setSelectedProject(null)}
                sx={{ mt: 2 }}
              >
                Back to Projects
              </Button>
            </TabPanel>
            
            <TabPanel value={tabValue} index={1}>
              <ProjectMembers 
                projectId={selectedProject.id} 
                loginUser={loginUser} 
              />
              <Button 
                variant="outlined" 
                onClick={() => setSelectedProject(null)}
                sx={{ mt: 2 }}
              >
                Back to Projects
              </Button>
            </TabPanel>
          </>
        ) : (
          <Paper sx={{ width: '100%', overflow: 'hidden' }}>
            <TableContainer sx={{ maxHeight: 440 }}>
              <Table stickyHeader aria-label="projects table">
                <TableHead>
                  <TableRow>
                    <TableCell>ID</TableCell>
                    <TableCell>Name</TableCell>
                    <TableCell>Description</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={4} align="center">
                        <CircularProgress size={24} />
                      </TableCell>
                    </TableRow>
                  ) : projects.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} align="center">
                        No projects found. Create a project to get started.
                      </TableCell>
                    </TableRow>
                  ) : (
                    projects
                      .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                      .map((project) => (
                        <TableRow key={project.id} hover>
                          <TableCell>{project.id}</TableCell>
                          <TableCell>{project.name}</TableCell>
                          <TableCell>
                            {project.description
                              ? project.description.length > 100
                                ? `${project.description.substring(0, 100)}...`
                                : project.description
                              : 'No description'}
                          </TableCell>
                          <TableCell align="right">
                            <Tooltip title="View Members">
                              <IconButton
                                size="small"
                                onClick={() => handleProjectSelect(project)}
                              >
                                <GroupIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Jira Integration - Connect project with Jira tasks">
                              <IconButton
                                size="small"
                                onClick={() => handleJiraIntegration(project)}
                              >
                                <IntegrationInstructionsIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Teams Meetings - Schedule and manage project meetings">
                              <IconButton
                                size="small"
                                onClick={() => handleTeamsMeetings(project)}
                              >
                                <VideocamIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Edit">
                              <IconButton
                                size="small"
                                onClick={() => handleEditProject(project)}
                              >
                                <EditIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete">
                              <IconButton
                                size="small"
                                onClick={() => handleDeleteClick(project)}
                              >
                                <DeleteIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </TableCell>
                        </TableRow>
                      ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              rowsPerPageOptions={[5, 10, 25, 50]}
              component="div"
              count={projects.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
            />
          </Paper>
        )}
      </Box>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
      >
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          Are you sure you want to delete the project "{projectToDelete?.name}"?
          This will also delete all associated objectives, budgets, and member assignments.
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteConfirmOpen(false)}>Cancel</Button>
          <Button onClick={handleDeleteConfirm} color="error">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default Projects; 