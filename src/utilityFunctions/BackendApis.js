/**
 * BackendApis - Comprehensive Backend API Integration Utility Functions
 * 
 * This is a utility component that provides extensive backend API integration
 * functionality for the entire application. It handles file uploads, project management,
 * user permissions, Jira integration, Teams meetings, and various CRUD operations.
 * These functions serve as the primary interface between the frontend and backend services.
 * 
 * Role: Utility component for backend API integration and data management
 * Architecture: Collection of async functions organized by functional areas (files, projects, integrations)
 * Dependencies: Requires wupoServerUri configuration and JWT authentication tokens
 */

import {wupoServerUri} from '../Api';

/**
 * Uploads objectives data via CSV/Excel file to the backend
 * Sends form data containing file and request information for objective processing
 * @param {FormData} formData - Form data containing file and request information
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Upload response data if successful, null if failed
 * Side effects: Logs file and request data, response status to console
 */
const uploadObjectives = async (formData, jwtToken) => {

    console.log(formData.get("file"));
    console.log(formData.get("request"));

    const response = await fetch(`${wupoServerUri.devnet}/api/secure/objectives/upload`, {
        method: "POST",
        body: formData,
        headers: {
        "Authorization": `Bearer ${jwtToken}`,
        },
    })
    .catch((error) => {
        console.log("Error: " + error);
    });

    console.log(response.status);
    if (response.status === 200) {
        const jsonResponse = await response.json();
        console.log(jsonResponse);

        return jsonResponse;
    }

    else {
        return null;
    }
};

/**
 * Uploads budgets data via CSV/Excel file to the backend
 * Sends form data containing file and request information for budget processing
 * @param {FormData} formData - Form data containing file and request information
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Upload response data if successful, null if failed
 * Side effects: Logs file and request data, response status to console
 */
const uploadBudgets = async (formData, jwtToken) => {

    console.log(formData.get("file"));
    console.log(formData.get("request"));

    const response = await fetch(`${wupoServerUri.devnet}/api/secure/budgets/upload`, {
        method: "POST",
        body: formData,
        headers: {
        "Authorization": `Bearer ${jwtToken}`,
        },
    })
    .catch((error) => {
        console.log("Error: " + error);
    });

    console.log(response.status);
    if (response.status === 200) {
        const jsonResponse = await response.json();
        console.log(jsonResponse);

        return jsonResponse;
    }

    else {
        return null;
    }
};

/**
 * Extracts headers from uploaded files for column mapping
 * Retrieves file headers to help users map columns during data import
 * @param {FormData} formData - Form data containing the uploaded file
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} File headers data if successful, null if failed
 * Side effects: Logs file data and response status to console
 */
const extractHeaders = async (formData, jwtToken) => {

    console.log(formData.get("file"));

    const response = await fetch(`${wupoServerUri.devnet}/api/secure/files/headers`, {
        method: "POST",
        body: formData,
        headers: {
        "Authorization": `Bearer ${jwtToken}`,
        },
    })
    .catch((error) => {
        console.log("Error: " + error);
    });

    console.log(response.status);
    if (response.status === 200) {
        const jsonResponse = await response.json();
        console.log(jsonResponse);

        return jsonResponse;
    }

    else {
        return null;
    }
};

/**
 * Retrieves objectives associated with a specific project
 * Fetches all objectives that belong to the specified project ID
 * @param {string} projectId - ID of the project to retrieve objectives for
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Project objectives data if successful, null if failed
 * Side effects: Logs response status and objectives data to console
 */
const getObjectivesByProject = async(projectId, jwtToken) => {
    const requestBody = {
        projectId: projectId
    };
    
    const response = await fetch(`${wupoServerUri.devnet}/api/secure/objectives/project`, {
        method: "POST",
        body: JSON.stringify(requestBody),
        headers: {
          "Authorization": `Bearer ${jwtToken}`,
          "Content-Type": "application/json; charset=UTF-8",
        },
    })
    .catch((error) => {
      console.log("Error: " + error);
    });
  
    console.log(response.status);
    if(response.status === 200 ){
        const jsonResponse = await response.json();
        console.log(jsonResponse);

        return jsonResponse;
    }

    else {
        return null;
    }
};

/**
 * Retrieves budgets associated with a specific project
 * Fetches all budget items that belong to the specified project ID
 * @param {string} projectId - ID of the project to retrieve budgets for
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Project budgets data if successful, null if failed
 * Side effects: Logs response status and budgets data to console
 */
const getBudgetsByProject = async(projectId, jwtToken) => {
    const requestBody = {
        projectId: projectId
    };
    
    const response = await fetch(`${wupoServerUri.devnet}/api/secure/budgets/project`, {
        method: "POST",
        body: JSON.stringify(requestBody),
        headers: {
          "Authorization": `Bearer ${jwtToken}`,
          "Content-Type": "application/json; charset=UTF-8",
        },
    })
    .catch((error) => {
      console.log("Error: " + error);
    });
  
    console.log(response.status);
    if(response.status === 200 ){
        const jsonResponse = await response.json();
        console.log(jsonResponse);

        return jsonResponse;
    }

    else {
        return null;
    }
};

/**
 * Associates an objective with a specific project
 * Links an existing objective to a project for project management
 * @param {string} objectiveId - ID of the objective to associate
 * @param {string} projectId - ID of the project to associate with
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Association response if successful, null if failed
 * Side effects: Logs response status and association data to console
 */
