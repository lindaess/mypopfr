/**
 * AuthUtil - Authentication and User Management Utility Functions
 * 
 * This is a utility component that provides comprehensive authentication and user
 * management functionality. It handles user registration, login, personal information
 * management, language preferences, and WebAuthn credential operations. These functions
 * are essential for user authentication flow and account management throughout the platform.
 * 
 * Role: Utility component for authentication and user management operations
 * Architecture: Collection of async functions that interact with auth and secure API endpoints
 * Dependencies: Requires wupoServerUri configuration and JWT authentication tokens
 */

import {wupoServerUri} from "../Api";

/**
 * Handles user registration with comprehensive response status handling
 * Processes registration information and returns appropriate response based on status codes
 * @param {Object} registerInfo - User registration information object
 * @returns {Promise<Object>} Customized response object with status and response data
 * Side effects: Logs registration info and response status to console
 */
const authRegister = async(registerInfo) => {
  
    console.log(registerInfo);

    const response = await fetch(`${wupoServerUri.devnet}/api/auth/completeregister`, {
        method: "POST",
        body: JSON.stringify(registerInfo),
        credentials: 'include',
        headers: {
        // "Authorization": `Bearer ${jwtToken}`,
        "Content-Type": "application/json; charset=UTF-8",
        },
    })


    console.log(response.status);
    const customizedResponse = {
        status: "",
        response: "",
    }

    if(response.status === 200){
        customizedResponse.status = 200;
        customizedResponse.response = await response.arrayBuffer();
        return customizedResponse;

    }

    else if(response.status === 201){
        customizedResponse.status = 201;
        customizedResponse.response = await response.json();
        return customizedResponse;
    }

    else if(response.status === 428){
        customizedResponse.status = 428;
        return customizedResponse;
    }

    else if(response.status === 409){
        customizedResponse.status = 409;
        return customizedResponse;
    }

    else if(response.status === 417){
        customizedResponse.status = 417;
        return customizedResponse;
    }
  
}

/**
 * Handles user login authentication
 * Processes login credentials and returns the authentication response
 * @param {Object} requestObject - Login credentials and authentication data
 * @returns {Promise<Response|null>} Fetch response object if successful, null if failed
 * Side effects: Logs request object and handles fetch errors
 */
const authLogin = async(requestObject) => {
  
  console.log(requestObject);

  const response = await fetch(`${wupoServerUri.devnet}/api/auth/newlogin`, {
      method: "POST",
      body: JSON.stringify(requestObject),
      credentials: 'include',
      headers: {
      "Content-Type": "application/json; charset=UTF-8",
      },
  })
  .catch((error) => {
    console.log("Error: " + error);
    return null;
  })

  return response;

}


/**
 * Registers user personal information with secure API endpoint
 * Sends personal information to backend for user profile creation
 * @param {Object} requestObject - Personal information data object
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Bank account data if successful, null if failed
 * Side effects: Logs request object and response status to console
 */
const registerUserPii = async(requestObject, jwtToken) => {
  
    console.log(requestObject);
  
    const response = await fetch(`${wupoServerUri.devnet}/api/secure/clientspost`, {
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
      const bankAccount = await response.json();
      console.log(bankAccount);
  
      return bankAccount;
    }
  
    else {
      return null;
    }
}

/**
 * Sets user experience language preference
 * Updates the language setting for user interface display
 * @param {Object} requestObject - Language preference configuration object
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Language configuration data if successful, null if failed
 * Side effects: Logs request object and response status to console
 */
const setUxLanguage = async(requestObject, jwtToken) => {

  console.log(requestObject);

  const response = await fetch(`${wupoServerUri.devnet}/api/secure/defineUxLanguage`, {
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
    const langUx = await response.json();
    console.log(langUx);

    return langUx;
  }

  else {
    return null;
  }
}

/**
 * Sets user language preference for the application
 * Updates the language setting for user account
 * @param {Object} requestObject - Language preference configuration object
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Language configuration data if successful, null if failed
 * Side effects: Logs request object and response status to console
 */
const setUserLanguage = async(requestObject, jwtToken) => {

  console.log(requestObject);

  const response = await fetch(`${wupoServerUri.devnet}/api/secure/setUserLanguage`, {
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
    const langUx = await response.json();
    console.log(langUx);

    return langUx;
  }

  else {
    return null;
  }
}

/**
 * Retrieves user experience language preference
 * Fetches the current language setting for user interface
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Language configuration data if successful, null if failed
 * Side effects: Logs response status to console
 */
const getUxLanguage = async(jwtToken) => {

  const response = await fetch(`${wupoServerUri.devnet}/api/auth/uxLanguage`, {
      method: "POST",
      // body: JSON.stringify(requestObject),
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
    const langUx = await response.json();
    console.log(langUx);

    return langUx;
  }

  else {
    return null;
  }
}

/**
 * Creates WebAuthn credentials for enhanced authentication
 * Sets up biometric or hardware key authentication for user account
 * @param {Object} requestObject - WebAuthn credential creation parameters
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} WebAuthn credential data if successful, null if failed
 * Side effects: Logs request object and response status to console
 */
const createWebauthnCredentials = async(requestObject, jwtToken) => {

  console.log(requestObject);

  const response = await fetch(`${wupoServerUri.devnet}/api/auth/webauthnCredentials`, {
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
    const langUx = await response.json();
    console.log(langUx);

    return langUx;
  }

  else {
    return null;
  }
}

/**
 * Retrieves WebAuthn credentials for user account
 * Fetches existing biometric or hardware key authentication credentials
 * @param {Object} requestObject - WebAuthn credential retrieval parameters
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} WebAuthn credential data if successful, null if failed
 * Side effects: Logs request object and response status to console
 */
const getWebauthnCredentials = async(requestObject, jwtToken) => {

  console.log(requestObject);

  const response = await fetch(`${wupoServerUri.devnet}/api/auth/getWebauthnCredentials`, {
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
    const langUx = await response.json();
    console.log(langUx);

    return langUx;
  }

  else {
    return null;
  }
}

/**
 * Verifies WebAuthn credentials for authentication
 * Validates biometric or hardware key authentication during login
 * @param {Object} requestObject - WebAuthn credential verification parameters
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Verification result data if successful, null if failed
 * Side effects: Logs request object and response status to console
 */
const verifyWebauthnCredentials = async(requestObject, jwtToken) => {

  console.log(requestObject);

  const response = await fetch(`${wupoServerUri.devnet}/api/auth/webauthnCredentialsVerification`, {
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
    const langUx = await response.json();
    console.log(langUx);

    return langUx;
  }

  else {
    return null;
  }
};

/**
 * Exports all authentication utility functions for external use
 * Provides access to authentication and user management operations throughout the application
 */
export {authRegister, setUxLanguage, getUxLanguage, createWebauthnCredentials, getWebauthnCredentials, 
  verifyWebauthnCredentials, authLogin, setUserLanguage}