/**
 * ProjectObjectives - Strategic Project Objectives Management Component
 * 
 * This is a page component that displays and manages strategic objectives for selected projects.
 * It provides a comprehensive table view of objective data including targets, current values,
 * status, and priority. The component integrates with project permissions to control access
 * and editing capabilities, and includes file upload functionality for bulk objective imports.
 * 
 * Role: Page component for viewing and managing project strategic objectives
 * Architecture: Uses Material-UI for table layout and integrates with ProjectPermissions context
 * Dependencies: Requires project selection, user authentication, and objective file upload component
 */
import React, { useState, useEffect } from 'react';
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
  Chip,
  IconButton,
  Tooltip,
  Autocomplete,
  TextField,
  FormHelperText
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import FileUpload from '../../../components/FileUpload';
import { 
  getAllObjectives, 
  getObjectivesByProject,
  deleteObjective,
  getAllProjects,
  associateObjectiveWithProject,
  canViewObjectives,
  canEditObjectives
} from '../../../utilityFunctions/BackendApis';
import { ProjectPermissionsProvider, useProjectPermissions } from '../ProjectPermissions';

/**
 * ProjectObjectivesContent - Inner component that handles objective display and management logic
 * @param {Object} props - Component props
 * @param {Object} props.loginUser - Current authenticated user information
 * @param {Object} props.selectedProject - Currently selected project object
 */
