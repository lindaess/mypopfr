/**
 * ProjectMembers - Project Team Member Management Component
 * 
 * This is a utility component that manages project team members, roles, and permissions.
 * It provides functionality to add new members, remove existing members, and assign
 * project roles. The component integrates with user management systems and displays
 * member information in a table format with role-based access controls.
 * 
 * Role: Utility component for project team member management
 * Architecture: Uses Material-UI for table layout and dialog components
 * Dependencies: Requires project context, user authentication, and backend member APIs
 */
import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  CircularProgress,
  Alert,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Autocomplete
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import { 
  getProjectMembers,
  removeMemberFromProject,
  addMemberToProject,
  getAllProjectRoles
} from '../../utilityFunctions/BackendApis';
import { getAllUsernames } from '../../utilityFunctions/WellnessUtil';

/**
 * ProjectMembers component for managing project team members
 * @param {Object} props - Component props
 * @param {string} props.projectId - ID of the project to manage members for
 * @param {Object} props.loginUser - Current authenticated user information
 */
const ProjectMembers = ({ projectId, loginUser }) => {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [roles, setRoles] = useState([]);
  const [rolesLoading, setRolesLoading] = useState(false);
  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [newMember, setNewMember] = useState({
    userId: '',
    username: '',
    projectRoleId: ''
  });
  const [userOptions, setUserOptions] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [allUsernames, setAllUsernames] = useState([]);

  useEffect(() => {
    if (projectId) {
      fetchMembers();
      fetchRoles();
      fetchAllUsernames();
    }
  }, [projectId]);

  /**
   * Fetches project members data for the current project
   * Side effects: Updates members state and loading state
   * @async
   */
  const fetchMembers = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await getProjectMembers(projectId, loginUser.jwtToken);
      if (response) {
        setMembers(response);
      } else {
        setError('Failed to fetch project members');
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch project members');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Fetches available project roles for member assignment
   * Side effects: Updates roles state and loading state
   * @async
   */
  const fetchRoles = async () => {
    setRolesLoading(true);
    try {
      const response = await getAllProjectRoles(loginUser.jwtToken);
      if (response) {
        setRoles(response);
      }
    } catch (err) {
      console.error('Error fetching roles:', err);
    } finally {
      setRolesLoading(false);
    }
  };

  /**
   * Fetches all available usernames for member search
   * Side effects: Updates allUsernames state
   * @async
   */
  const fetchAllUsernames = async () => {
    try {
      const response = await getAllUsernames(loginUser.jwtToken);
      if (response) {
        setAllUsernames(response);
      }
    } catch (err) {
      console.error('Error fetching usernames:', err);
    }
  };

  /**
   * Removes a member from the project
   * Side effects: Removes member from state and shows success message
   * @param {string} userId - ID of the user to remove from project
   * @async
   */
  const handleRemoveMember = async (userId) => {
    if (!window.confirm('Are you sure you want to remove this member from the project?')) {
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await removeMemberFromProject(projectId, userId, loginUser.jwtToken);
      if (response) {
        setMembers(members.filter(member => member.userId !== userId));
        setSuccess('Member removed successfully');
      } else {
        setError('Failed to remove member');
      }
    } catch (err) {
      setError(err.message || 'Failed to remove member');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Adds a new member to the project with specified role
   * Side effects: Adds member to state, closes dialog, and shows success message
   * @async
   */
  const handleAddMember = async () => {
    if (!newMember.userId || !newMember.projectRoleId) {
      setError('Please select a user and role');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await addMemberToProject(
        projectId,
        newMember.userId,
        newMember.projectRoleId,
        loginUser.jwtToken
      );

      if (response) {
        setMembers([...members, response]);
        setSuccess('Member added successfully');
        setOpenAddDialog(false);
        setNewMember({
          userId: '',
          username: '',
          projectRoleId: ''
        });
      } else {
        setError('Failed to add member');
      }
    } catch (err) {
      setError(err.message || 'Failed to add member');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handles user search input and filters available users
   * Side effects: Updates userOptions state with filtered results
   * @param {string} query - Search query string
   * @async
   */
  const handleUserSearch = async (query) => {
    if (!query || query.length < 2) {
      setUserOptions([]);
      return;
    }

    setSearchLoading(true);
    try {
      // Filter usernames locally based on the search query
      const filteredUsers = allUsernames
        .filter(user => user.username.toLowerCase().includes(query.toLowerCase()))
        .map(user => ({
          id: user.username, // Using username as ID since that's what we have
          username: user.username,
          email: user.username // Since usernames are emails
        }));
      
      // Filter out users who are already members of the project
      const existingUserIds = members.map(member => member.userId);
      const filteredResults = filteredUsers.filter(user => !existingUserIds.includes(user.id));
      
      setUserOptions(filteredResults);
    } catch (err) {
      console.error('Error filtering users:', err);
      setUserOptions([]);
    } finally {
      setSearchLoading(false);
    }
  };

  return (
    <Box sx={{ mt: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h5">Project Members</Typography>
        <Button
          variant="contained"
          startIcon={<PersonAddIcon />}
          onClick={() => setOpenAddDialog(true)}
        >
          Add Member
        </Button>
      </Box>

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

      <Paper>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Username</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Role</TableCell>
                <TableCell>Owner</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} align="center">
                    <CircularProgress size={24} />
                  </TableCell>
                </TableRow>
              ) : members.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center">
                    No members found
                  </TableCell>
                </TableRow>
              ) : (
                members.map((member) => (
                  <TableRow key={member.id}>
                    <TableCell>{member.username}</TableCell>
                    <TableCell>{member.email}</TableCell>
                    <TableCell>{member.roleName}</TableCell>
                    <TableCell>{member.isOwner ? 'Yes' : 'No'}</TableCell>
                    <TableCell>
                      {!member.isOwner && (
                        <Tooltip title="Remove">
                          <IconButton
                            size="small"
                            onClick={() => handleRemoveMember(member.userId)}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Add Member Dialog */}
      <Dialog open={openAddDialog} onClose={() => setOpenAddDialog(false)}>
        <DialogTitle>Add Member to Project</DialogTitle>
        <DialogContent sx={{ minWidth: 400 }}>
          <Box sx={{ mt: 2 }}>
            <Autocomplete
              options={userOptions}
              getOptionLabel={(option) => `${option.username}`}
              loading={searchLoading}
              onChange={(event, value) => {
                if (value) {
                  setNewMember({
                    ...newMember,
                    userId: value.id,
                    username: value.username
                  });
                }
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Search User"
                  fullWidth
                  onChange={(e) => handleUserSearch(e.target.value)}
                  InputProps={{
                    ...params.InputProps,
                    endAdornment: (
                      <>
                        {searchLoading ? <CircularProgress color="inherit" size={20} /> : null}
                        {params.InputProps.endAdornment}
                      </>
                    ),
                  }}
                />
              )}
            />
          </Box>
          <Box sx={{ mt: 2 }}>
            <FormControl fullWidth>
              <InputLabel>Role</InputLabel>
              <Select
                value={newMember.projectRoleId}
                onChange={(e) => setNewMember({
                  ...newMember,
                  projectRoleId: e.target.value
                })}
                label="Role"
              >
                {rolesLoading ? (
                  <MenuItem disabled>Loading roles...</MenuItem>
                ) : (
                  roles.map((role) => (
                    <MenuItem key={role.id} value={role.id}>
                      {role.name}
                    </MenuItem>
                  ))
                )}
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenAddDialog(false)}>Cancel</Button>
          <Button 
            onClick={handleAddMember}
            variant="contained"
            disabled={loading}
          >
            {loading ? <CircularProgress size={24} /> : 'Add'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ProjectMembers; 