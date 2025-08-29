/**
 * AssessmentDashboard - Project Assessment Visualization Component
 * 
 * This is a page component that displays comprehensive project assessment data in an interactive dashboard format.
 * It renders various charts and visualizations including pie charts, radar charts, and bar charts to help
 * stakeholders understand project health, risks, and performance metrics.
 * 
 * Role: Page component for displaying detailed project assessment analytics
 * Architecture: Integrates with Chart.js for data visualization and uses Material-UI for layout
 * Dependencies: Requires assessment data from LLM analysis and project information
 */
import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Typography, 
  Grid, 
  Card, 
  CardContent, 
  CircularProgress,
  Paper,
  Button,
  Chip
} from '@mui/material';
import { useParams, useHistory } from 'react-router-dom';
import { getProjectById, getAssessmentById } from '../../../utilityFunctions/BackendApis';
import Colors from '../../../components/ui/Colors';
import CustomLoader from '../../../components/CustomLoader';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';
import WarningIcon from '@mui/icons-material/Warning';
import InfoIcon from '@mui/icons-material/Info';
import { format } from 'date-fns';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  RadialLinearScale,
  PointElement,
  LineElement,
} from 'chart.js';
import { Bar, Pie, Radar } from 'react-chartjs-2';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  RadialLinearScale,
  PointElement,
  LineElement
);

/**
 * AssessmentDashboard component for visualizing project assessment data
 * @param {Object} props - Component props
 * @param {Object} props.loginUser - Current authenticated user information
 */
