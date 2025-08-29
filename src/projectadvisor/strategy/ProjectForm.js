/**
 * ProjectForm - Project Creation and Editing Form Component
 * 
 * This is a utility component that provides a form interface for creating new projects
 * or editing existing project information. It handles form validation, submission to
 * backend APIs, and success/error state management. The component is reusable for both
 * create and edit operations based on the existingProject prop.
 * 
 * Role: Utility component for project data entry and modification
 * Architecture: Uses Material-UI form components with controlled inputs
 * Dependencies: Requires user authentication and backend API integration for project operations
 */
import React, { useState } from 'react';
import {
  Box,
  Button,
  TextField,
  Typography,
  Paper,
  Grid,
  Alert,
  CircularProgress
} from '@mui/material';
import { createProjectWithOwner, updateProject } from '../../utilityFunctions/BackendApis';

/**
 * ProjectForm component for creating and editing projects
 * @param {Object} props - Component props
 * @param {Object} props.loginUser - Current authenticated user information
 * @param {Object} props.existingProject - Existing project object for editing (null for creation)
 * @param {Function} props.onSuccess - Callback function when form submission succeeds
 */
const ProjectForm = ({ loginUser, existingProject, onSuccess }) => {
  const [project, setProject] = useState({
    name: existingProject?.name || '',
    description: existingProject?.description || '',
    clientId: existingProject?.clientId || 'default'
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  /**
   * Handles input field changes and updates form state
   * @param {Event} e - Change event from input elements
   */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setProject(prev => ({
      ...prev,
      [name]: value
    }));
  };

  /**
   * Handles form submission for project creation or update
   * Side effects: Validates form, calls backend API, and updates success/error states
   * @param {Event} e - Form submission event
   * @async
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!project.name.trim()) {
      setError('Project name is required');
      return;
    }
    
    setLoading(true);
    setError(null);
    setSuccess(null);
    
    try {
      let response;
      
      if (existingProject?.id) {
        // Update existing project
        response = await updateProject(existingProject.id, project, loginUser.jwtToken);
        if (response) {
          setSuccess('Project updated successfully');
        } else {
          setError('Failed to update project');
        }
      } else {
        // Create new project with current user as owner
        response = await createProjectWithOwner(project, loginUser.jwtToken);
        if (response) {
          setSuccess('Project created successfully');
          setProject({
            name: '',
            description: '',
            clientId: 'default'
          });
        } else {
          setError('Failed to create project');
        }
      }
      
      if (response && onSuccess) {
        onSuccess(response);
      }
    } catch (err) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Paper sx={{ p: 3, mb: 3 }}>
      <Typography variant="h5" gutterBottom>
        {existingProject ? 'Edit Project' : 'Create New Project'}
      </Typography>
      
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}
      
      {success && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess(null)}>
          {success}
        </Alert>
      )}
      
      <Box component="form" onSubmit={handleSubmit}>
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <TextField
              name="name"
              label="Project Name"
              value={project.name}
              onChange={handleChange}
              fullWidth
              required
              disabled={loading}
            />
          </Grid>
          
          <Grid item xs={12}>
            <TextField
              name="description"
              label="Project Description"
              value={project.description}
              onChange={handleChange}
              fullWidth
              multiline
              rows={4}
              disabled={loading}
            />
          </Grid>
          
          <Grid item xs={12}>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              disabled={loading}
              startIcon={loading ? <CircularProgress size={20} /> : null}
            >
              {existingProject ? 'Update Project' : 'Create Project'}
            </Button>
          </Grid>
        </Grid>
      </Box>
    </Paper>
  );
};

export default ProjectForm; 