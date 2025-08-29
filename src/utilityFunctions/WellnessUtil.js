/**
 * WellnessUtil - Wellness and AI Assistant Management Utility Functions
 * 
 * This is a utility component that provides comprehensive wellness and AI assistant
 * functionality for the platform. It handles user management, chat sessions, system prompts,
 * audio processing, client management, and project assessment generation. These functions
 * support the AI-powered wellness and planning features of the application.
 * 
 * Role: Utility component for wellness features and AI assistant operations
 * Architecture: Collection of async functions organized by functional areas (users, chat, audio, clients)
 * Dependencies: Requires wupoServerUri configuration and JWT authentication tokens
 */

import {wupoServerUri} from '../Api';

/**
 * Retrieves all usernames from the platform for user management
 * Fetches comprehensive list of registered usernames for administrative purposes
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Username data if successful, null if failed
 * Side effects: Logs response status and username data to console
 */
const getAllUsernames = async(jwtToken) => {

  const response = await fetch(`${wupoServerUri.devnet}/api/secure/getAllUsernames`, {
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
};

/**
 * Retrieves information for a single user based on request parameters
 * Fetches detailed user information for specific user management operations
 * @param {Object} requestObject - User identification and request parameters
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} User data if successful, null if failed
 * Side effects: Logs request object and response status to console
 */
const getSingleUser = async(requestObject, jwtToken) => {
  
  console.log(requestObject);

  const response = await fetch(`${wupoServerUri.devnet}/api/secure/getSingleUser`, {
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
    const product = await response.json();
    console.log(product);

    return product;
  }

  else {
    return null;
  }
}

/**
 * Persists personal information for user profile creation
 * Sends personal information to backend for user profile establishment
 * @param {Object} requestObject - Personal information data object
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Personal info response if successful, null if failed
 * Side effects: Logs request object and response status to console
 */
const persistPersonalInfo = async(requestObject, jwtToken) => {
  
  console.log(requestObject);

  const response = await fetch(`${wupoServerUri.devnet}/api/secure/createPersonalInfo`, {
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
    const product = await response.json();
    console.log(product);

    return product;
  }

  else {
    return null;
  }
};

/**
 * Creates a new chat session for AI assistant interactions
 * Initializes chat session for user conversations with Grace AI assistant
 * @param {Object} requestObject - Chat session creation parameters
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Chat session data if successful, null if failed
 * Side effects: Logs request object and response status to console
 */
const createChatSession = async(requestObject, jwtToken) => {
  
  console.log(requestObject);

  const response = await fetch(`${wupoServerUri.devnet}/api/secure/createChatSession`, {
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
    const product = await response.json();
    console.log(product);

    return product;
  }

  else {
    return null;
  }
}

/**
 * Manages chat completions for AI assistant conversations
 * Handles ongoing chat interactions and AI responses
 * @param {Object} requestObject - Chat completion request parameters
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Chat completion response if successful, null if failed
 * Side effects: Logs request object and response status to console
 */
const manageChatCompletions = async(requestObject, jwtToken) => {
  
  console.log(requestObject);

  const response = await fetch(`${wupoServerUri.devnet}/api/secure/manageChatCompletions`, {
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
    const product = await response.json();
    console.log(product);

    return product;
  }

  else {
    return null;
  }
}

/**
 * Updates system prompts for chat session configuration
 * Modifies AI assistant behavior and responses for specific chat sessions
 * @param {Object} requestObject - System prompt update parameters
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Update response if successful, null if failed
 * Side effects: Logs request object and response status to console
 */
const updateChatSessionSystemPrompts = async(requestObject, jwtToken) => {
  
  console.log(requestObject);

  const response = await fetch(`${wupoServerUri.devnet}/api/secure/updateChatSessionSystemPrompts`, {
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
    const product = await response.json();
    // console.log(product);

    return product;
  }

  else {
    return null;
  }
};


/**
 * Retrieves all system prompts for AI assistant configuration
 * Fetches available system prompts for chat session management
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} System prompts data if successful, null if failed
 * Side effects: Logs response status and system prompts data to console
 */
const getAllSystemPrompts = async(jwtToken) => {

  const response = await fetch(`${wupoServerUri.devnet}/api/secure/getAllSystemPrompts`, {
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
};

/**
 * Updates system prompts for AI assistant behavior modification
 * Modifies global system prompt configurations
 * @param {Object} requestObject - System prompt update parameters
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Update response if successful, null if failed
 * Side effects: Logs request object and response status to console
 */
const updateSystemPrompts = async(requestObject, jwtToken) => {
  
  console.log(requestObject);

  const response = await fetch(`${wupoServerUri.devnet}/api/secure/updateSystemPrompts`, {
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
    const product = await response.json();
    console.log(product);

    return product;
  }

  else {
    return null;
  }
};


/**
 * Handles user blocking operations for account management
 * Manages user account status and access restrictions
 * @param {Object} requestObject - User blocking parameters and status
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Block operation response if successful, null if failed
 * Side effects: Logs request object and response status to console
 */
const handleBlockUser = async(requestObject, jwtToken) => {
  
  console.log(requestObject);

  const response = await fetch(`${wupoServerUri.devnet}/api/secure/handleBlockUser`, {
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
    const product = await response.json();
    console.log(product);

    return product;
  }

  else {
    return null;
  }
};

/**
 * Changes personal information for existing user profiles
 * Updates user profile data and personal information
 * @param {Object} requestObject - Personal information update parameters
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Update response if successful, null if failed
 * Side effects: Logs request object and response status to console
 */
const changePersonalInfo = async(requestObject, jwtToken) => {
  
  console.log(requestObject);

  const response = await fetch(`${wupoServerUri.devnet}/api/secure/changePersonalInfo`, {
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
    const product = await response.json();
    console.log(product);

    return product;
  }

  else {
    return null;
  }
};

/**
 * Uploads audio input files for speech processing
 * Handles audio file uploads for speech-to-text and AI processing
 * @param {FormData} formData - Form data containing audio file
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<string|null>} "ok" if successful, null if failed
 * Side effects: Logs audio file data and response status to console
 */
const audioInputFileUpload = async (formData, jwtToken) => {
  
  console.log(formData.get("audioFile"));

  const response = await  fetch(`${wupoServerUri.devnet}/api/secure/audioInput`, {
        method: "POST",
        body: formData,
        headers: {
          "Authorization": `Bearer ${jwtToken}`,
        },
  }).catch((error) => {
      console.log("Error: " + error);
  });

  console.log(response.status);
  if(response.status === 200){

      return "ok";
  }
  else{
      return null;
  }
};

/**
 * Handles audio streaming for real-time speech processing
 * Manages streaming audio data for live speech recognition
 * @param {Object} requestObject - Audio streaming parameters and configuration
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Audio streaming response if successful, null if failed
 * Side effects: Logs request object and response status to console
 */
const handleAudioStreaming = async(requestObject, jwtToken) => {
  
  console.log(requestObject);

  const response = await fetch(`${wupoServerUri.devnet}/api/secure/handleAudioStreaming`, {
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
 * Deletes wellness user accounts
 * Removes user accounts from the wellness system
 * @param {Object} requestObject - User deletion parameters
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<string|null>} "ok" if successful, null if failed
 * Side effects: Logs request object and response status to console
 */
const deleteWellnessUser = async(requestObject, jwtToken) => {
  
  console.log(requestObject);

  const response = await fetch(`${wupoServerUri.devnet}/api/secure/deleteWellnessUser`, {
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
    // const jsonResponse = await response.json();
    // console.log(jsonResponse);

    return "ok";
  }

  else {
    return null;
  }
};

/**
 * Uploads files and initiates chat completions
 * Handles file uploads combined with chat functionality
 * @param {FormData} formData - Form data containing files and chat request
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Upload and chat response if successful, null if failed
 * Side effects: Logs files and chat request data, response status to console
 */
const uploadFilesAndChat = async(formData, jwtToken) => {
  
  console.log(formData.get("files"));
  console.log(formData.get("chatCompletionsRequest"));

  const response = await fetch(`${wupoServerUri.devnet}/api/secure/uploadFilesAndChat`, {
      method: "POST",
      body: formData,
      // credentials: 'include',
      headers: {
        "Authorization": `Bearer ${jwtToken}`,
        // "Content-Type": "application/json; charset=UTF-8",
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
 * Creates new client accounts for advisor management
 * Establishes client profiles in the wellness system
 * @param {Object} requestObject - Client creation parameters and data
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Client creation response if successful, null if failed
 * Side effects: Logs request object and response status to console
 */
const createClient = async(requestObject, jwtToken) => {

  console.log(requestObject);

  const response = await fetch(`${wupoServerUri.devnet}/api/secure/createClient`, {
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
    const body = await response.json();
    console.log(body);

    return body;
  }

  else {
    return null;
  }
};

/**
 * Invites clients to join the platform
 * Sends invitation requests to potential clients
 * @param {Object} requestObject - Client invitation parameters and data
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Invitation response if successful, null if failed
 * Side effects: Logs request object and response status to console
 */
const inviteClient = async(requestObject, jwtToken) => {

  console.log(requestObject);

  const response = await fetch(`${wupoServerUri.devnet}/api/secure/inviteClient`, {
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
    const body = await response.json();
    console.log(body);

    return body;
  }

  else {
    return null;
  }
};

/**
 * Generates project assessment using AI analysis
 * Creates comprehensive project evaluation and recommendations
 * @param {Object} request - Project assessment generation parameters
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Project assessment data if successful, null if failed
 * Side effects: Logs response status and assessment data to console
 */
const generateProjectAssessment = async (request, jwtToken) => {
    const response = await fetch(`${wupoServerUri.devnet}/api/secure/generateProjectAssessment`, {
        method: "POST",
        body: JSON.stringify(request),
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
 * Retrieves all advisor-client relationship information
 * Fetches comprehensive advisor-client mapping data for management
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object|null>} Advisor-client data if successful, null if failed
 * Side effects: Logs response status and advisor-client data to console
 */
const getAllAdvisorClientsInfo = async(jwtToken) => {

  const response = await fetch(`${wupoServerUri.devnet}/api/secure/getAllAdvisorClientsInfo`, {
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
};

/**
 * Exports all wellness utility functions for external use
 * Provides access to wellness features, AI assistant operations, and user management throughout the application
 */
export {createChatSession, manageChatCompletions, updateChatSessionSystemPrompts, getAllSystemPrompts, updateSystemPrompts, getAllUsernames, getSingleUser,
    changePersonalInfo, handleBlockUser, audioInputFileUpload, handleAudioStreaming,
    deleteWellnessUser, uploadFilesAndChat, createClient, inviteClient, generateProjectAssessment, persistPersonalInfo, getAllAdvisorClientsInfo}; 