export default function AssessmentDashboard(props) {
  const { loginUser } = props;
  const { assessmentId } = useParams();
  const history = useHistory();
  
  const [loading, setLoading] = useState(true);
  const [assessment, setAssessment] = useState(null);
  const [project, setProject] = useState(null);
  
  useEffect(() => {
    fetchAssessmentData();
  }, [assessmentId]);
  
  /**
   * Fetches assessment and project data from the backend
   * Side effects: Updates loading state, assessment data, and project data
   * @async
   */
  const fetchAssessmentData = async () => {
    setLoading(true);
    try {
      // Get the assessment by ID
      const foundAssessment = await getAssessmentById(parseInt(assessmentId), loginUser.jwtToken);
      if (foundAssessment) {
        setAssessment(foundAssessment);
        
        // Get the project details
        const projectData = await getProjectById(foundAssessment.projectId, loginUser.jwtToken);
        if (projectData) {
          setProject(projectData);
        }
      }
    } catch (err) {
      console.error('Error fetching assessment data:', err);
    } finally {
      setLoading(false);
    }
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
   * Determines the appropriate color for project health status
   * @param {string} status - Project health status string
   * @returns {string} Color value for the status indicator
   */
  const getHealthStatusColor = (status) => {
    if (!status) return Colors.gray;
    
    const lowerStatus = status.toLowerCase();
    if (lowerStatus.includes('on track') || lowerStatus.includes('good') || lowerStatus.includes('healthy')) {
      return Colors.success;
    } else if (lowerStatus.includes('risk') || lowerStatus.includes('warning') || lowerStatus.includes('caution')) {
      return Colors.warning;
    } else if (lowerStatus.includes('intervention') || lowerStatus.includes('critical') || lowerStatus.includes('danger')) {
      return Colors.error;
    } else {
      return Colors.info;
    }
  };
  
  /**
   * Returns the appropriate icon component for project health status
   * @param {string} status - Project health status string
   * @returns {React.ReactElement} Material-UI icon component
   */
  const getHealthStatusIcon = (status) => {
    if (!status) return <InfoIcon />;
    
    const lowerStatus = status.toLowerCase();
    if (lowerStatus.includes('on track') || lowerStatus.includes('good') || lowerStatus.includes('healthy')) {
      return <CheckCircleIcon />;
    } else if (lowerStatus.includes('risk') || lowerStatus.includes('warning') || lowerStatus.includes('caution')) {
      return <WarningIcon />;
    } else if (lowerStatus.includes('intervention') || lowerStatus.includes('critical') || lowerStatus.includes('danger')) {
      return <ErrorIcon />;
    } else {
      return <InfoIcon />;
    }
  };
  
  /**
   * Navigates back to the project assessments list
   * Side effects: Changes route using React Router history
   */
  const goBack = () => {
    history.push('/projectadvisor/strategy/project-assessments');
  };
  
  /**
   * Prepares chart data from assessment information for visualization
   * @returns {Object|null} Chart data object with category, radar, and comparison datasets, or null if no assessment
   */
  const prepareChartData = () => {
    if (!assessment) return null;
    
    // Prepare data for the category distribution chart
    const categoryData = {
      labels: ['Key Insights', 'Deviations & Risks', 'Proper Activities', 'Potential Blockers', 'Recommendations'],
      datasets: [
        {
          label: 'Number of Items',
          data: [
            assessment.keyInsights?.length || 0,
            assessment.deviationsAndRisks?.length || 0,
            assessment.properActivities?.length || 0,
            assessment.potentialBlockers?.length || 0,
            assessment.recommendations?.length || 0
          ],
          backgroundColor: [
            'rgba(54, 162, 235, 0.6)',
            'rgba(255, 99, 132, 0.6)',
            'rgba(75, 192, 192, 0.6)',
            'rgba(255, 159, 64, 0.6)',
            'rgba(153, 102, 255, 0.6)'
          ],
          borderColor: [
            'rgba(54, 162, 235, 1)',
            'rgba(255, 99, 132, 1)',
            'rgba(75, 192, 192, 1)',
            'rgba(255, 159, 64, 1)',
            'rgba(153, 102, 255, 1)'
          ],
          borderWidth: 1
        }
      ]
    };
    
    // Prepare data for the risk vs. proper activities radar chart
    const radarData = {
      labels: ['Insights', 'Risks', 'Activities', 'Blockers', 'Recommendations'],
      datasets: [
        {
          label: 'Assessment Distribution',
          data: [
            assessment.keyInsights?.length || 0,
            assessment.deviationsAndRisks?.length || 0,
            assessment.properActivities?.length || 0,
            assessment.potentialBlockers?.length || 0,
            assessment.recommendations?.length || 0
          ],
          backgroundColor: 'rgba(54, 162, 235, 0.2)',
          borderColor: 'rgba(54, 162, 235, 1)',
          borderWidth: 2,
          pointBackgroundColor: 'rgba(54, 162, 235, 1)',
          pointBorderColor: '#fff',
          pointHoverBackgroundColor: '#fff',
          pointHoverBorderColor: 'rgba(54, 162, 235, 1)'
        }
      ]
    };
    
    // Prepare data for the risk vs. proper activities comparison chart
    const comparisonData = {
      labels: ['Risks vs. Activities', 'Blockers vs. Recommendations'],
      datasets: [
        {
          label: 'Risks & Blockers',
          data: [
            assessment.deviationsAndRisks?.length || 0,
            assessment.potentialBlockers?.length || 0
          ],
          backgroundColor: 'rgba(255, 99, 132, 0.6)',
          borderColor: 'rgba(255, 99, 132, 1)',
          borderWidth: 1
        },
        {
          label: 'Activities & Recommendations',
          data: [
            assessment.properActivities?.length || 0,
            assessment.recommendations?.length || 0
          ],
          backgroundColor: 'rgba(75, 192, 192, 0.6)',
          borderColor: 'rgba(75, 192, 192, 1)',
          borderWidth: 1
        }
      ]
    };
    
    return {
      categoryData,
      radarData,
      comparisonData
    };
  };
  
  const chartData = prepareChartData();
  
  return (
    <Box sx={{ display: "flex", justifyContent: "center", width: "100%", height: "100%" }}>
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", width: {xs: "90%", sm: "90%", md: "95%"}, height: "90%", textAlign: "center", marginTop: { xs: "1.3rem", sm: 0 }}}>
        {loading ? <CustomLoader /> : (
          <Grid container direction="row" sx={{justifyContent: "center", mt: "2.3rem", width: "100%"}}>
            <Grid item xs={12} sx={{display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3}}>
              <Button 
                variant="outlined" 
                startIcon={<ArrowBackIcon />} 
                onClick={goBack}
              >
                Back to Assessments
              </Button>
              <Typography variant="h5" sx={{fontWeight: 'bold'}}>
                Assessment Dashboard
              </Typography>
            </Grid>
            
            {assessment && project && (
              <>
                <Grid item xs={12} sx={{mb: 3}}>
                  <Paper elevation={3} sx={{p: 3}}>
                    <Grid container spacing={2} alignItems="center">
                      <Grid item xs={12} md={6} sx={{textAlign: 'left'}}>
                        <Typography variant="h6" sx={{fontWeight: 'bold'}}>
                          {project.name}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Assessment Date: {formatDate(assessment.creationTime)}
                        </Typography>
                      </Grid>
                      <Grid item xs={12} md={6} sx={{display: 'flex', justifyContent: {xs: 'flex-start', md: 'flex-end'}}}>
                        <Chip 
                          icon={getHealthStatusIcon(assessment.projectHealthSummary)}
                          label={assessment.projectHealthSummary}
                          sx={{
                            bgcolor: getHealthStatusColor(assessment.projectHealthSummary) + '20',
                            color: getHealthStatusColor(assessment.projectHealthSummary),
                            fontWeight: 'bold',
                            fontSize: '1rem',
                            py: 2
                          }}
                        />
                      </Grid>
                    </Grid>
                  </Paper>
                </Grid>
                
                <Grid item xs={12} md={6} sx={{mb: 3}}>
                  <Card sx={{height: '100%'}}>
                    <CardContent>
                      <Typography variant="h6" sx={{mb: 2, fontWeight: 'bold'}}>
                        Assessment Categories Distribution
                      </Typography>
                      {chartData && <Pie data={chartData.categoryData} options={{
                        responsive: true,
                        plugins: {
                          legend: {
                            position: 'bottom',
                          },
                        }
                      }} />}
                    </CardContent>
                  </Card>
                </Grid>
                
                <Grid item xs={12} md={6} sx={{mb: 3}}>
                  <Card sx={{height: '100%'}}>
                    <CardContent>
                      <Typography variant="h6" sx={{mb: 2, fontWeight: 'bold'}}>
                        Assessment Profile
                      </Typography>
                      {chartData && <Radar data={chartData.radarData} options={{
                        responsive: true,
                        scales: {
                          r: {
                            beginAtZero: true,
                          }
                        }
                      }} />}
                    </CardContent>
                  </Card>
                </Grid>
                
                <Grid item xs={12} sx={{mb: 3}}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6" sx={{mb: 2, fontWeight: 'bold'}}>
                        Risks vs. Activities Comparison
                      </Typography>
                      {chartData && <Bar data={chartData.comparisonData} options={{
                        responsive: true,
                        plugins: {
                          legend: {
                            position: 'top',
                          },
                        },
                        scales: {
                          y: {
                            beginAtZero: true
                          }
                        }
                      }} />}
                    </CardContent>
                  </Card>
                </Grid>
                
                <Grid item xs={12}>
                  <Card>
                    <CardContent sx={{textAlign: 'left'}}>
                      <Typography variant="h6" sx={{mb: 2, fontWeight: 'bold'}}>
                        Summary Analysis
                      </Typography>
                      <Typography variant="body1" paragraph>
                        {assessment.projectHealthSummary}
                      </Typography>
                      <Grid container spacing={2}>
                        <Grid item xs={12} md={6}>
                          <Typography variant="subtitle1" sx={{fontWeight: 'bold', color: Colors.primary}}>
                            Key Insights ({assessment.keyInsights?.length || 0})
                          </Typography>
                          <ul>
                            {assessment.keyInsights?.map((item, index) => (
                              <li key={index}>{item}</li>
                            ))}
                          </ul>
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <Typography variant="subtitle1" sx={{fontWeight: 'bold', color: Colors.error}}>
                            Risks & Deviations ({assessment.deviationsAndRisks?.length || 0})
                          </Typography>
                          <ul>
                            {assessment.deviationsAndRisks?.map((item, index) => (
                              <li key={index}>{item}</li>
                            ))}
                          </ul>
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <Typography variant="subtitle1" sx={{fontWeight: 'bold', color: Colors.success}}>
                            Proper Activities ({assessment.properActivities?.length || 0})
                          </Typography>
                          <ul>
                            {assessment.properActivities?.map((item, index) => (
                              <li key={index}>{item}</li>
                            ))}
                          </ul>
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <Typography variant="subtitle1" sx={{fontWeight: 'bold', color: Colors.warning}}>
                            Potential Blockers ({assessment.potentialBlockers?.length || 0})
                          </Typography>
                          <ul>
                            {assessment.potentialBlockers?.map((item, index) => (
                              <li key={index}>{item}</li>
                            ))}
                          </ul>
                        </Grid>
                        <Grid item xs={12}>
                          <Typography variant="subtitle1" sx={{fontWeight: 'bold', color: Colors.info}}>
                            Recommendations ({assessment.recommendations?.length || 0})
                          </Typography>
                          <ul>
                            {assessment.recommendations?.map((item, index) => (
                              <li key={index}>{item}</li>
                            ))}
                          </ul>
                        </Grid>
                      </Grid>
                    </CardContent>
                  </Card>
                </Grid>
              </>
            )}
            
            {!assessment && !loading && (
              <Grid item xs={12} sx={{mt: 5}}>
                <Paper elevation={3} sx={{p: 4, textAlign: 'center'}}>
                  <Typography variant="h5" sx={{mb: 2}}>Assessment Not Found</Typography>
                  <Typography variant="body1">
                    The requested assessment could not be found. Please go back and select another assessment.
                  </Typography>
                  <Button 
                    variant="contained" 
                    color="primary" 
                    sx={{mt: 3}}
                    onClick={goBack}
                  >
                    Back to Assessments
                  </Button>
                </Paper>
              </Grid>
            )}
          </Grid>
        )}
      </Box>
    </Box>
  );
} 