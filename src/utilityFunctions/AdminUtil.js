/**
 * AdminUtil - Administrative User Management Utility Functions
 * 
 * This is a utility component that provides administrative functions for managing
 * users across the platform. It includes functions to retrieve all users, client users,
 * and advisor users from the backend API. These functions are used by admin interfaces
 * to display user information and manage platform users.
 * 
 * Role: Utility component for administrative user management operations
 * Architecture: Collection of async functions that interact with admin API endpoints
 * Dependencies: Requires wupoServerUri configuration and JWT authentication tokens
 */

import {wupoServerUri} from '../Api';

/**
 * Retrieves all users from the platform for administrative purposes
 * Makes an authenticated API call to fetch comprehensive user information
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} User data object if successful, null if failed
 * Side effects: Logs response status and user data to console
 */
const getAllUsers = async(jwtToken) => {
  
  const response = await fetch(`${wupoServerUri.devnet}/api/admin/allUsersInfo`, {
      method: "POST",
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
    const product = await response.json();
    console.log(product);

    return product;
  }

  else {
    return null;
  }
}

/**
 * Retrieves all client users from the platform for administrative purposes
 * Makes an authenticated API call to fetch client-specific user information
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Client user data object if successful, null if failed
 * Side effects: Logs response status and client user data to console
 */
const getAllClientUsers = async(jwtToken) => {
  
  const response = await fetch(`${wupoServerUri.devnet}/api/admin/allClientUsersInfo`, {
      method: "POST",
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
    const product = await response.json();
    console.log(product);

    return product;
  }

  else {
    return null;
  }
}

/**
 * Retrieves all advisor users from the platform for administrative purposes
 * Makes an authenticated API call to fetch advisor-specific user information
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Advisor user data object if successful, null if failed
 * Side effects: Logs response status and advisor user data to console
 */
const getAllAdvisorUsers = async(jwtToken) => {
  
  const response = await fetch(`${wupoServerUri.devnet}/api/admin/allAdvisorUsersInfo`, {
      method: "POST",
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
    const product = await response.json();
    console.log(product);

    return product;
  }

  else {
    return null;
  }
}

/**
 * Exports all administrative utility functions for external use
 * Provides access to user management operations throughout the application
 */
export{getAllAdvisorUsers, getAllClientUsers, getAllUsers};