const associateObjectiveWithProject = async(objectiveId, projectId, jwtToken) => {
    const requestBody = {
        itemId: objectiveId,
        projectId: projectId
    };
    
    const response = await fetch(`${wupoServerUri.devnet}/api/secure/objectives/associate-project`, {
        method: "POST",
        body: JSON.stringify(requestBody),
        headers: {
          "Authorization": `Bearer ${jwtToken}`,
          "Content-Type": "application/json; charset=UTF-8",
        },
    })
    .catch((error) => {
      console.log("Error: " + error);
    });
  
    console.log(response.status);
    if(response.status === 200 ){
        const jsonResponse = await response.json();
        console.log(jsonResponse);

        return jsonResponse;
    }

    else {
        return null;
    }
};

/**
 * Associates a budget item with a specific project
 * Links an existing budget item to a project for financial management
 * @param {string} budgetId - ID of the budget item to associate
 * @param {string} projectId - ID of the project to associate with
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Association response if successful, null if failed
 * Side effects: Logs response status and association data to console
 */
const associateBudgetWithProject = async(budgetId, projectId, jwtToken) => {
    const requestBody = {
        itemId: budgetId,
        projectId: projectId
    };
    
    const response = await fetch(`${wupoServerUri.devnet}/api/secure/budgets/associate-project`, {
        method: "POST",
        body: JSON.stringify(requestBody),
        headers: {
          "Authorization": `Bearer ${jwtToken}`,
          "Content-Type": "application/json; charset=UTF-8",
        },
    })
    .catch((error) => {
      console.log("Error: " + error);
    });
  
    console.log(response.status);
    if(response.status === 200 ){
        const jsonResponse = await response.json();
        console.log(jsonResponse);

        return jsonResponse;
    }

    else {
        return null;
    }
};

/**
 * Deletes an objective from the system
 * Removes an objective based on the provided request parameters
 * @param {Object} requestObject - Object containing objective deletion parameters
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Deletion response if successful, null if failed
 * Side effects: Logs request object and response status to console
 */
const deleteObjective = async(requestObject, jwtToken) => {

    console.log(requestObject);

    const response = await fetch(`${wupoServerUri.devnet}/api/secure/objectives`, {
        method: "DELETE",
        body: JSON.stringify(requestObject),
        credentials: 'include',
        headers: {
          "Authorization": `Bearer ${jwtToken}`,
          "Content-Type": "application/json; charset=UTF-8",
        },
    })
    .catch((error) => {
      console.log("Error: " + error);
    });

    console.log(response.status);
    if(response.status === 200 ){
        const jsonResponse = await response.json();
        console.log(jsonResponse);

        return jsonResponse;
    }

    else {
        return null;
    }
};

/**
 * Deletes a budget item from the system
 * Removes a budget item based on the provided request parameters
 * @param {Object} requestObject - Object containing budget deletion parameters
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Deletion response if successful, null if failed
 * Side effects: Logs request object and response status to console
 */
const deleteBudget = async(requestObject, jwtToken) => {

    console.log(requestObject);

    const response = await fetch(`${wupoServerUri.devnet}/api/secure/budgets`, {
        method: "DELETE",
        body: JSON.stringify(requestObject),
        credentials: 'include',
        headers: {
          "Authorization": `Bearer ${jwtToken}`,
          "Content-Type": "application/json; charset=UTF-8",
        },
    })
    .catch((error) => {
      console.log("Error: " + error);
    });

    console.log(response.status);
    if(response.status === 200 ){
        const jsonResponse = await response.json();
        console.log(jsonResponse);

        return jsonResponse;
    }

    else {
        return null;
    }
};

/**
 * Retrieves all objectives from the system
 * Fetches comprehensive list of all objectives for administrative purposes
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} All objectives data if successful, null if failed
 * Side effects: Logs response status and objectives data to console
 */
const getAllObjectives = async(jwtToken) => {

    const response = await fetch(`${wupoServerUri.devnet}/api/secure/objectives`, {
        method: "GET",
        headers: {
            "Authorization": `Bearer ${jwtToken}`,
        },
    })
    .catch((error) => {
        console.log("Error: " + error);
    });

    console.log(response.status);
    if(response.status === 200 ){
        const jsonResponse = await response.json();
        console.log(jsonResponse);

        return jsonResponse;
    }

    else {
        return null;
    }
};

/**
 * Retrieves all budgets from the system
 * Fetches comprehensive list of all budget items for administrative purposes
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} All budgets data if successful, null if failed
 * Side effects: Logs response status and budgets data to console
 */
const getAllBudgets = async(jwtToken) => {

    const response = await fetch(`${wupoServerUri.devnet}/api/secure/budgets`, {
        method: "GET",
        headers: {
            "Authorization": `Bearer ${jwtToken}`,
        },
    })
    .catch((error) => {
        console.log("Error: " + error);
    });

    console.log(response.status);
    if(response.status === 200 ){
        const jsonResponse = await response.json();
        console.log(jsonResponse);

        return jsonResponse;
    }

    else {
        return null;
    }
};

// Project API functions
/**
 * Creates a new project in the system
 * Establishes a new project with the provided project data
 * @param {Object} project - Project object containing creation parameters
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Created project data if successful, null if failed
 * Side effects: Logs response status and project data to console
 */
const createProject = async(project, jwtToken) => {
    const response = await fetch(`${wupoServerUri.devnet}/api/secure/projects`, {
        method: "POST",
        body: JSON.stringify(project),
        credentials: 'include',
        headers: {
          "Authorization": `Bearer ${jwtToken}`,
          "Content-Type": "application/json; charset=UTF-8",
        },
    })
    .catch((error) => {
      console.log("Error: " + error);
    });

    console.log(response.status);
    if(response.status === 201 ){
        const jsonResponse = await response.json();
        console.log(jsonResponse);

        return jsonResponse;
    }

    else {
        return null;
    }
};

