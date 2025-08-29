/**
 * FetchUtil - Fetch API Utility Functions for Authentication and Verification
 * 
 * This is a utility component that provides specialized fetch operations for
 * authentication, device verification, and phone validation. It handles user
 * device association, phone verification, and verification code operations
 * using the platform's authentication API endpoints.
 * 
 * Role: Utility component for authentication and verification fetch operations
 * Architecture: Collection of fetch functions with specific error handling and response processing
 * Dependencies: Requires wupoServerUri configuration, sweetalert for notifications, and operation result texts
 */

import {wupoServerUri, retailerTokens, retailersTokensReferenceCurrency } from "../Api";
import swal from "sweetalert";
import operationUnsuccesful from "../Texts/OperationResult.js";

/**
 * Fetches device users for fingerprint verification and autocomplete login
 * Retrieves user information based on fingerprint verification data
 * @param {Object} FPVerification - Fingerprint verification object containing device/user data
 * @returns {Promise<Object|string>} User login data if found, "Not found" string if unsuccessful
 * Side effects: Logs verification data, server URI, response status, and user login data to console
 */
function fetchDevicesUsers(FPVerification){
    console.log(FPVerification) //DEBUG
    console.log(wupoServerUri.devnet) //DEBUG
    return(
        fetch(`${wupoServerUri.devnet}/api/auth/autocompleteLogin`, {
            method: "POST",
            body: JSON.stringify(FPVerification),
            credentials: 'include',
            headers: {
              "Content-Type": "application/json",
            },
        })
        .then((response) => {
            console.log(response.status);
            if(response.status === 200){
                return response.json();
            }
            else{
                return "Not found";
            }
        })
        .then((userLogin) => {
            // console.log(userLogin); // DEBUG PRINTING
            
            return userLogin;
        })
        .catch((error) => {
            console.log("Error: " + error);
        })
    )
}

/**
 * Validates phone numbers for user verification process
 * Sends phone verification request to backend for validation
 * @param {Object} verificationObj - Phone verification object containing phone number and verification data
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object>} Verification response data from backend
 * Side effects: Logs verification object, response status, and verification result to console
 */
function phoneValidation(verificationObj, jwtToken){
    console.log(verificationObj) //LOANS DEBUG PRINTING

    return(
        fetch(`${wupoServerUri.devnet}/api/secure/phoneverify`, {
            method: "POST",
            body: JSON.stringify(verificationObj),
            credentials: 'include',
            headers: {
              "Authorization": `Bearer ${jwtToken}`,
              "Content-Type": "application/json",
            },
        })
        .then((response) => {
            console.log(response.status);
            return response.json();
            // if(response.status === 200){
            //     return response.json();
            // }
            // else{
            //     return "Not found";
            // }
        })
        .then((verification) => {
            console.log(verification); // //LOANS DEBUG PRINTING
            
            return verification;
        })
        .catch((error) => {
            console.log("Error: " + error);
        })
    )
}

/**
 * Sends phone verification code to user's phone number
 * Initiates SMS verification code delivery for phone number verification
 * @param {Object} visitorphone - Phone verification object containing phone number
 * @param {string} jwtToken - JWT authentication token for API access
 * @returns {Promise<Object>} Phone code verification response from backend
 * Side effects: Logs phone data, response status, and verification result to console
 */
function phoneCode(visitorphone, jwtToken){
    console.log(visitorphone) //LOANS DEBUG PRINTING

    return(
        fetch(`${wupoServerUri.devnet}/api/secure/phonecode`, {
            method: "POST",
            body: JSON.stringify(visitorphone),
            credentials: 'include',
            headers: {
              "Authorization": `Bearer ${jwtToken}`,
              "Content-Type": "application/json",
            },
        })
        .then((response) => {
            console.log(response.status);
            return response.json();
            // if(response.status === 200){
            //     return response.json();
            // }
            // else{
            //     return "Not found";
            // }
        })
        .then((verification) => {
            console.log(verification); // //LOANS DEBUG PRINTING
            
            return verification;
        })
        .catch((error) => {
            console.log("Error: " + error);
        })
    )
}

/**
 * Exports all fetch utility functions for external use
 * Provides access to authentication and verification operations throughout the application
 */
export{fetchDevicesUsers, phoneValidation, phoneCode}