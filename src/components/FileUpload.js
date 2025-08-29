/**
 * File upload component with drag-and-drop functionality and column mapping capabilities.
 * 
 * This component provides a comprehensive file upload solution for CSV and Excel files,
 * specifically designed for importing objectives data into the system. It features
 * drag-and-drop file selection, automatic header extraction, column mapping interface,
 * and progress tracking during upload.
 * 
 * The component handles file validation, processes uploaded files to extract column
 * headers, allows users to map file columns to system fields, and manages the
 * upload process with real-time progress feedback. It's designed to work with
 * the objectives management system and integrates with backend APIs for file processing.
 * 
 * @component
 * @param {Object} props - Component props
 * @param {Object} props.loginUser - User authentication object containing JWT token
 * @param {string} props.projectId - Identifier for the project to associate uploaded objectives
 * @param {Function} props.onUploadComplete - Callback function executed after successful upload
 * @example
 * <FileUpload 
 *   loginUser={user} 
 *   projectId="123" 
 *   onUploadComplete={handleUploadComplete} 
 * />
 */
import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import {
  Box,
  Button,
  Typography,
  Paper,
  CircularProgress,
  Alert,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Grid,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  LinearProgress,
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import DeleteIcon from '@mui/icons-material/Delete';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { uploadObjectives, extractHeaders } from '../utilityFunctions/BackendApis';

const FileUpload = (props) => {

  const {loginUser, projectId, onUploadComplete} = props;

  const [file, setFile] = useState(null);
  const [fileHeaders, setFileHeaders] = useState([]);
  const [columnMappings, setColumnMappings] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [showMappingDialog, setShowMappingDialog] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Available entity fields for mapping
  const entityFields = [
    { value: 'objectiveName', label: 'Objective Name' },
    { value: 'description', label: 'Description' },
    { value: 'targetValue', label: 'Target Value' },
    { value: 'currentValue', label: 'Current Value' },
    { value: 'startDate', label: 'Start Date' },
    { value: 'endDate', label: 'End Date' },
    { value: 'status', label: 'Status' },
    { value: 'priority', label: 'Priority' },
    { value: 'owner', label: 'Owner' },
    { value: 'department', label: 'Department' },
    { value: 'category', label: 'Category' },
  ];

  /**
   * Handles file drop events and initiates file processing.
   * 
   * This function is triggered when files are dropped onto the upload area or selected
   * through the file picker. It validates file type and size, then processes the file
   * to extract column headers for mapping. The function handles various file formats
   * including CSV and Excel files, and provides appropriate error messages for
   * invalid files.
   * 
   * @param {File[]} acceptedFiles - Array of files dropped or selected by the user
   * @sideEffect Sets file state, triggers header extraction, shows mapping dialog, and manages loading states
   */
  const onDrop = useCallback(async (acceptedFiles) => {
    console.log("onDrop");
    setError(null);
    setSuccess(null);
    
    if (acceptedFiles.length === 0) {
      return;
    }
    
    const selectedFile = acceptedFiles[0];
    
    // Check file type
    const fileType = selectedFile.type;
    const validTypes = [
      'text/csv',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ];
    
    if (!validTypes.includes(fileType) && 
        !selectedFile.name.endsWith('.csv') && 
        !selectedFile.name.endsWith('.xls') && 
        !selectedFile.name.endsWith('.xlsx')) {
      setError('Please upload a CSV or Excel file');
      return;
    }
    
    // Check file size (max 10MB)
    if (selectedFile.size > 10 * 1024 * 1024) {
      setError('File size should be less than 10MB');
      return;
    }
    
    setFile(selectedFile);
    setLoading(true);
    
    try {
      // Extract headers from the file
      const formData = new FormData();
      formData.append('file', selectedFile);
      
      const response = await extractHeaders(formData, loginUser.jwtToken);

      console.log(response);

      if(!response) {
        console.log("Failed to extract headers");
        setLoading(false);
        setError("Failed to extract headers");
        return;
      }
      
      setFileHeaders(response.headers);
      setShowMappingDialog(true);
    } catch (err) {
        console.log(err);
        setError(err.message || 'Failed to process file');
    } finally {
      setLoading(false);
    }
  }, []);
  
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
      'application/vnd.ms-excel': ['.xls'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx']
    },
    multiple: false,
  });
  
  /**
   * Updates the column mapping configuration for a specific file header.
   * 
   * This function manages the relationship between file columns and system fields.
   * It allows users to specify which columns from their uploaded file correspond
   * to which fields in the system, enabling flexible data import regardless of
   * the original file structure.
   * 
   * @param {string} header - The column header from the uploaded file
   * @param {string} value - The corresponding system field identifier
   * @sideEffect Updates the columnMappings state with the new mapping configuration
   */
  const handleColumnMappingChange = (header, value) => {
    setColumnMappings((prev) => ({
      ...prev,
      [header]: value,
    }));
  };
  
  /**
   * Processes the file upload with column mappings and project association.
   * 
   * This function handles the final upload process after column mapping is complete.
   * It validates that a file is selected, column mappings exist, and a project
   * is specified. The function creates a FormData object with the file and mapping
   * information, simulates upload progress, and communicates with the backend API
   * to process the file and import objectives.
   * 
   * @sideEffect Manages loading states, upload progress, success/error messages, and triggers completion callback
   */
  const handleUpload = async () => {
    console.log("uploading file");

    if (!file) {
      console.log("no file selected");
      setError('Please select a file');
      return;
    }
    
    if (Object.keys(columnMappings).length === 0) {
      setError('Please map at least one column');
      return;
    }

    if (!projectId) {
      setError('Project selection is required');
      return;
    }
    
    setLoading(true);
    setError(null);
    setSuccess(null);
    
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      // Create request object
      const requestObj = {
        columnMappings: columnMappings,
        projectId: projectId
      };
      
      // Convert request object to JSON string
      formData.append('request', JSON.stringify(requestObj));
      
      // Simulate progress
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => {
          const newProgress = prev + Math.random() * 20;
          return newProgress > 90 ? 90 : newProgress;
        });
      }, 500);

      console.log(loginUser);
      
      const response = await uploadObjectives(formData, loginUser.jwtToken);
      
      clearInterval(progressInterval);
      setUploadProgress(100);
      
      if (!response) {
        console.log("Failed to upload file");
        setLoading(false);
        setError("Failed to upload file");
        return;
      }
      
      setSuccess(`File processed successfully. ${response.count} objectives imported.`);
      setShowMappingDialog(false);
      setColumnMappings({});
      
      if (onUploadComplete) {
        onUploadComplete(response.objectives);
      }
      
      // Reset after success
      setTimeout(() => {
        setFile(null);
        setFileHeaders([]);
        setUploadProgress(0);
      }, 3000);
    } catch (err) {
      setError(err.message || 'Failed to upload file');
      setUploadProgress(0);
    } finally {
      setLoading(false);
    }
  };
  
  /**
   * Cancels the upload process and resets component state.
   * 
   * This function provides a way for users to abort the upload process at any time.
   * It closes the mapping dialog and clears all file-related state, returning the
   * component to its initial state ready for a new file selection.
   * 
   * @sideEffect Closes mapping dialog and resets file, headers, and column mappings state
   */
  const handleCancel = () => {
    setShowMappingDialog(false);
    setFile(null);
    setFileHeaders([]);
    setColumnMappings({});
  };
  
  return (
    <Box sx={{ width: '100%', mb: 3 }}>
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
      
      <Paper
        {...getRootProps()}
        sx={{p: 3, textAlign: 'center', cursor: 'pointer', backgroundColor: isDragActive ? 'rgba(0, 0, 0, 0.04)' : 'white', border: '2px dashed', borderColor: isDragActive ? 'primary.main' : 'grey.400', borderRadius: 2, '&:hover': {borderColor: 'primary.main', backgroundColor: 'rgba(0, 0, 0, 0.04)'},}}>
        <input {...getInputProps()} />
        <CloudUploadIcon sx={{ fontSize: 48, color: 'primary.main', mb: 1 }} />
        {loading ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <CircularProgress size={24} sx={{ mb: 1 }} />
            <Typography>Processing file...</Typography>
          </Box>
        ) : (
          <>
            <Typography variant="h6" gutterBottom>
              {isDragActive ? 'Drop the file here' : 'Drag & drop a file here, or click to select'}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Supported formats: CSV, Excel (.xls, .xlsx)
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Maximum file size: 10MB
            </Typography>
          </>
        )}
        
        {file && !loading && (
          <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Chip
              label={file.name}
              onDelete={() => setFile(null)}
              color="primary"
              variant="outlined"
            />
          </Box>
        )}
      </Paper>
      
      {/* Column Mapping Dialog */}
      <Dialog open={showMappingDialog} fullWidth maxWidth="md">
        <DialogTitle>Map Columns to Fields</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
            Map the columns from your file to the corresponding fields in the system.
            You don't need to map every column.
          </Typography>
          
          <Grid container spacing={2}>
            {fileHeaders.map((header) => (
              <Grid item xs={12} sm={6} md={4} key={header}>
                <FormControl fullWidth size="small" sx={{ mb: 2 }}>
                  <InputLabel id={`mapping-label-${header}`}>{header}</InputLabel>
                  <Select
                    labelId={`mapping-label-${header}`}
                    value={columnMappings[header] || ''}
                    onChange={(e) => handleColumnMappingChange(header, e.target.value)}
                    label={header}
                  >
                    <MenuItem value="">
                      <em>Don't map</em>
                    </MenuItem>
                    {entityFields.map((field) => (
                      <MenuItem key={field.value} value={field.value}>
                        {field.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            ))}
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCancel} color="inherit">
            Cancel
          </Button>
          <Button
            onClick={handleUpload}
            color="primary"
            variant="contained"
            disabled={loading || Object.keys(columnMappings).length === 0}
          >
            {loading ? 'Uploading...' : 'Upload'}
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* Upload Progress */}
      {uploadProgress > 0 && (
        <Box sx={{ width: '100%', mt: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Box sx={{ width: '100%', mr: 1 }}>
              <LinearProgress variant="determinate" value={uploadProgress} />
            </Box>
            <Box sx={{ minWidth: 35 }}>
              <Typography variant="body2" color="text.secondary">
                {`${Math.round(uploadProgress)}%`}
              </Typography>
            </Box>
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default FileUpload; 