/**
 * Updates an existing project in the system
 * Modifies project data for the specified project ID
 * @param {string} projectId - ID of the project to update
 * @param {Object} project - Updated project data object
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Updated project data if successful, null if failed
 * Side effects: Logs response status and project data to console
 */
const updateProject = async(projectId, project, jwtToken) => {
    project.id = projectId;
    
    const response = await fetch(`${wupoServerUri.devnet}/api/secure/projects/update`, {
        method: "POST",
        body: JSON.stringify(project),
        credentials: 'include',
        headers: {
          "Authorization": `Bearer ${jwtToken}`,
          "Content-Type": "application/json; charset=UTF-8",
        },
    })
    .catch((error) => {
      console.log("Error: " + error);
    });

    console.log(response.status);
    if(response.status === 200 ){
        const jsonResponse = await response.json();
        console.log(jsonResponse);

        return jsonResponse;
    }

    else {
        return null;
    }
};

/**
 * Retrieves a specific project by its ID
 * Fetches detailed project information for the specified project
 * @param {string} projectId - ID of the project to retrieve
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Project data if successful, null if failed
 * Side effects: Logs response status and project data to console
 */
const getProjectById = async(projectId, jwtToken) => {
    const requestBody = {
        projectId: projectId
    };
    
    const response = await fetch(`${wupoServerUri.devnet}/api/secure/projects/get`, {
        method: "POST",
        body: JSON.stringify(requestBody),
        headers: {
          "Authorization": `Bearer ${jwtToken}`,
          "Content-Type": "application/json; charset=UTF-8",
        },
    })
    .catch((error) => {
      console.log("Error: " + error);
    });

    console.log(response.status);
    if(response.status === 200 ){
        const jsonResponse = await response.json();
        console.log(jsonResponse);

        return jsonResponse;
    }

    else {
        return null;
    }
};

/**
 * Retrieves projects associated with a specific client
 * Fetches all projects that belong to the specified client
 * @param {Object} requestObject - Object containing client identification parameters
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Client projects data if successful, null if failed
 * Side effects: Logs response status and projects data to console
 */
const getProjectsByClient = async(requestObject, jwtToken) => {
    const response = await fetch(`${wupoServerUri.devnet}/api/secure/projects/client`, {
        method: "POST",
        body: JSON.stringify(requestObject),
        credentials: 'include',
        headers: {
          "Authorization": `Bearer ${jwtToken}`,
          "Content-Type": "application/json; charset=UTF-8",
        },
    })
    .catch((error) => {
      console.log("Error: " + error);
    });

    console.log(response.status);
    if(response.status === 200 ){
        const jsonResponse = await response.json();
        console.log(jsonResponse);

        return jsonResponse;
    }

    else {
        return null;
    }
};

/**
 * Retrieves all projects from the system
 * Fetches comprehensive list of all projects for administrative purposes
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} All projects data if successful, null if failed
 * Side effects: Logs response status and projects data to console
 */
const getAllProjects = async(jwtToken) => {
    const response = await fetch(`${wupoServerUri.devnet}/api/secure/projects`, {
        method: "GET",
        headers: {
            "Authorization": `Bearer ${jwtToken}`,
        },
    })
    .catch((error) => {
        console.log("Error: " + error);
    });

    console.log(response.status);
    if(response.status === 200 ){
        const jsonResponse = await response.json();
        console.log(jsonResponse);

        return jsonResponse;
    }

    else {
        return null;
    }
};

/**
 * Deletes a project from the system
 * Removes a project and its associated data based on project ID
 * @param {string} projectId - ID of the project to delete
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Deletion response if successful, null if failed
 * Side effects: Logs response status and deletion data to console
 */
const deleteProject = async(projectId, jwtToken) => {
    const requestBody = {
        projectId: projectId
    };
    
    const response = await fetch(`${wupoServerUri.devnet}/api/secure/projects/delete`, {
        method: "POST",
        body: JSON.stringify(requestBody),
        headers: {
          "Authorization": `Bearer ${jwtToken}`,
          "Content-Type": "application/json; charset=UTF-8",
        },
    })
    .catch((error) => {
      console.log("Error: " + error);
    });

    console.log(response.status);
    if(response.status === 200 ){
        const jsonResponse = await response.json();
        console.log(jsonResponse);

        return jsonResponse;
    }

    else {
        return null;
    }
};

/**
 * Searches for projects by name
 * Finds projects that match the provided search criteria
 * @param {string} name - Project name or search term
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Search results if successful, null if failed
 * Side effects: Logs response status and search results to console
 */
const searchProjects = async(name, jwtToken) => {
    const requestBody = {
        name: name
    };
    
    const response = await fetch(`${wupoServerUri.devnet}/api/secure/projects/search`, {
        method: "POST",
        body: JSON.stringify(requestBody),
        headers: {
          "Authorization": `Bearer ${jwtToken}`,
          "Content-Type": "application/json; charset=UTF-8",
        },
    })
    .catch((error) => {
      console.log("Error: " + error);
    });

    console.log(response.status);
    if(response.status === 200 ){
        const jsonResponse = await response.json();
        console.log(jsonResponse);

        return jsonResponse;
    }

    else {
        return null;
    }
};

// Project Members API functions
/**
 * Creates a new project with owner assignment
 * Establishes a project and automatically assigns the creator as owner
 * @param {Object} project - Project object containing creation parameters
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Created project data if successful, null if failed
 * Side effects: Logs response status and project data to console
 */
