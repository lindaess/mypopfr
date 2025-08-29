/**
 * ProjectBudgets - Project Budget Management Component
 * 
 * This is a page component that displays and manages budget items for selected projects.
 * It provides a comprehensive table view of budget data including categories, costs, dates,
 * and resources. The component integrates with project permissions to control access and
 * editing capabilities, and includes file upload functionality for bulk budget imports.
 * 
 * Role: Page component for viewing and managing project budgets
 * Architecture: Uses Material-UI for table layout and integrates with ProjectPermissions context
 * Dependencies: Requires project selection, user authentication, and budget file upload component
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
import BudgetFileUpload from './BudgetFileUpload';
import { 
  getBudgetsByProject,
  deleteBudget,
  getAllProjects,
  associateBudgetWithProject,
  canViewBudgets,
  canEditBudgets
} from '../../../utilityFunctions/BackendApis';
import { ProjectPermissionsProvider, useProjectPermissions } from '../ProjectPermissions';

/**
 * ProjectBudgetsContent - Inner component that handles budget display and management logic
 * @param {Object} props - Component props
 * @param {Object} props.loginUser - Current authenticated user information
 * @param {Object} props.selectedProject - Currently selected project object
 */
const ProjectBudgetsContent = ({ loginUser, selectedProject }) => {
  const { viewBudgets, editBudgets, loading: permissionsLoading, error: permissionsError } = useProjectPermissions();

  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  useEffect(() => {
    console.log("Permission status:", { viewBudgets, editBudgets, permissionsLoading, permissionsError });
    
    // Reset page when project changes
    setPage(0);
    
    if (selectedProject && viewBudgets) {
      fetchBudgetsByProject(selectedProject.id);
      setError(null);
    } else if (selectedProject && !viewBudgets && !permissionsLoading) {
      setError("You don't have permission to view budgets for this project");
      setBudgets([]);
    } else if (!selectedProject) {
      setBudgets([]);
      setError(null);
    }
  }, [selectedProject, viewBudgets, permissionsLoading]);

  /**
   * Fetches budget data for the selected project
   * Side effects: Updates budgets state and loading state
   * @param {string} projectId - ID of the project to fetch budgets for
   * @async
   */
  const fetchBudgetsByProject = async (projectId) => {
    setLoading(true);
    setError(null);

    try {
      const response = await getBudgetsByProject(projectId, loginUser.jwtToken);
      console.log("Budgets response:", response);

      if(!response) {
        console.log("Failed to fetch budgets for project");
        setLoading(false);
        setError("Failed to fetch budgets for project");
        return;
      }

      setBudgets(response);
    } catch (err) {
      setError(err.message || 'Failed to fetch budgets for project');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Deletes a budget item from the project
   * Side effects: Removes budget from state and updates loading state
   * @param {string} id - ID of the budget item to delete
   * @async
   */
  const handleDeleteBudget = async (id) => {
    if (!editBudgets) {
      setError("You don't have permission to delete budget items");
      return;
    }

    if (!window.confirm('Are you sure you want to delete this budget item?')) {
      return;
    }

    try {
      const response = await deleteBudget({id: id}, loginUser.jwtToken);

      if(!response) {
        console.log("Failed to delete budget");
        setLoading(false);
        setError("Failed to delete budget");
        return;
      }

      setBudgets((prev) => prev.filter((budget) => budget.id !== id));
      setLoading(false);
    } catch (err) {
      setError(err.message || 'Failed to delete budget');
      setLoading(false);
    }
  };

  /**
   * Associates a budget item with the current project
   * Side effects: Updates budget in state with new project association
   * @param {string} budgetId - ID of the budget item to associate
   * @param {string} projectId - ID of the project to associate with
   * @async
   */
  const handleAssociateWithProject = async (budgetId, projectId) => {
    if (!editBudgets) {
      setError("You don't have permission to associate budgets with this project");
      return;
    }

    try {
      const response = await associateBudgetWithProject(budgetId, projectId, loginUser.jwtToken);
      if (response) {
        // Update the budget in the list
        setBudgets((prev) => 
          prev.map((budget) => (budget.id === budgetId ? response : budget))
        );
      }
    } catch (err) {
      setError(err.message || 'Failed to associate budget with project');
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
   * Handles completion of budget file upload
   * Side effects: Adds new budgets to existing list
   * @param {Array} newBudgets - Array of newly uploaded budget objects
   */
  const handleUploadComplete = (newBudgets) => {
    setBudgets((prev) => [...newBudgets, ...prev]);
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

  /**
   * Formats currency amounts with appropriate currency symbol
   * @param {number} amount - Amount to format
   * @param {string} currency - Currency code (defaults to USD)
   * @returns {string} Formatted currency string
   */
  const formatCurrency = (amount, currency) => {
    if (amount === null || amount === undefined) return '';
    
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'USD',
    }).format(amount);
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
      {selectedProject && viewBudgets ? (
        <>
          {editBudgets && (
            <BudgetFileUpload 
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
              <Table stickyHeader aria-label="project budget table">
                <TableHead>
                  <TableRow>
                    <TableCell>Category</TableCell>
                    <TableCell>Subcategory</TableCell>
                    <TableCell>Task Name</TableCell>
                    <TableCell>Resources</TableCell>
                    <TableCell>Description</TableCell>
                    <TableCell>Estimated Cost</TableCell>
                    <TableCell>Actual Cost</TableCell>
                    <TableCell>Start Date</TableCell>
                    <TableCell>End Date</TableCell>
                    {editBudgets && <TableCell align="right">Actions</TableCell>}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={editBudgets ? 10 : 9} align="center">
                        <CircularProgress size={24} />
                      </TableCell>
                    </TableRow>
                  ) : budgets.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={editBudgets ? 10 : 9} align="center">
                        No budget items found. Upload a file to get started.
                      </TableCell>
                    </TableRow>
                  ) : (
                    budgets
                      .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                      .map((budget) => (
                        <TableRow key={budget.id} hover>
                          <TableCell>{budget.category || 'N/A'}</TableCell>
                          <TableCell>{budget.subcategory || 'N/A'}</TableCell>
                          <TableCell>{budget.taskName || 'N/A'}</TableCell>
                          <TableCell>{budget.resources || 'N/A'}</TableCell>
                          <TableCell>
                            {budget.description
                              ? budget.description.length > 50
                                ? `${budget.description.substring(0, 50)}...`
                                : budget.description
                              : 'N/A'}
                          </TableCell>
                          <TableCell>{formatCurrency(budget.estimatedCost, budget.currency)}</TableCell>
                          <TableCell>{formatCurrency(budget.actualCost, budget.currency)}</TableCell>
                          <TableCell>{formatDate(budget.startDate)}</TableCell>
                          <TableCell>{formatDate(budget.endDate)}</TableCell>
                          {editBudgets && (
                            <TableCell align="right">
                              <Tooltip title="Delete">
                                <IconButton
                                  size="small"
                                  onClick={() => handleDeleteBudget(budget.id)}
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
              count={budgets.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
            />
          </Paper>
        </>
      ) : selectedProject ? (
        <Alert severity="warning">
          You don't have permission to view budgets for this project.
        </Alert>
      ) : (
        <Alert severity="info">
          Please select a project to view its budget items.
        </Alert>
      )}
    </Box>
  );
};

/**
 * ProjectBudgets - Main component for project budget management
 * @param {Object} props - Component props
 * @param {Object} props.loginUser - Current authenticated user information
 */
const ProjectBudgets = (props) => {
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
        Project Budget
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
          <ProjectBudgetsContent 
            loginUser={loginUser}
            selectedProject={selectedProject}
          />
        </ProjectPermissionsProvider>
      ) : (
        <Alert severity="info">
          Please select a project to view its budget items.
        </Alert>
      )}
    </Container>
  );
};

export default ProjectBudgets; 