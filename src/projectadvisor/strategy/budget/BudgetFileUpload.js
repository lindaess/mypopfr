/**
 * BudgetFileUpload - File Upload and Processing Component for Budget Data
 * 
 * This is a utility component that handles CSV and Excel file uploads for budget data import.
 * It provides drag-and-drop functionality, file validation, column mapping interface, and
 * upload progress tracking. The component integrates with the backend to extract headers
 * and process budget files for project management.
 * 
 * Role: Utility component for budget data import workflow
 * Architecture: Uses react-dropzone for file handling and Material-UI for interface elements
 * Dependencies: Requires project selection and user authentication for file processing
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
import { uploadBudgets, extractHeaders } from '../../../utilityFunctions/BackendApis';

/**
 * BudgetFileUpload component for handling budget file imports
 * @param {Object} props - Component props
 * @param {Object} props.loginUser - Current authenticated user information
 * @param {string} props.projectId - ID of the project to associate budget data with
 * @param {Function} props.onUploadComplete - Callback function when upload completes successfully
 */
const BudgetFileUpload = (props) => {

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
    { value: 'category', label: 'Category' },
    { value: 'subcategory', label: 'Subcategory' },
    { value: 'taskName', label: 'Task Name' },
    { value: 'resources', label: 'Resources' },
    { value: 'description', label: 'Description' },
    { value: 'estimatedCost', label: 'Estimated Cost' },
    { value: 'actualCost', label: 'Actual Cost' },
    { value: 'currency', label: 'Currency' },
    { value: 'startDate', label: 'Start Date' },
    { value: 'endDate', label: 'End Date' },
  ];

  /**
   * Handles file drop events from the dropzone
   * Side effects: Validates file, extracts headers, and shows mapping dialog
   * @param {Array} acceptedFiles - Array of accepted file objects from dropzone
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
   * Updates column mapping configuration when user selects field mappings
   * @param {string} header - File column header name
   * @param {string} value - Selected entity field value
   */
  const handleColumnMappingChange = (header, value) => {
    setColumnMappings((prev) => ({
      ...prev,
      [header]: value,
    }));
  };
  
  /**
   * Processes the file upload with column mappings to the backend
   * Side effects: Updates loading state, progress, and triggers success callback
   * @async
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
      
      const response = await uploadBudgets(formData, loginUser.jwtToken);
      
      clearInterval(progressInterval);
      setUploadProgress(100);
      
      if (!response) {
        console.log("Failed to upload file");
        setLoading(false);
        setError("Failed to upload file");
        return;
      }
      
      setSuccess(`File processed successfully. ${response.count} budget items imported.`);
      setShowMappingDialog(false);
      setColumnMappings({});
      
      if (onUploadComplete) {
        onUploadComplete(response.budgets);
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
   * Cancels the upload process and resets component state
   * Side effects: Closes dialog and resets file and mapping state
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
              {isDragActive ? 'Drop the budget file here' : 'Drag & drop a budget file here, or click to select'}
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
              deleteIcon={<DeleteIcon />}
              color="primary"
              variant="outlined"
            />
          </Box>
        )}
      </Paper>
      
      <Dialog open={showMappingDialog} fullWidth maxWidth="md">
        <DialogTitle>Map File Columns to Budget Fields</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
            Please map the columns from your file to the corresponding budget fields.
          </Typography>
          
          <Grid container spacing={2}>
            {fileHeaders.map((header) => (
              <Grid item xs={12} sm={6} md={4} key={header}>
                <FormControl fullWidth variant="outlined" size="small" sx={{ mb: 2 }}>
                  <InputLabel id={`mapping-label-${header}`}>{header}</InputLabel>
                  <Select
                    labelId={`mapping-label-${header}`}
                    value={columnMappings[header] || ''}
                    onChange={(e) => handleColumnMappingChange(header, e.target.value)}
                    label={header}
                  >
                    <MenuItem value="">
                      <em>Skip this column</em>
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
          
          {uploadProgress > 0 && (
            <Box sx={{ width: '100%', mt: 2 }}>
              <LinearProgress variant="determinate" value={uploadProgress} />
              <Typography variant="body2" color="textSecondary" align="center" sx={{ mt: 1 }}>
                {uploadProgress < 100 ? 'Uploading...' : 'Upload complete!'}
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCancel} color="primary">
            Cancel
          </Button>
          <Button
            onClick={handleUpload}
            color="primary"
            variant="contained"
            disabled={loading || uploadProgress > 0}
            startIcon={loading ? <CircularProgress size={20} /> : null}
          >
            Upload
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default BudgetFileUpload; 