const createProjectWithOwner = async(project, jwtToken) => {
    const response = await fetch(`${wupoServerUri.devnet}/api/secure/project-members/projects`, {
        method: "POST",
        body: JSON.stringify(project),
        credentials: 'include',
        headers: {
          "Authorization": `Bearer ${jwtToken}`,
          "Content-Type": "application/json; charset=UTF-8",
        },
    })
    .catch((error) => {
      console.log("Error: " + error);
    });

    console.log(response.status);
    if(response.status === 201 ){
        const jsonResponse = await response.json();
        console.log(jsonResponse);

        return jsonResponse;
    }

    else {
        return null;
    }
};

/**
 * Adds a new member to a project with specified role
 * Assigns a user to a project with the given project role
 * @param {string} projectId - ID of the project to add member to
 * @param {string} userId - Username of the user to add
 * @param {string} projectRoleId - ID of the project role to assign
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Member addition response if successful, null if failed
 * Side effects: Logs request body and response status to console
 */
const addMemberToProject = async(projectId, userId, projectRoleId, jwtToken) => {
    const requestBody = {
        projectId: projectId,
        username: userId, // Using username instead of userId since that's what we have
        projectRoleId: projectRoleId
    };

    console.log(requestBody);
    
    const response = await fetch(`${wupoServerUri.devnet}/api/secure/project-members/add-member`, {
        method: "POST",
        body: JSON.stringify(requestBody),
        headers: {
          "Authorization": `Bearer ${jwtToken}`,
          "Content-Type": "application/json; charset=UTF-8",
        },
    })
    .catch((error) => {
      console.log("Error: " + error);
    });

    console.log(response.status);
    if(response.status === 200 ){
        const jsonResponse = await response.json();
        console.log(jsonResponse);

        return jsonResponse;
    }

    else {
        return null;
    }
};

/**
 * Removes a member from a project
 * Unassigns a user from a project membership
 * @param {string} projectId - ID of the project to remove member from
 * @param {string} userId - Username of the user to remove
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Member removal response if successful, null if failed
 * Side effects: Logs response status and removal data to console
 */
const removeMemberFromProject = async(projectId, userId, jwtToken) => {
    const requestBody = {
        projectId: projectId,
        username: userId // Using username instead of userId since that's what we have
    };
    
    const response = await fetch(`${wupoServerUri.devnet}/api/secure/project-members/remove-member`, {
        method: "DELETE",
        body: JSON.stringify(requestBody),
        headers: {
          "Authorization": `Bearer ${jwtToken}`,
          "Content-Type": "application/json; charset=UTF-8",
        },
    })
    .catch((error) => {
      console.log("Error: " + error);
    });

    console.log(response.status);
    if(response.status === 200 ){
        const jsonResponse = await response.json();
        console.log(jsonResponse);

        return jsonResponse;
    }

    else {
        return null;
    }
};

/**
 * Retrieves all members of a specific project
 * Fetches comprehensive list of project members and their roles
 * @param {string} projectId - ID of the project to retrieve members for
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Project members data if successful, null if failed
 * Side effects: Logs project ID and response status to console
 */
const getProjectMembers = async(projectId, jwtToken) => {

    console.log("projectId: " + projectId);
    
    const requestBody = {
        projectId: projectId
    };
    
    const response = await fetch(`${wupoServerUri.devnet}/api/secure/project-members/project`, {
        method: "POST",
        body: JSON.stringify(requestBody),
        headers: {
          "Authorization": `Bearer ${jwtToken}`,
          "Content-Type": "application/json; charset=UTF-8",
        },
    })
    .catch((error) => {
      console.log("Error: " + error);
    });

    console.log(response.status);
    if(response.status === 200 ){
        const jsonResponse = await response.json();
        console.log(jsonResponse);

        return jsonResponse;
    }

    else {
        return null;
    }
};

// Project Roles API functions
/**
 * Retrieves all available project roles
 * Fetches comprehensive list of project roles for assignment purposes
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Project roles data if successful, null if failed
 * Side effects: Logs response status and roles data to console
 */
