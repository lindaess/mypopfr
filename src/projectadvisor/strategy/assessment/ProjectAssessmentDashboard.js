/**
 * ProjectAssessmentDashboard - Project Assessment Overview Dashboard
 * 
 * This is a page component that provides a high-level overview of project assessments across
 * multiple projects. It displays project health metrics, assessment trends, and comparative
 * analysis using various chart visualizations. Users can select projects to view their
 * assessment data in an aggregated dashboard format.
 * 
 * Role: Page component for project assessment overview and comparison
 * Architecture: Uses Chart.js for data visualization and Material-UI for layout components
 * Dependencies: Integrates with project and assessment data from backend APIs
 */
import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Grid, 
  Typography, 
  Autocomplete, 
  TextField, 
  CircularProgress, 
  Card, 
  CardContent,
  Paper
} from '@mui/material';
import { getAllProjects, getProjectAssessments } from '../../../../utilityFunctions/BackendApis';
import Colors from '../../../../components/ui/Colors';
import CustomLoader from '../../../../components/CustomLoader';
import { 
  Chart as ChartJS, 
  ArcElement, 
  Tooltip, 
  Legend, 
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler
} from 'chart.js';
import { Pie, Bar, Radar } from 'react-chartjs-2';

// Register ChartJS components
ChartJS.register(
  ArcElement, 
  Tooltip, 
  Legend, 
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler
);

/**
 * ProjectAssessmentDashboard component for displaying project assessment overview
 * @param {Object} props - Component props
 * @param {Object} props.loginUser - Current authenticated user information
 */