const ProjectObjectivesContent = ({ loginUser, selectedProject }) => {
  const { viewObjectives, editObjectives, loading: permissionsLoading, error: permissionsError } = useProjectPermissions();

  const [objectives, setObjectives] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  useEffect(() => {
    console.log("Permission status:", { viewObjectives, editObjectives, permissionsLoading, permissionsError });
    
    // Reset page when project changes
    setPage(0);
    
    if (selectedProject && viewObjectives) {
      fetchObjectivesByProject(selectedProject.id);
      setError(null);
    } else if (selectedProject && !viewObjectives && !permissionsLoading) {
      setError("You don't have permission to view objectives for this project");
      setObjectives([]);
    } else if (!selectedProject) {
      setObjectives([]);
      setError(null);
    }
  }, [selectedProject, viewObjectives, permissionsLoading]);

  /**
   * Fetches objective data for the selected project
   * Side effects: Updates objectives state and loading state
   * @param {string} projectId - ID of the project to fetch objectives for
   * @async
   */
  const fetchObjectivesByProject = async (projectId) => {
    setLoading(true);
    setError(null);

    try {
      const response = await getObjectivesByProject(projectId, loginUser.jwtToken);
      console.log("Objectives response:", response);

      if(!response) {
        console.log("Failed to fetch objectives for project");
        setLoading(false);
        setError("Failed to fetch objectives for project");
        return;
      }

      setObjectives(response);
    } catch (err) {
      setError(err.message || 'Failed to fetch objectives for project');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Deletes an objective from the project
   * Side effects: Removes objective from state and updates loading state
   * @param {string} id - ID of the objective to delete
   * @async
   */
  const handleDeleteObjective = async (id) => {
    if (!editObjectives) {
      setError("You don't have permission to delete objectives");
      return;
    }

    if (!window.confirm('Are you sure you want to delete this objective?')) {
      return;
    }

    try {
      const response = await deleteObjective({id: id}, loginUser.jwtToken);

      if(!response) {
        console.log("Failed to delete objective");
        setLoading(false);
        setError("Failed to delete objective");
        return;
      }

      setObjectives((prev) => prev.filter((obj) => obj.id !== id));
      setLoading(false);
    } catch (err) {
      setError(err.message || 'Failed to delete objective');
      setLoading(false);
    }
  };

  /**
   * Associates an objective with the current project
   * Side effects: Updates objective in state with new project association
   * @param {string} objectiveId - ID of the objective to associate
   * @param {string} projectId - ID of the project to associate with
   * @async
   */
  const handleAssociateWithProject = async (objectiveId, projectId) => {
    if (!editObjectives) {
      setError("You don't have permission to associate objectives with this project");
      return;
    }

    try {
      const response = await associateObjectiveWithProject(objectiveId, projectId, loginUser.jwtToken);
      if (response) {
        // Update the objective in the list
        setObjectives((prev) => 
          prev.map((obj) => (obj.id === objectiveId ? response : obj))
        );
      }
    } catch (err) {
      setError(err.message || 'Failed to associate objective with project');
    }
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
   * Handles completion of objective file upload
   * Side effects: Adds new objectives to existing list
   * @param {Array} newObjectives - Array of newly uploaded objective objects
   */
  const handleUploadComplete = (newObjectives) => {
    setObjectives((prev) => [...newObjectives, ...prev]);
  };

  /**
   * Formats date strings into readable format
   * @param {string} dateString - ISO date string to format
   * @returns {string} Formatted date string in locale format
   */
  const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString();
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

  return (
    <Box sx={{ my: 4 }}>
      {selectedProject && viewObjectives ? (
        <>
          {editObjectives && (
            <FileUpload 
              onUploadComplete={handleUploadComplete} 
              projectId={selectedProject.id}
              loginUser={loginUser} 
            />
          )}

          {error && (
            <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
              {error}
            </Alert>
          )}

          <Paper sx={{ width: '100%', overflow: 'hidden', mt: 3 }}>
            <TableContainer sx={{ maxHeight: 440 }}>
              <Table stickyHeader aria-label="objectives table">
                <TableHead>
                  <TableRow>
                    <TableCell>ID</TableCell>
                    <TableCell>Name</TableCell>
                    <TableCell>Description</TableCell>
                    <TableCell>Target Value</TableCell>
                    <TableCell>Current Value</TableCell>
                    <TableCell>Start Date</TableCell>
                    <TableCell>End Date</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Priority</TableCell>
                    {editObjectives && <TableCell align="right">Actions</TableCell>}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={editObjectives ? 10 : 9} align="center">
                        <CircularProgress size={24} />
                      </TableCell>
                    </TableRow>
                  ) : objectives.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={editObjectives ? 10 : 9} align="center">
                        No objectives found. Upload objectives to get started.
                      </TableCell>
                    </TableRow>
                  ) : (
                    objectives
                      .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                      .map((objective) => (
                        <TableRow key={objective.id} hover>
                          <TableCell>{objective.id}</TableCell>
                          <TableCell>{objective.objectiveName}</TableCell>
                          <TableCell>
                            {objective.description
                              ? objective.description.length > 50
                                ? `${objective.description.substring(0, 50)}...`
                                : objective.description
                              : 'No description'}
                          </TableCell>
                          <TableCell>{objective.targetValue}</TableCell>
                          <TableCell>{objective.currentValue}</TableCell>
                          <TableCell>{formatDate(objective.startDate)}</TableCell>
                          <TableCell>{formatDate(objective.endDate)}</TableCell>
                          <TableCell>
                            <Chip
                              label={objective.status || 'N/A'}
                              color={
                                objective.status === 'Completed'
                                  ? 'success'
                                  : objective.status === 'In Progress'
                                  ? 'primary'
                                  : objective.status === 'Not Started'
                                  ? 'default'
                                  : 'default'
                              }
                              size="small"
                            />
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={objective.priority || 'N/A'}
                              color={
                                objective.priority === 'High'
                                  ? 'error'
                                  : objective.priority === 'Medium'
                                  ? 'warning'
                                  : objective.priority === 'Low'
                                  ? 'info'
                                  : 'default'
                              }
                              size="small"
                            />
                          </TableCell>
                          {editObjectives && (
                            <TableCell align="right">
                              <Tooltip title="Delete">
                                <IconButton
                                  size="small"
                                  onClick={() => handleDeleteObjective(objective.id)}
                                >
                                  <DeleteIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            </TableCell>
                          )}
                        </TableRow>
                      ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              rowsPerPageOptions={[5, 10, 25, 50]}
              component="div"
              count={objectives.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
            />
          </Paper>
        </>
      ) : selectedProject ? (
        <Alert severity="warning">
          You don't have permission to view objectives for this project.
        </Alert>
      ) : (
        <Alert severity="info">
          Please select a project to view its objectives.
        </Alert>
      )}
    </Box>
  );
};

/**
 * ProjectObjectives - Main component for project objectives management
 * @param {Object} props - Component props
 * @param {Object} props.loginUser - Current authenticated user information
 */
const ProjectObjectives = (props) => {
  const { loginUser } = props;
  const [selectedProject, setSelectedProject] = useState(null);
  const [projects, setProjects] = useState([]);
  const [projectsLoading, setProjectsLoading] = useState(false);
  const [projectError, setProjectError] = useState(null);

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
      setProjectError('Failed to fetch projects');
    } finally {
      setProjectsLoading(false);
    }
  };

  return (
    <Container maxWidth="xl">
      <Typography variant="h4" component="h1" gutterBottom>
        Strategic Project Objectives
      </Typography>

      <Box sx={{ mb: 3 }}>
        <Autocomplete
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
              required
              error={projectError !== null}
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
        {projectError && (
          <FormHelperText error>{projectError}</FormHelperText>
        )}
      </Box>

      {/* Only create the ProjectPermissionsProvider when we have a selected project */}
      {selectedProject ? (
        <ProjectPermissionsProvider 
          projectId={selectedProject.id} 
          loginUser={loginUser}
        >
          <ProjectObjectivesContent 
            loginUser={loginUser}
            selectedProject={selectedProject}
          />
        </ProjectPermissionsProvider>
      ) : (
        <Alert severity="info">
          Please select a project to view its objectives.
        </Alert>
      )}
    </Container>
  );
};

export default ProjectObjectives; 