const getAllProjectRoles = async(jwtToken) => {
    const response = await fetch(`${wupoServerUri.devnet}/api/secure/project-members/roles`, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${jwtToken}`,
        },
    })
    .catch((error) => {
      console.log("Error: " + error);
    });

    console.log(response.status);
    if(response.status === 200 ){
        const jsonResponse = await response.json();
        console.log(jsonResponse);

        return jsonResponse;
    }

    else {
        return null;
    }
};


// Teams API functions
/**
 * Creates a new team in the system
 * Establishes a new team with the provided team data
 * @param {Object} team - Team object containing creation parameters
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Created team data if successful, null if failed
 * Side effects: Logs response status and team data to console
 */
const createTeam = async(team, jwtToken) => {
    const response = await fetch(`${wupoServerUri.devnet}/api/secure/project-members/teams`, {
        method: "POST",
        body: JSON.stringify(team),
        credentials: 'include',
        headers: {
          "Authorization": `Bearer ${jwtToken}`,
          "Content-Type": "application/json; charset=UTF-8",
        },
    })
    .catch((error) => {
      console.log("Error: " + error);
    });

    console.log(response.status);
    if(response.status === 201 ){
        const jsonResponse = await response.json();
        console.log(jsonResponse);

        return jsonResponse;
    }

    else {
        return null;
    }
};

/**
 * Adds a team to a specific project
 * Associates a team with a project for collaborative work
 * @param {string} projectId - ID of the project to add team to
 * @param {string} teamId - ID of the team to add
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Team addition response if successful, null if failed
 * Side effects: Logs response status and team data to console
 */
const addTeamToProject = async(projectId, teamId, jwtToken) => {
    const requestBody = {
        projectId: projectId,
        teamId: teamId
    };
    
    const response = await fetch(`${wupoServerUri.devnet}/api/secure/project-members/projects/add-team`, {
        method: "POST",
        body: JSON.stringify(requestBody),
        headers: {
          "Authorization": `Bearer ${jwtToken}`,
          "Content-Type": "application/json; charset=UTF-8",
        },
    })
    .catch((error) => {
      console.log("Error: " + error);
    });

    console.log(response.status);
    if(response.status === 200 ){
        const jsonResponse = await response.json();
        console.log(jsonResponse);

        return jsonResponse;
    }

    else {
        return null;
    }
};

/**
 * Retrieves all teams associated with a specific project
 * Fetches comprehensive list of project teams for management
 * @param {string} projectId - ID of the project to retrieve teams for
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Project teams data if successful, null if failed
 * Side effects: Logs response status and teams data to console
 */
const getProjectTeams = async(projectId, jwtToken) => {
    const requestBody = {
        projectId: projectId
    };
    
    const response = await fetch(`${wupoServerUri.devnet}/api/secure/project-members/projects/teams`, {
        method: "POST",
        body: JSON.stringify(requestBody),
        headers: {
          "Authorization": `Bearer ${jwtToken}`,
          "Content-Type": "application/json; charset=UTF-8",
        },
    })
    .catch((error) => {
      console.log("Error: " + error);
    });

    console.log(response.status);
    if(response.status === 200 ){
        const jsonResponse = await response.json();
        console.log(jsonResponse);

        return jsonResponse;
    }

    else {
        return null;
    }
};

// Permission check API functions
/**
 * Checks if user can view objectives for a specific project
 * Verifies user permissions for viewing project objectives
 * @param {string} projectId - ID of the project to check permissions for
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<boolean>} True if user can view objectives, false otherwise
 * Side effects: Logs response status and permission data to console
 */
const canViewObjectives = async(projectId, jwtToken) => {
    const requestBody = {
        projectId: projectId
    };
    
    const response = await fetch(`${wupoServerUri.devnet}/api/secure/project-members/permissions/view-objectives`, {
        method: "POST",
        body: JSON.stringify(requestBody),
        headers: {
          "Authorization": `Bearer ${jwtToken}`,
          "Content-Type": "application/json; charset=UTF-8",
        },
    })
    .catch((error) => {
      console.log("Error: " + error);
    });

    console.log(response.status);
    if(response.status === 200 ){
        const jsonResponse = await response.json();
        console.log(jsonResponse);

        return jsonResponse.canViewObjectives;
    }

    else {
        return false;
    }
};

/**
 * Checks if user can edit objectives for a specific project
 * Verifies user permissions for modifying project objectives
 * @param {string} projectId - ID of the project to check permissions for
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<boolean>} True if user can edit objectives, false otherwise
 * Side effects: Logs response status and permission data to console
 */
const canEditObjectives = async(projectId, jwtToken) => {
    const requestBody = {
        projectId: projectId
    };
    
    const response = await fetch(`${wupoServerUri.devnet}/api/secure/project-members/permissions/edit-objectives`, {
        method: "POST",
        body: JSON.stringify(requestBody),
        headers: {
          "Authorization": `Bearer ${jwtToken}`,
          "Content-Type": "application/json; charset=UTF-8",
        },
    })
    .catch((error) => {
      console.log("Error: " + error);
    });

    console.log(response.status);
    if(response.status === 200 ){
        const jsonResponse = await response.json();
        console.log(jsonResponse);

        return jsonResponse.canEditObjectives;
    }

    else {
        return false;
    }
};

/**
 * Checks if user can view budgets for a specific project
 * Verifies user permissions for viewing project budgets
 * @param {string} projectId - ID of the project to check permissions for
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<boolean>} True if user can view budgets, false otherwise
 * Side effects: Logs response status and permission data to console
 */
const canViewBudgets = async(projectId, jwtToken) => {
    const requestBody = {
        projectId: projectId
    };
    
    const response = await fetch(`${wupoServerUri.devnet}/api/secure/project-members/permissions/view-budgets`, {
        method: "POST",
        body: JSON.stringify(requestBody),
        headers: {
          "Authorization": `Bearer ${jwtToken}`,
          "Content-Type": "application/json; charset=UTF-8",
        },
    })
    .catch((error) => {
      console.log("Error: " + error);
    });

    console.log(response.status);
    if(response.status === 200 ){
        const jsonResponse = await response.json();
        console.log(jsonResponse);

        return jsonResponse.canViewBudgets;
    }

    else {
        return false;
    }
};

/**
 * Checks if user can edit budgets for a specific project
 * Verifies user permissions for modifying project budgets
 * @param {string} projectId - ID of the project to check permissions for
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<boolean>} True if user can edit budgets, false otherwise
 * Side effects: Logs response status and permission data to console
 */
const canEditBudgets = async(projectId, jwtToken) => {
    const requestBody = {
        projectId: projectId
    };
    
    const response = await fetch(`${wupoServerUri.devnet}/api/secure/project-members/permissions/edit-budgets`, {
        method: "POST",
        body: JSON.stringify(requestBody),
        headers: {
          "Authorization": `Bearer ${jwtToken}`,
          "Content-Type": "application/json; charset=UTF-8",
        },
    })
    .catch((error) => {
      console.log("Error: " + error);
    });

    console.log(response.status);
    if(response.status === 200 ){
        const jsonResponse = await response.json();
        console.log(jsonResponse);

        return jsonResponse.canEditBudgets;
    }

    else {
        return false;
    }
};

// Project Assessment API functions
/**
 * Retrieves all assessments for a specific project
 * Fetches comprehensive project assessment data and analysis
 * @param {string} projectId - ID of the project to retrieve assessments for
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Project assessments data if successful, null if failed
 * Side effects: Logs response status and assessments data to console
 */
const getProjectAssessments = async(projectId, jwtToken) => {
    const requestBody = {
        projectId: projectId
    };
    
    const response = await fetch(`${wupoServerUri.devnet}/api/secure/getProjectAssessments`, {
        method: "POST",
        body: JSON.stringify(requestBody),
        headers: {
            "Authorization": `Bearer ${jwtToken}`,
            "Content-Type": "application/json; charset=UTF-8",
        },
    })
    .catch((error) => {
        console.log("Error: " + error);
    });

    console.log(response.status);
    if(response.status === 200 ){
        const jsonResponse = await response.json();
        console.log(jsonResponse);

        return jsonResponse;
    }

    else {
        return null;
    }
};

/**
 * Retrieves a specific assessment by its ID
 * Fetches detailed assessment information for analysis
 * @param {string} assessmentId - ID of the assessment to retrieve
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Assessment data if successful, null if failed
 * Side effects: Logs response status and assessment data to console
 */
const getAssessmentById = async(assessmentId, jwtToken) => {
    const requestBody = {
        assessmentId: assessmentId
    };
    
    const response = await fetch(`${wupoServerUri.devnet}/api/secure/getAssessmentById`, {
        method: "POST",
        body: JSON.stringify(requestBody),
        headers: {
            "Authorization": `Bearer ${jwtToken}`,
            "Content-Type": "application/json; charset=UTF-8",
        },
    })
    .catch((error) => {
        console.log("Error: " + error);
    });

    console.log(response.status);
    if(response.status === 200 ){
        const jsonResponse = await response.json();
        console.log(jsonResponse);

        return jsonResponse;
    }

    else {
        return null;
    }
};

// Jira Integration API functions
/**
 * Synchronizes a project with Jira for issue tracking
 * Establishes integration between project and Jira system
 * @param {string} projectId - ID of the project to sync with Jira
 * @param {string} jiraUrl - Jira instance URL
 * @param {string} jiraProjectKey - Jira project key identifier
 * @param {string} username - Jira username for authentication
 * @param {string} apiToken - Jira API token for authentication
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Jira sync response if successful, null if failed
 * Side effects: Logs request body and response status to console
 */
const syncProjectWithJira = async(projectId, jiraUrl, jiraProjectKey, username, apiToken, jwtToken) => {
    const requestBody = {
        projectId: projectId,
        jiraUrl: jiraUrl,
        jiraProjectKey: jiraProjectKey,
        username: username,
        apiToken: apiToken
    };

    console.log(requestBody);
    
    const response = await fetch(`${wupoServerUri.devnet}/api/secure/jira/sync`, {
        method: "POST",
        body: JSON.stringify(requestBody),
        headers: {
            "Authorization": `Bearer ${jwtToken}`,
            "Content-Type": "application/json; charset=UTF-8",
        },
    })
    .catch((error) => {
        console.log("Error: " + error);
    });

    console.log(response.status);
    if(response.status === 200 ){
        const jsonResponse = await response.json();
        console.log(jsonResponse);

        return jsonResponse;
    }

    else {
        return null;
    }
};

// Teams Meeting Integration API functions
/**
 * Synchronizes a project with Microsoft Teams for meeting management
 * Establishes integration between project and Teams system
 * @param {string} projectId - ID of the project to sync with Teams
 * @param {string} clientId - Azure application client ID
 * @param {string} clientSecret - Azure application client secret
 * @param {string} tenantId - Azure tenant ID
 * @param {string} userEmail - User email for Teams access
 * @param {string} startDate - Start date for meeting sync range
 * @param {string} endDate - End date for meeting sync range
 * @param {boolean} includeRecordings - Whether to include meeting recordings
 * @param {boolean} includeTranscripts - Whether to include meeting transcripts
 * @param {boolean} includeAttachments - Whether to include meeting attachments
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Teams sync response if successful, null if failed
 * Side effects: Logs request body and response status to console
 */
const syncProjectWithTeams = async(projectId, clientId, clientSecret, tenantId, userEmail, startDate, endDate, includeRecordings, includeTranscripts, includeAttachments, jwtToken) => {
    const requestBody = {
        projectId: projectId,
        clientId: clientId,
        clientSecret: clientSecret,
        tenantId: tenantId,
        userEmail: userEmail,
        startDate: startDate,
        endDate: endDate,
        includeRecordings: includeRecordings,
        includeTranscripts: includeTranscripts,
        includeAttachments: includeAttachments
    };

    console.log(requestBody);
    
    const response = await fetch(`${wupoServerUri.devnet}/api/secure/teams/sync`, {
        method: "POST",
        body: JSON.stringify(requestBody),
        headers: {
            "Authorization": `Bearer ${jwtToken}`,
            "Content-Type": "application/json; charset=UTF-8",
        },
    })
    .catch((error) => {
        console.log("Error: " + error);
    });

    console.log(response.status);
    if(response.status === 200 ){
        const jsonResponse = await response.json();
        console.log(jsonResponse);

        return jsonResponse;
    }

    else {
        return null;
    }
};

/**
 * Retrieves all Jira integrations for a specific project
 * Fetches Jira integration configuration and status for project
 * @param {string} projectId - ID of the project to retrieve Jira integrations for
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Jira integrations data if successful, null if failed
 * Side effects: Logs response status and integrations data to console
 */
const getJiraIntegrationsForProject = async(projectId, jwtToken) => {

    const requestBody = {
        projectId: projectId
    };

    const response = await fetch(`${wupoServerUri.devnet}/api/secure/jira/project`, {
        method: "POST",
        body: JSON.stringify(requestBody),
        headers: {
            "Authorization": `Bearer ${jwtToken}`,
            "Content-Type": "application/json; charset=UTF-8",
        },
    })
    .catch((error) => {
        console.log("Error: " + error);
    });

    console.log(response.status);
    if(response.status === 200 ){
        const jsonResponse = await response.json();
        console.log(jsonResponse);

        return jsonResponse;
    }

    else {
        return null;
    }
};

/**
 * Retrieves a specific Jira integration by its ID
 * Fetches detailed Jira integration configuration and settings
 * @param {string} integrationId - ID of the Jira integration to retrieve
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Jira integration data if successful, null if failed
 * Side effects: Logs response status and integration data to console
 */
const getJiraIntegrationById = async(integrationId, jwtToken) => {
    const response = await fetch(`${wupoServerUri.devnet}/api/secure/jira/${integrationId}`, {
        method: "GET",
        headers: {
            "Authorization": `Bearer ${jwtToken}`,
        },
    })
    .catch((error) => {
        console.log("Error: " + error);
    });

    console.log(response.status);
    if(response.status === 200 ){
        const jsonResponse = await response.json();
        console.log(jsonResponse);

        return jsonResponse;
    }

    else {
        return null;
    }
};

/**
 * Deletes a Jira integration from the system
 * Removes Jira integration and disconnects project from Jira
 * @param {string} integrationId - ID of the Jira integration to delete
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<boolean>} True if deletion successful, false if failed
 * Side effects: Logs response status to console
 */
const deleteJiraIntegration = async(integrationId, jwtToken) => {
    const response = await fetch(`${wupoServerUri.devnet}/api/secure/jira/${integrationId}`, {
        method: "DELETE",
        headers: {
            "Authorization": `Bearer ${jwtToken}`,
        },
    })
    .catch((error) => {
        console.log("Error: " + error);
    });

    console.log(response.status);
    if(response.status === 204 ){
        return true;
    }

    else {
        return false;
    }
};

/**
 * Refreshes a Jira integration with updated configuration
 * Updates Jira integration settings and re-syncs data
 * @param {string} integrationId - ID of the Jira integration to refresh
 * @param {string} projectId - ID of the project associated with integration
 * @param {string} jiraUrl - Updated Jira instance URL
 * @param {string} jiraProjectKey - Updated Jira project key identifier
 * @param {string} username - Updated Jira username for authentication
 * @param {string} apiToken - Updated Jira API token for authentication
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Refresh response if successful, null if failed
 * Side effects: Logs response status and refresh data to console
 */
const refreshJiraIntegration = async(integrationId, projectId, jiraUrl, jiraProjectKey, username, apiToken, jwtToken) => {
    const requestBody = {
        projectId: projectId,
        jiraUrl: jiraUrl,
        jiraProjectKey: jiraProjectKey,
        username: username,
        apiToken: apiToken
    };
    
    const response = await fetch(`${wupoServerUri.devnet}/api/secure/jira/${integrationId}/refresh`, {
        method: "POST",
        body: JSON.stringify(requestBody),
        headers: {
            "Authorization": `Bearer ${jwtToken}`,
            "Content-Type": "application/json; charset=UTF-8",
        },
    })
    .catch((error) => {
        console.log("Error: " + error);
    });

    console.log(response.status);
    if(response.status === 200 ){
        const jsonResponse = await response.json();
        console.log(jsonResponse);

        return jsonResponse;
    }

    else {
        return null;
    }
};

/**
 * Retrieves all meetings for a specific project
 * Fetches comprehensive meeting data and information for project
 * @param {string} projectId - ID of the project to retrieve meetings for
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Project meetings data if successful, null if failed
 * Side effects: Logs response status and meetings data to console
 */
const getMeetingsForProject = async(projectId, jwtToken) => {
    const response = await fetch(`${wupoServerUri.devnet}/api/secure/teams/project/${projectId}`, {
        method: "GET",
        headers: {
            "Authorization": `Bearer ${jwtToken}`,
        },
    })
    .catch((error) => {
        console.log("Error: " + error);
    });

    console.log(response.status);
    if(response.status === 200 ){
        const jsonResponse = await response.json();
        console.log(jsonResponse);

        return jsonResponse;
    }

    else {
        return null;
    }
};

/**
 * Retrieves meetings for a project within a specified date range
 * Fetches meeting data filtered by project and date constraints
 * @param {string} projectId - ID of the project to retrieve meetings for
 * @param {string} startDate - Start date for meeting range filter
 * @param {string} endDate - End date for meeting range filter
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Filtered meetings data if successful, null if failed
 * Side effects: Logs response status and meetings data to console
 */
const getMeetingsForProjectInDateRange = async(projectId, startDate, endDate, jwtToken) => {
    const requestBody = {
        projectId: projectId,
        startDate: startDate,
        endDate: endDate
    };
    
    const response = await fetch(`${wupoServerUri.devnet}/api/secure/teams/project/date-range`, {
        method: "POST",
        body: JSON.stringify(requestBody),
        headers: {
            "Authorization": `Bearer ${jwtToken}`,
            "Content-Type": "application/json; charset=UTF-8",
        },
    })
    .catch((error) => {
        console.log("Error: " + error);
    });

    console.log(response.status);
    if(response.status === 200 ){
        const jsonResponse = await response.json();
        console.log(jsonResponse);

        return jsonResponse;
    }

    else {
        return null;
    }
};

/**
 * Retrieves a specific meeting by its ID
 * Fetches detailed meeting information and metadata
 * @param {string} meetingId - ID of the meeting to retrieve
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Meeting data if successful, null if failed
 * Side effects: Logs response status and meeting data to console
 */
const getMeetingById = async(meetingId, jwtToken) => {
    const response = await fetch(`${wupoServerUri.devnet}/api/secure/teams/${meetingId}`, {
        method: "GET",
        headers: {
            "Authorization": `Bearer ${jwtToken}`,
        },
    })
    .catch((error) => {
        console.log("Error: " + error);
    });

    console.log(response.status);
    if(response.status === 200 ){
        const jsonResponse = await response.json();
        console.log(jsonResponse);

        return jsonResponse;
    }

    else {
        return null;
    }
};

/**
 * Deletes a meeting from the system
 * Removes meeting data and disassociates from project
 * @param {string} meetingId - ID of the meeting to delete
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<boolean>} True if deletion successful, false if failed
 * Side effects: Logs response status to console
 */
const deleteMeeting = async(meetingId, jwtToken) => {
    const response = await fetch(`${wupoServerUri.devnet}/api/secure/teams/${meetingId}`, {
        method: "DELETE",
        headers: {
            "Authorization": `Bearer ${jwtToken}`,
        },
    })
    .catch((error) => {
        console.log("Error: " + error);
    });

    console.log(response.status);
    if(response.status === 204 ){
        return true;
    }

    else {
        return false;
    }
};

/**
 * Refreshes Teams meetings for a project with updated sync options
 * Re-syncs meeting data with specified inclusion preferences
 * @param {string} projectId - ID of the project to refresh meetings for
 * @param {string} startDate - Start date for meeting sync range
 * @param {string} endDate - End date for meeting sync range
 * @param {boolean} includeRecordings - Whether to include meeting recordings
 * @param {boolean} includeTranscripts - Whether to include meeting transcripts
 * @param {boolean} includeAttachments - Whether to include meeting attachments
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Refresh response if successful, null if failed
 * Side effects: Logs response status and refresh data to console
 */
const refreshTeamsMeetings = async(projectId, startDate, endDate, includeRecordings, includeTranscripts, includeAttachments, jwtToken) => {
    const requestBody = {
        projectId: projectId,
        startDate: startDate,
        endDate: endDate,
        includeRecordings: includeRecordings || false,
        includeTranscripts: includeTranscripts || false,
        includeAttachments: includeAttachments || false
    };
    
    const response = await fetch(`${wupoServerUri.devnet}/api/secure/teams/refresh`, {
        method: "POST",
        body: JSON.stringify(requestBody),
        headers: {
            "Authorization": `Bearer ${jwtToken}`,
            "Content-Type": "application/json; charset=UTF-8",
        },
    })
    .catch((error) => {
        console.log("Error: " + error);
    });
    
    console.log(response.status);
    if (response.status === 200) {
        const jsonResponse = await response.json();
        console.log(jsonResponse);
        
        return jsonResponse;
    } else {
        return null;
    }
};

/**
 * Loads meetings for a project within a specified date range
 * Retrieves meeting data filtered by project and date constraints
 * @param {string} projectId - ID of the project to load meetings for
 * @param {string} startDate - Start date for meeting range filter
 * @param {string} endDate - End date for meeting range filter
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Meeting data if successful, null if failed
 * Side effects: Logs response status and meeting data to console
 */
const loadMeetingsInDateRange = async(projectId, startDate, endDate, jwtToken) => {
    const requestBody = {
        projectId: projectId,
        startDate: startDate,
        endDate: endDate
    };
    
    const response = await fetch(`${wupoServerUri.devnet}/api/secure/teams/meetings/date-range`, {
        method: "POST",
        body: JSON.stringify(requestBody),
        headers: {
            "Authorization": `Bearer ${jwtToken}`,
            "Content-Type": "application/json; charset=UTF-8",
        },
    })
    .catch((error) => {
        console.log("Error: " + error);
    });
    
    console.log(response.status);
    if (response.status === 200) {
        const jsonResponse = await response.json();
        console.log(jsonResponse);
        
        return jsonResponse;
    } else {
        return null;
    }
};

export {
    uploadObjectives, 
    uploadBudgets,
    extractHeaders, 
    getObjectivesByProject,
    getBudgetsByProject,
    associateObjectiveWithProject,
    associateBudgetWithProject,
    deleteObjective, 
    deleteBudget,
    getAllObjectives,
    getAllBudgets,
    createProject,
    updateProject,
    getProjectById,
    getProjectsByClient,
    getAllProjects,
    deleteProject,
    searchProjects,
    createProjectWithOwner,
    addMemberToProject,
    removeMemberFromProject,
    getProjectMembers,
    getAllProjectRoles,
    createTeam,
    addTeamToProject,
    getProjectTeams,
    canViewObjectives,
    canEditObjectives,
    canViewBudgets,
    canEditBudgets,
    getProjectAssessments,
    getAssessmentById,
    syncProjectWithJira,
    getJiraIntegrationsForProject,
    getJiraIntegrationById,
    deleteJiraIntegration,
    refreshJiraIntegration,
    syncProjectWithTeams,
    getMeetingsForProject,
    getMeetingsForProjectInDateRange,
    getMeetingById,
    deleteMeeting,
    refreshTeamsMeetings,
    loadMeetingsInDateRange
};