export default function ProjectAssessmentDashboard({ loginUser }) {
  const [loading, setLoading] = useState(false);
  const [projects, setProjects] = useState([]);
  const [projectsLoading, setProjectsLoading] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [assessments, setAssessments] = useState([]);
  const [dashboardData, setDashboardData] = useState(null);

  // Fetch projects on component mount
  useEffect(() => {
    fetchProjects();
  }, []);

  // Fetch assessments when a project is selected
  useEffect(() => {
    if (selectedProject) {
      fetchAssessments();
    } else {
      setAssessments([]);
      setDashboardData(null);
    }
  }, [selectedProject]);

  // Process assessment data for charts when assessments change
  useEffect(() => {
    if (assessments.length > 0) {
      processDashboardData();
    }
  }, [assessments]);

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
    } finally {
      setProjectsLoading(false);
    }
  };

  /**
   * Retrieves assessment data for the selected project
   * Side effects: Updates assessments state and loading state
   * @async
   */
  const fetchAssessments = async () => {
    setLoading(true);
    try {
      const response = await getProjectAssessments(selectedProject.id, loginUser.jwtToken);
      if (response) {
        // Sort assessments by creation time (newest first)
        const sortedAssessments = response.sort((a, b) => 
          new Date(b.creationTime) - new Date(a.creationTime)
        );
        setAssessments(sortedAssessments);
      }
    } catch (err) {
      console.error('Error fetching assessments:', err);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Processes assessment data to prepare dashboard visualizations
   * Side effects: Updates dashboard data state with processed metrics
   */
  const processDashboardData = () => {
    // Use the most recent assessment
    const latestAssessment = assessments[0];
    
    if (!latestAssessment) return;

    // Calculate metrics for dashboard
    const data = {
      // Count categories for pie chart
      categoryCounts: {
        keyInsights: latestAssessment.keyInsights ? latestAssessment.keyInsights.length : 0,
        deviationsAndRisks: latestAssessment.deviationsAndRisks ? latestAssessment.deviationsAndRisks.length : 0,
        properActivities: latestAssessment.properActivities ? latestAssessment.properActivities.length : 0,
        potentialBlockers: latestAssessment.potentialBlockers ? latestAssessment.potentialBlockers.length : 0,
        recommendations: latestAssessment.recommendations ? latestAssessment.recommendations.length : 0
      },
      
      // Project health assessment
      projectHealth: determineProjectHealth(latestAssessment),
      
      // Historical data if multiple assessments exist
      historicalData: processHistoricalData(assessments)
    };
    
    setDashboardData(data);
  };
  
  /**
   * Analyzes assessment data to determine overall project health score
   * @param {Object} assessment - Assessment object containing risk and activity data
   * @returns {Object} Health assessment with score, status, and summary
   */
  const determineProjectHealth = (assessment) => {
    // Extract health indicators from the assessment
    const risksCount = assessment.deviationsAndRisks ? assessment.deviationsAndRisks.length : 0;
    const blockersCount = assessment.potentialBlockers ? assessment.potentialBlockers.length : 0;
    const activitiesCount = assessment.properActivities ? assessment.properActivities.length : 0;
    
    // Simple algorithm to determine project health
    const riskRatio = (risksCount + blockersCount) / (activitiesCount || 1);
    
    // Health score from 0 (worst) to 100 (best)
    let healthScore = 100 - (riskRatio * 20);
    healthScore = Math.max(0, Math.min(100, healthScore));
    
    // Health status based on score
    let healthStatus;
    if (healthScore >= 80) {
      healthStatus = 'Excellent';
    } else if (healthScore >= 60) {
      healthStatus = 'Good';
    } else if (healthScore >= 40) {
      healthStatus = 'Fair';
    } else if (healthScore >= 20) {
      healthStatus = 'At Risk';
    } else {
      healthStatus = 'Critical';
    }
    
    return {
      score: healthScore,
      status: healthStatus,
      summary: assessment.projectHealthSummary || 'No summary available'
    };
  };
  
  /**
   * Processes historical assessment data for trend analysis
   * @param {Array} assessmentsList - Array of assessment objects
   * @returns {Object|null} Historical data with dates and metric counts, or null if insufficient data
   */
  const processHistoricalData = (assessmentsList) => {
    if (assessmentsList.length <= 1) return null;
    
    // Process historical data for trends
    const dates = [];
    const riskCounts = [];
    const blockerCounts = [];
    const activityCounts = [];
    
    // Reverse to get chronological order
    const chronologicalAssessments = [...assessmentsList].reverse();
    
    chronologicalAssessments.forEach(assessment => {
      const date = new Date(assessment.creationTime);
      dates.push(`${date.getMonth() + 1}/${date.getDate()}`);
      
      riskCounts.push(assessment.deviationsAndRisks ? assessment.deviationsAndRisks.length : 0);
      blockerCounts.push(assessment.potentialBlockers ? assessment.potentialBlockers.length : 0);
      activityCounts.push(assessment.properActivities ? assessment.properActivities.length : 0);
    });
    
    return {
      dates,
      riskCounts,
      blockerCounts,
      activityCounts
    };
  };

  /**
   * Renders pie chart showing distribution of assessment categories
   * @returns {React.ReactElement|null} Pie chart component or null if no data
   */
  const renderPieChart = () => {
    if (!dashboardData) return null;
    
    const data = {
      labels: [
        'Key Insights', 
        'Deviations & Risks', 
        'Proper Activities', 
        'Potential Blockers', 
        'Recommendations'
      ],
      datasets: [{
        data: [
          dashboardData.categoryCounts.keyInsights,
          dashboardData.categoryCounts.deviationsAndRisks,
          dashboardData.categoryCounts.properActivities,
          dashboardData.categoryCounts.potentialBlockers,
          dashboardData.categoryCounts.recommendations
        ],
        backgroundColor: [
          '#4CAF50', // Green for insights
          '#F44336', // Red for risks
          '#2196F3', // Blue for activities
          '#FF9800', // Orange for blockers
          '#9C27B0'  // Purple for recommendations
        ],
        borderWidth: 1
      }]
    };
    
    return (
      <Box sx={{ height: 300 }}>
        <Pie 
          data={data} 
          options={{ 
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                position: 'right',
              },
              title: {
                display: true,
                text: 'Assessment Categories Distribution'
              }
            }
          }} 
        />
      </Box>
    );
  };
  
  /**
   * Renders health gauge chart displaying project health score
   * @returns {React.ReactElement|null} Health gauge chart component or null if no data
   */
  const renderHealthGauge = () => {
    if (!dashboardData) return null;
    
    // Create a simple gauge chart using a half donut
    const data = {
      labels: ['Health Score', 'Remaining'],
      datasets: [{
        data: [dashboardData.projectHealth.score, 100 - dashboardData.projectHealth.score],
        backgroundColor: [
          getHealthColor(dashboardData.projectHealth.score),
          '#e0e0e0'
        ],
        borderWidth: 0
      }]
    };
    
    return (
      <Box sx={{ height: 300, position: 'relative' }}>
        <Pie 
          data={data}
          options={{
            responsive: true,
            maintainAspectRatio: false,
            circumference: 180,
            rotation: -90,
            plugins: {
              legend: {
                display: false
              },
              tooltip: {
                enabled: false
              }
            },
            cutout: '70%'
          }}
        />
        <Box sx={{ 
          position: 'absolute', 
          top: '60%', 
          left: '50%', 
          transform: 'translate(-50%, -50%)',
          textAlign: 'center'
        }}>
          <Typography variant="h4" sx={{ fontWeight: 'bold', color: getHealthColor(dashboardData.projectHealth.score) }}>
            {Math.round(dashboardData.projectHealth.score)}%
          </Typography>
          <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
            {dashboardData.projectHealth.status}
          </Typography>
        </Box>
      </Box>
    );
  };
  
  /**
   * Renders trends chart showing historical assessment data
   * @returns {React.ReactElement|null} Trends chart component or null if no historical data
   */
  const renderTrendsChart = () => {
    if (!dashboardData || !dashboardData.historicalData) return null;
    
    const { dates, riskCounts, blockerCounts, activityCounts } = dashboardData.historicalData;
    
    const data = {
      labels: dates,
      datasets: [
        {
          label: 'Risks',
          data: riskCounts,
          backgroundColor: 'rgba(244, 67, 54, 0.5)',
          borderColor: 'rgba(244, 67, 54, 1)',
          borderWidth: 1
        },
        {
          label: 'Blockers',
          data: blockerCounts,
          backgroundColor: 'rgba(255, 152, 0, 0.5)',
          borderColor: 'rgba(255, 152, 0, 1)',
          borderWidth: 1
        },
        {
          label: 'Activities',
          data: activityCounts,
          backgroundColor: 'rgba(33, 150, 243, 0.5)',
          borderColor: 'rgba(33, 150, 243, 1)',
          borderWidth: 1
        }
      ]
    };
    
    return (
      <Box sx={{ height: 300 }}>
        <Bar
          data={data}
          options={{
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                position: 'top',
              },
              title: {
                display: true,
                text: 'Historical Assessment Trends'
              }
            },
            scales: {
              y: {
                beginAtZero: true,
                title: {
                  display: true,
                  text: 'Count'
                }
              },
              x: {
                title: {
                  display: true,
                  text: 'Assessment Date'
                }
              }
            }
          }}
        />
      </Box>
    );
  };
  
  /**
   * Renders radar chart showing project balance across assessment categories
   * @returns {React.ReactElement|null} Radar chart component or null if no data
   */
  const renderRadarChart = () => {
    if (!dashboardData) return null;
    
    const data = {
      labels: [
        'Key Insights', 
        'Proper Activities', 
        'Recommendations',
        'Deviations & Risks', 
        'Potential Blockers'
      ],
      datasets: [{
        label: 'Project Balance',
        data: [
          dashboardData.categoryCounts.keyInsights,
          dashboardData.categoryCounts.properActivities,
          dashboardData.categoryCounts.recommendations,
          dashboardData.categoryCounts.deviationsAndRisks,
          dashboardData.categoryCounts.potentialBlockers
        ],
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
        borderColor: 'rgba(75, 192, 192, 1)',
        borderWidth: 1,
        pointBackgroundColor: 'rgba(75, 192, 192, 1)'
      }]
    };
    
    return (
      <Box sx={{ height: 300 }}>
        <Radar 
          data={data}
          options={{
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              title: {
                display: true,
                text: 'Project Balance'
              }
            },
            scales: {
              r: {
                beginAtZero: true
              }
            }
          }}
        />
      </Box>
    );
  };
  
  /**
   * Determines color based on health score for visual indicators
   * @param {number} score - Health score from 0-100
   * @returns {string} Color value for the health score
   */
  const getHealthColor = (score) => {
    if (score >= 80) return '#4CAF50'; // Green
    if (score >= 60) return '#8BC34A'; // Light Green
    if (score >= 40) return '#FFC107'; // Amber
    if (score >= 20) return '#FF9800'; // Orange
    return '#F44336'; // Red
  };

  return (
    <Box sx={{ display: "flex", justifyContent: "center", width: "100%", height: "100%" }}>
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", width: {xs: "90%", sm: "90%", md: "95%"}, height: "90%", textAlign: "center", marginTop: { xs: "1.3rem", sm: 0 }}}>
        <Grid container direction="row" sx={{justifyContent: "center", mt: "2.3rem", width: "100%"}}>
          <Grid item xs={12} sx={{display: "flex", justifyContent: "center", mt:"1rem", width: "100%"}}>
            <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 4 }}>
              Project Assessment Dashboard
            </Typography>
          </Grid>
          
          <Grid item xs={12} md={6} sx={{mb: 4}}>
            <Autocomplete
              sx={{width: "100%"}}
              id="project-select"
              options={projects}
              loading={projectsLoading}
              value={selectedProject}
              onChange={(event, newValue) => setSelectedProject(newValue)}
              getOptionLabel={(option) => `${option.id} - ${option.name}`}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Select Project"
                  variant="outlined"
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
          </Grid>
          
          {loading ? (
            <Grid item xs={12} sx={{display: "flex", justifyContent: "center", mt: 4}}>
              <CustomLoader />
            </Grid>
          ) : dashboardData ? (
            <>
              <Grid item xs={12} sx={{mt: 2, mb: 4}}>
                <Card sx={{ boxShadow: 3 }}>
                  <CardContent>
                    <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 2, color: Colors.primary }}>
                      Project Health Summary
                    </Typography>
                    <Typography variant="body1" sx={{ mb: 2 }}>
                      {dashboardData.projectHealth.summary}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Paper elevation={3} sx={{ p: 3, height: '100%' }}>
                    {renderHealthGauge()}
                  </Paper>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <Paper elevation={3} sx={{ p: 3, height: '100%' }}>
                    {renderPieChart()}
                  </Paper>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <Paper elevation={3} sx={{ p: 3, height: '100%' }}>
                    {renderRadarChart()}
                  </Paper>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <Paper elevation={3} sx={{ p: 3, height: '100%' }}>
                    {dashboardData.historicalData ? renderTrendsChart() : (
                      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                        <Typography variant="body1">
                          Historical data will be available after multiple assessments
                        </Typography>
                      </Box>
                    )}
                  </Paper>
                </Grid>
              </Grid>
            </>
          ) : selectedProject && assessments.length === 0 ? (
            <Grid item xs={12} sx={{display: "flex", justifyContent: "center", mt: 4}}>
              <Typography variant="h6">
                No assessments found for this project. Generate an assessment using the LLM Chat feature.
              </Typography>
            </Grid>
          ) : null}
        </Grid>
      </Box>
    </Box>
  );
} 