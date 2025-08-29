/**
 * Login component provides a comprehensive authentication interface for user login with
 * support for traditional password-based authentication and modern WebAuthn biometric
 * authentication. This component acts as a page component that handles the complete
 * user authentication flow, including device fingerprinting, credential verification,
 * and role-based navigation after successful login.
 * 
 * The component integrates with the backend API for authentication and supports multiple
 * authentication methods including username/password, TOTP tokens, and biometric
 * authentication through WebAuthn. It includes device recognition for returning users,
 * automatic credential retrieval, and intelligent routing based on user profile status.
 * The component is part of the authentication system and serves as the main entry point
 * for existing users to access the application.
 */
import React, { useState, useEffect } from "react";
import { useHistory, Link} from "react-router-dom";
import { PuffLoader } from "react-spinners";
import swal from "sweetalert";
import { css } from "@emotion/react";
import Colors from "../../components/ui/Colors";
import FingerprintJS from '@fingerprintjs/fingerprintjs';
// import FingerprintJS from '@fingerprintjs/fingerprintjs-pro';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import {Box, Grid, Button, TextField, Autocomplete, Typography} from '@mui/material';
import {getUxLanguage, createWebauthnCredentials, 
  verifyWebauthnCredentials, getWebauthnCredentials, authLogin} from "../../utilityFunctions/AuthUtil";
import { fetchDevicesUsers } from "../../../src/utilityFunctions/FetchUtil";
import { webauthnPKRpId } from "../../Api";
import {loaderAnimation} from "../../Api";
import { useTranslation } from 'react-i18next';
import { FirstPageRounded } from "@mui/icons-material";
import CustomLoader from "../../components/CustomLoader";

const cssLoader = css`
  display: block;
  margin-left: auto;
  margin-right: auto;
`;

const userNewDevice = {
  username: "",
  password: "",
  totpToken: "",
  deviceConfirmation: "CONFIRMATION_PENDING",
  deviceFingerprint: "",
  totpEnabled: false
};

const fpPromise = FingerprintJS.load();
// const fpPromise = FingerprintJS.load({token: 'nDQ31LvAqr3zFsWM8omJ'});

let profileCompletedCondition = false;


 const loginData = {
        accountId: "",
        ilpBearerToken: "",
        totpToken: "",
        jwtToken: "",
        profileCompleted: "",
        roles: "",
 };

let autocompleteUsers = false; 

let usersAutocompleteArray = null;

const getWebauthnCredentialsRequest ={
  username: "",
};

export default function Login(props) {

  const { userdata, updateNavBarEnabled, navBarEnabled} = props;
  
  const history = useHistory();

  const { t, i18n } = useTranslation();

  const steps = [
    {
      key: "username",
      name: t("Register.email"),
      value: "",
    },
    {
      key: "password",
      name: t("Register.password"),
      value: "",
    }
  ]; 

  /**
 * Retrieves WebAuthn credentials for the specified username from the backend.
 * This function fetches the user's registered biometric credentials and initiates
 * the WebAuthn authentication flow. If no credentials are found, it falls back
 * to traditional password authentication.
 * 
 * @async
 * @returns {Promise<void>}
 */
  const getUserCredentials = async () => {

    console.log("Getting webauthn credentials");    

    setLoading(true);
    const response = await getWebauthnCredentials(getWebauthnCredentialsRequest, loginData.jwtToken);
    setLoading(false);

    if(!response){
      
      handleNextClick();
      return;
    }

    const getWebAuthnRequest = {};
    getWebAuthnRequest.webauthnCredentials = response;
    console.log(getWebAuthnRequest);
    getWebAuthn(getWebAuthnRequest);

    return;
  };

  /**
 * Initiates the WebAuthn authentication process using the retrieved credentials.
 * This function handles the biometric authentication flow, including credential
 * verification, challenge validation, and response processing. It manages the
 * complete WebAuthn assertion process and handles authentication responses.
 * 
 * @async
 * @param {Object} userfpCredentials - Object containing WebAuthn credentials and user info
 * @returns {Promise<void>}
 */
  const getWebAuthn = async(userfpCredentials) => {

    console.log(userfpCredentials);

    if(!userfpCredentials || !userfpCredentials.webauthnCredentials){
      console.log("No webauthn credentials in getwebauthn");
      handleNextClick();
      return;
    }

    const isBiometricAvailable = await checkWebAuthnSupport();

    if(!isBiometricAvailable){
      console.log("Biometric not available");
      handleNextClick();
      return;
    };

    const webAuthnCredentials = userfpCredentials.webauthnCredentials;

    const options = {
      publicKey: {
        // Challenge to prevent replay attacks
        challenge: new Uint8Array(32),
        // Allow all associated credential IDs for the user
        allowCredentials: webAuthnCredentials.map((credentials) => ({
          type: 'public-key',
          id: base64urlToUint8Array(credentials.credentialId),
          transports: ['internal'] // Transports the authenticator supports
        })),
      },
    };

    try{
      console.log(options);
      setLoading(true);
      const assertionResponse = await navigator.credentials.get(options);
      console.log("User has an authenticator registered:", assertionResponse);
      

      // Extract authenticator data
      const authenticatorDataArrayBuffer = assertionResponse.response.authenticatorData;
      // Convert the authenticator data to base64 string
      const authenticatorDataBase64 = arrayBufferToBase64Auth(authenticatorDataArrayBuffer);


      // Extract the signature
      const signatureArrayBuffer = assertionResponse.response.signature;
      // Convert the signature to base64 string
      const signatureBase64 = arrayBufferToBase64Auth(signatureArrayBuffer);


      //Extract clientDataJSON and SHA256 as the signature seems to be over authenticatorData + SHA256(clientDataJSON)

      const clientDataJSON = assertionResponse.response.clientDataJSON;
      // Convert the signature to base64 string
      const clientDataJSONBase64 = arrayBufferToBase64Auth(clientDataJSON);

      const webathnVerRequest = {
        username: userfpCredentials.user,
        credentialId: assertionResponse.id,
        authenticatorData: authenticatorDataBase64,
        clientDataJSON: clientDataJSONBase64,
        signature: signatureBase64
      };

      console.log(webathnVerRequest);

      const response = await verifyWebauthnCredentials(webathnVerRequest, loginData.jwtToken);
      setLoading(false);

      if(!response){
        console.log("Error verifying webauthn credentials");
        return;
      };

      console.log(response);

      handleWebAuthnResponse(response);


    }catch(error){
      
      setLoading(false);
      console.log(error);

      handleNextClick();
    }

  };

  /**
 * Processes the WebAuthn authentication response and handles successful login.
 * This function validates the authentication response, updates the user session
 * data, and routes the user to the appropriate interface based on their profile
 * completion status and role. It manages the transition from authentication to
 * application access.
 * 
 * @async
 * @param {Object} data - The WebAuthn authentication response data
 * @returns {Promise<void>}
 */
  const handleWebAuthnResponse = async(data) => {
    if (data.accessToken && data.verified === true) {
      console.log(navBarEnabled);
      loginData.accountId = data.username;
      loginData.ilpBearerToken = data.ilpBearerToken;
      loginData.totpToken = data.totpToken;
      loginData.jwtToken = data.accessToken;
      loginData.profileCompleted = data.profileCompleted;
      loginData.roles = data.roles;


      profileCompletedCondition = data.profileCompleted;
      
      userdata({
        accountId: data.username,
        ilpBearerToken: data.ilpBearerToken,
        totpToken: data.totpToken,
        jwtToken: data.accessToken,
        profileCompleted: data.profileCompleted,
        roles: data.roles,
        firstName: data.firstName,
      });

      const profileName = await determineProfile(data)

      if(data.profileCompleted){

        await updateNavBarEnabled(true);

        if(profileName === "ADMIN"){
          history.push("/admin/manage_users");
          return;
        }

        history.push("/projectadvisor/create_project");

      }else{

        console.log(usersAutocompleteArray);
        console.log(userNewDevice);

        const loginParams ={
          username: userNewDevice.username,
          password: userNewDevice.password
        };

        history.push({
          pathname: "/onboarding/personalinformation",
          state: {
            loginParams: loginParams
          }
        });
      }
      
    } 
    else {
      setLoading(false);
      swal({
        title: t("Login.incorrectCredentials"),
        // text: t("Login.incorrectCredentials"),
        icon: "error",
        button: "Ok",
      });
      setStepNumber(0);
      setLength(0);
      return;
    } 

  }

  /**
 * Generates a SHA-256 hash of the provided message for cryptographic operations.
 * This utility function is used in the WebAuthn credential creation process
 * to hash the username for secure credential identification.
 * 
 * @async
 * @param {string} message - The message to hash (typically username)
 * @returns {Promise<Uint8Array>} The SHA-256 hash as a Uint8Array
 */
  const sha256 = async (message) => {
    // Encode the message as UTF-8
    const msgBuffer = new TextEncoder().encode(message);
    // Calculate the hash
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
    // Convert the hash buffer to a Uint8Array
    return new Uint8Array(hashBuffer);
  };

  /**
 * Creates new WebAuthn credentials for biometric authentication.
 * This function handles the registration of new biometric credentials for users
 * who don't have them yet. It includes challenge generation, credential creation,
 * and backend registration of the new credentials.
 * 
 * @async
 * @param {Object} userCredentials - Object containing user information for credential creation
 * @returns {Promise<void>}
 */
  const newWebAuthnCredentials = async (userCredentials) => {

    const isBiometricAvailable = await checkWebAuthnSupport();

    if(!isBiometricAvailable){
      console.log("Biometric not available");
      return;
    };

    const hashedUsername = await sha256(userCredentials.user);

    const createWebAuthnOptions = {
      publicKey:{
        rp:{id: webauthnPKRpId , name: "Wupo"},
        user:{
          id: hashedUsername,
          name: userCredentials.user,
          displayName: userCredentials.user,
        },
        challenge: generateRandomChallenge(32),
        pubKeyCredParams: [
          {type: "public-key", alg: -7},
          { type: "public-key", alg: -257 } // -257 represents RS256
        ],
        authenticatorSelection: {
          authenticatorAttachment: "platform",
          userVerification: "required" // Requires user verification during credential creation
        }
      },
      allowCredentials: [
        {
          id: "credentialsIdentifierOne", // Identifier for the platform authenticator
          type: "public-key",
          transports: ["internal"] // Specify "internal" transport for platform authenticators
        },
        // Add other credentials as needed
      ]
    };

    console.log(createWebAuthnOptions);
    
    try{
      setLoading(true);
      const webAuthnResponse = await navigator.credentials.create(createWebAuthnOptions);

      if(!webAuthnResponse){
        setLoading(false);
        console.log("No response from webauthn");
        
        //If the user cancel the registration or the device + browser cannot handle the registration the user
        //will continue with the traditional password registration
        // handleNextClick();
        return;
      };

      // console.log(webAuthnResponse);

      // Extract public key
      const publicKeyArrayBuffer = webAuthnResponse.response.getPublicKey();
      // Convert the public key to base64 string
      const publicKeyBase64 = arrayBufferToBase64Auth(publicKeyArrayBuffer);


      // Extract the authenticator data
      const authenticatorDataArrayBuffer = webAuthnResponse.response.getAuthenticatorData();
      // Convert the authenticator data to base64 string
      const authenticatorDataBase64 = arrayBufferToBase64Auth(authenticatorDataArrayBuffer);

      

      //Challenge validation
      const clientDataJSON = new TextDecoder().decode(webAuthnResponse.response.clientDataJSON);
      const clientData = JSON.parse(clientDataJSON);
      const receivedChallengeBytes = base64urlToUint8Array(clientData.challenge);


      if(!isEqualUint8Arrays(receivedChallengeBytes, createWebAuthnOptions.publicKey.challenge)){
        console.log("Challenge validation failed");
        return;
      }

      const credentialsRequest = {};
      credentialsRequest.username = userCredentials.user;
      credentialsRequest.credentialId = webAuthnResponse.id;
      credentialsRequest.publicKey = publicKeyBase64;
      credentialsRequest.authenticatorData = authenticatorDataBase64;

      setLoading(true);
      const response = await createWebauthnCredentials(credentialsRequest, loginData.jwtToken);
      setLoading(false);

      if(!response){
        swal({
          title: t("Register.biometricError"),
          icon: "error",
          button: "Ok",
        }).then(() => {
          return;
        });
      }

      swal({
        title: t("Register.biometricSuccessfull"),
        icon: "success",
        button: "Ok",
      }).then(() => {
        return;
      });

      console.log(response);
    }catch(error){
      setLoading(false);
      console.log(error);
      // handleNextClick();
      return;
    }

  };

// Function to check WebAuthn and biometric support
/**
 * Checks if WebAuthn and biometric authentication are supported by the current browser.
 * This function verifies browser compatibility and platform authenticator availability
 * before attempting to use WebAuthn features. It provides graceful fallback for
 * unsupported environments.
 * 
 * @async
 * @returns {Promise<boolean|null>} True if supported, null if not supported
 */
const checkWebAuthnSupport = async () => {
  if (!window.PublicKeyCredential) {
    console.log("WebAuthn not supported");
    return null;
  }

  try {
    const isBiometricAvailable = await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
    if (!isBiometricAvailable) {
      console.log("WebAuthn biometric capacity not available");
      return null;
    }

    return true;

  } catch (error) {
    console.error("Error checking WebAuthn support:", error);
    return null;
  }
};

  /**
 * Compares two Uint8Array objects for equality.
 * This utility function is used to validate challenge responses in the WebAuthn
 * authentication process, ensuring the received challenge matches the expected value.
 * 
 * @param {Uint8Array} arr1 - First array to compare
 * @param {Uint8Array} arr2 - Second array to compare
 * @returns {boolean} True if arrays are equal, false otherwise
 */
  const isEqualUint8Arrays = (arr1, arr2) => {
    if (arr1.length !== arr2.length) {
        return false;
    }
    for (let i = 0; i < arr1.length; i++) {
        if (arr1[i] !== arr2[i]) {
            return false;
        }
    }
    return true;
  }

  /**
 * Converts a base64url-encoded string to a Uint8Array.
 * This utility function is used in WebAuthn operations to convert credential IDs
 * and other base64url-encoded data to the binary format required by the WebAuthn API.
 * 
 * @param {string} base64urlString - The base64url-encoded string to convert
 * @returns {Uint8Array} The decoded binary data as a Uint8Array
 */
  const base64urlToUint8Array = (base64urlString) => {
    const base64String = base64urlString.replace(/-/g, '+').replace(/_/g, '/');
    const rawData = atob(base64String);
    const buffer = new Uint8Array(rawData.length);
    for (let i = 0; i < rawData.length; ++i) {
      buffer[i] = rawData.charCodeAt(i);
    }
    return buffer;
  };

  /**
 * Converts an ArrayBuffer to a base64-encoded string.
 * This utility function is used in WebAuthn operations to convert binary data
 * (such as public keys and authenticator data) to base64 format for transmission
 * to the backend server.
 * 
 * @param {ArrayBuffer} arrayBuffer - The binary data to convert
 * @returns {string} The base64-encoded string representation
 */
  const arrayBufferToBase64Auth = (arrayBuffer) => {
    const binary = new Uint8Array(arrayBuffer);
    const binaryString = String.fromCharCode.apply(null, binary);
    return btoa(binaryString);
  }

  /**
 * Generates a cryptographically secure random challenge for WebAuthn operations.
 * This function creates random byte arrays used as challenges in the WebAuthn
 * authentication process to prevent replay attacks and ensure security.
 * 
 * @param {number} length - The length of the challenge in bytes
 * @returns {Uint8Array} A random challenge array
 */
  const generateRandomChallenge = (length) => {
    const array = new Uint8Array(length);
    window.crypto.getRandomValues(array);
    return array;
}

  const [userInfo, setUserInfo] = useState({
    username: "",
    password: "",
    token: "",
  });


  const [stepNumber, setStepNumber] = useState(0);
  const [inputText, setInputText] = useState("");
  const [inputType, setInputType] = useState("text");
  const [length, setLength] = useState(0);
  const [loading, setLoading] = useState(false);


  useEffect(() => {
    
    navBarEnabler();
    
    userNewDevice.totpEnabled = false;
    autocompleteUsers = false;
    userNewDevice.deviceConfirmation = "CONFIRMATION_PENDING";

    const loadInitialValues = async () => {
      /**visitor device Fingerprint identifier */
      await fetchUxLang();
      await deviceFingerPrint();
    };
    loadInitialValues();
    
  }, []);

  useEffect(() => {
    setInputText("");
    if(steps[stepNumber].key === "password") {
      setInputType("password")
    } else if(steps[stepNumber].key === "token") {
      setInputType("number")
      setLength(6)
    } else {
      setInputType("text")
    }
  }, [stepNumber]);

  const [usersAssignedToDevice, setUsersAssignedToDevice] = useState(
    {
    options: [{user: "Sin usuario", pwd: ""}],
    getOptionLabel: (option) => option.user,
    }
  );
  
  /**
 * Handles device fingerprinting and user recognition for returning users.
 * This function generates or retrieves device fingerprints and checks if the
 * current device has been used before. It enables automatic user recognition
 * and credential pre-filling for improved user experience.
 * 
 * @async
 * @returns {Promise<void>}
 */
  const deviceFingerPrint = async () =>{
    
    setLoading(true);
    if(props.location.state && props.location.state.autocompleteInfo){
      userNewDevice.deviceFingerprint = props.location.state.autocompleteInfo.deviceFingerprint;
      autocompleteUsers = props.location.state.autocompleteInfo.autocompleteUsers;
      usersAutocompleteArray = props.location.state.autocompleteInfo.usersAutocompleteArray;
      console.log(userNewDevice.deviceFingerprint); // DEBUG PRINTING
      setLoading(false);
      setUsersAssignedToDevice(
        {
          options: usersAutocompleteArray,
          getOptionLabel: (option) => option.user,
        }
      )
      
    }
    else{
      const fp = await fpPromise
      const result = await fp.get()

      // This is the visitor identifier:
      const visitorId = result.visitorId
      userNewDevice.deviceFingerprint = visitorId;
      console.log(userNewDevice.deviceFingerprint) // DEBUG PRINTING

      const FPVerification = {
        visitorsFingerprint: visitorId
      };
      const deviceUsers = await fetchDevicesUsers(FPVerification);
        
      if(deviceUsers !== "Not found"){
        autocompleteUsers = true;
        usersAutocompleteArray = deviceUsers;
        setLoading(false);
        setUsersAssignedToDevice(
          {
            options: deviceUsers,
            getOptionLabel: (option) => option.user,
          }
        )
        
        // console.log(usersAssignedToDevice);
      }
      else{
        setLoading(false);
      }

    }
  };

  /**
 * Disables the navigation bar during the authentication process.
 * This function ensures the navigation bar is hidden while users are logging in,
 * providing a clean authentication interface without navigation distractions.
 * 
 * @async
 * @returns {Promise<void>}
 */
  const navBarEnabler = async () => {
    await updateNavBarEnabled(false);
  };

  /**
 * Fetches and applies the user's preferred language setting.
 * This function retrieves the user's language preference from the backend and
 * updates the internationalization system accordingly. It ensures the interface
 * is displayed in the user's preferred language.
 * 
 * @async
 * @returns {Promise<void>}
 */
  const fetchUxLang = async() => {
    const langResponse = await getUxLanguage();

    if(!langResponse){
      return;
    }

    i18n.changeLanguage(langResponse.language);
  };

  /**
 * Handles input changes for the authentication form fields.
 * This function updates the component state and user information object as
 * the user types in the authentication fields. It also prepares WebAuthn
 * credential requests for the entered username.
 * 
 * @param {Event} e - The change event from the input field
 * @returns {void}
 */
  const onChange = (e) => {

    let input = e.target.value;

    if(steps[stepNumber].key === "username" && input){

      input = input.toLowerCase();

    }

    setInputText(input);
    setUserInfo({
      ...userInfo,
      [steps[stepNumber].key]: input,
    });

    getWebauthnCredentialsRequest.username = input;
    
  };

  /**
 * Handles autocomplete selection for recognized users on the current device.
 * This function processes user selection from the autocomplete dropdown and
 * automatically initiates the authentication process for recognized users.
 * It disables autocomplete after selection to ensure security.
 * 
 * @param {Event} event - The change event from the autocomplete component
 * @param {Object} value - The selected user object containing username and password
 * @returns {void}
 */
  const onChangeAutocomplete = (event, value) => {
    console.log(value);
    if(!value){
      return;
    }

    //turning off the autocomplete so that a password is requested to the user
    autocompleteUsers = false;

    setInputText(value.user);
    setUserInfo({
      ...userInfo,
      [steps[stepNumber].key]: value.user,
    });

    getWebauthnCredentialsRequest.username = value.user;
    userNewDevice.username = value.user;
    userNewDevice.password = value.password;

    getUserCredentials();
  };

  /**
 * Handles progression through the authentication steps.
 * This function manages the multi-step authentication process, including
 * validation, autocomplete handling, and final authentication submission.
 * It coordinates the flow between username entry, password entry, and login.
 * 
 * @returns {void}
 */
  const handleNextClick = () => {
    // console.log(inputText)
    if (!inputText) return;
    if (stepNumber < steps.length - 1) {
      /* Autocomplete checkpoint*/
      if(steps[stepNumber].key === "username" && autocompleteUsers === true){
        console.log("Autocomplete checkpoint");
        const autoUserFiltered = usersAutocompleteArray.find((autoUser) => autoUser.user === inputText);
        if(!autoUserFiltered){
          autocompleteUsers = false;
          setStepNumber(stepNumber + 1);
          return;
        }
        // console.log(autoUserFiltered); //LOANS DEBUG PRINTING
        userNewDevice.password = autoUserFiltered.password;
        // console.log(userNewDevice.password); //LOANS DEBUG PRINTING
        setLoading(true);
        login();
      } else{
          setStepNumber(stepNumber + 1);
          return;
      }

    } else {
        setLoading(true);
        login();
    }
  };

  /**
 * Performs the actual authentication request to the backend server.
 * This function sends the user's credentials to the authentication API and
 * handles the response appropriately. It manages successful authentication,
 * error handling, and post-authentication routing based on user status.
 * 
 * @async
 * @returns {Promise<void>}
 */
  const login = async () => {
   
    const user = {
      username: userInfo.username,
      password: userInfo.password,
      totpToken: userInfo.token.substring(0, length),
    };
    userNewDevice.username = user.username; 
    userNewDevice.totpToken = user.totpToken;

    if(autocompleteUsers === false){
      userNewDevice.password = user.password;
    }

    const response = await authLogin(userNewDevice);

    if(!response){
      setLoading(false);
      setStepNumber(0);
      setLength(0);
      swal({
        title: t("Login.incorrectCredentials"),
        icon: "error",
        button: "Ok",
      });
      return;
    }

    console.log(response.status);

    const data = await response.json();

    //Login successfull
    if (data.accessToken) {

      
    //Enabling the webauthn credentials and wait until finished due to an error or client close swal after success
    const usernameObject ={};
    usernameObject.user = data.username;
    await newWebAuthnCredentials(usernameObject);
      
      
    //Continue with the login

    loginData.accountId = data.username;
    loginData.ilpBearerToken = data.ilpBearerToken;
    loginData.totpToken = user.totpToken;
    loginData.jwtToken = data.accessToken;
    loginData.profileCompleted = data.profileCompleted;
    loginData.roles = data.roles;


    profileCompletedCondition = data.profileCompleted;
    
    userdata({
      accountId: data.username,
      ilpBearerToken: data.ilpBearerToken,
      totpToken: user.totpToken,
      jwtToken: data.accessToken,
      profileCompleted: data.profileCompleted,
      roles: data.roles,
      firstName: data.firstName,
    });

    // activate the webauthn after a successfull login

    const profileName = await determineProfile(data);
    /**If an specific action should be done depending on the profile, use profileName */
    
    // console.log(loadedInfo);
  
    if(data.profileCompleted){
      console.log(navBarEnabled);
      // console.log("if account")

      await updateNavBarEnabled(true);

      if(profileName === "ADMIN"){
        history.push("/admin/manage_users");
        return;
      }

      history.push("/projectadvisor/create_project");

      return;
    }

    else{
      console.log(usersAutocompleteArray);
      const autoUserFiltered = usersAutocompleteArray?.find((autoUser) => autoUser.user === inputText); 
      console.log(autoUserFiltered); 
      userNewDevice.password = autoUserFiltered?.password;
      userNewDevice.username = autoUserFiltered?.username;

      const loginParams ={
        username: userNewDevice.username,
        password: userNewDevice.password
      };

      history.push({
        pathname: "/onboarding/personalinformation",
        state: {
          loginParams: loginParams
        }
      });
    }      
      
    } 
    else if(data.status === 401){
      setLoading(false);
      swal({
        title: t("Login.incorrectCredentials"),
        // text: t("Login.incorrectCredentials"),
        icon: "error",
        button: "Ok",
      });
      setStepNumber(0);
      setLength(0);
      return;
    } 
    else if(data.status === 422){
      setLoading(false);
      swal({
        title: t("Login.incorrectCredentials"),
        icon: "error",
        button: "Ok",
      });
      setStepNumber(0);
      setLength(0);
      return;
    } 
    
    else if(data.status === 423){
      setLoading(false);
      swal({
        title: t("Login.accountBlocked"),
        text: t("Login.accountBlockedText"),
        icon: "error",
        button: "Ok",
      });
      setStepNumber(0);
      setLength(0);
      return;
    }
    else{
      setLoading(false);
      swal({
        title: t("Login.requestError"),
        icon: "error",
        button: "Ok",
      });
      setStepNumber(0);
      setLength(0);
      return
    }
  
  };
  
  const[profile, setProfile] = React.useState('');

  /**
 * Determines the user's profile type based on their authentication roles.
 * This function analyzes the user's role information to determine if they should
 * be treated as an administrator or regular user. It returns a promise that resolves
 * to the appropriate profile type for navigation and access control purposes.
 * 
 * @param {Object} loginUser - The authenticated user object containing role information
 * @returns {Promise<string>} Promise that resolves to "ADMIN" or "USER" profile type
 */
  const determineProfile = async (loginUser) =>{
    return (new Promise((resolve) => {
      if(loginUser.roles && !(Object.keys(loginUser.roles).length === 0 && loginUser.roles.constructor === Object)){
        
        if(loginUser.roles.some((rol) => rol.authority === "ADMIN")){
          setProfile("ADMIN");
          resolve("ADMIN");
          // history.push({pathname: "/account/handle_account"});
        }

        else{
          setProfile("USER");
          resolve("USER");
        }

      }
    }));
      
  };

  const [showPassword, setShowPassword] = useState(false);

  /**
 * Toggles the password visibility in the password input field.
 * This function controls whether the password is displayed as plain text or
 * hidden characters, providing users with the option to verify their input.
 * 
 * @returns {void}
 */
  const handlePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  /**
 * Navigates to the user registration page.
 * This function uses React Router to redirect users who don't have accounts
 * to the registration interface where they can create new accounts.
 * 
 * @returns {void}
 */
  const goToRegister = () => {
    history.push("/register");
  };

  /**
 * Navigates to the password recovery page.
 * This function uses React Router to redirect users who have forgotten their
 * passwords to the password recovery interface.
 * 
 * @returns {void}
 */
  const goToForfotPwd = () => {
    history.push("/forgot-password");
  };

  return (
    <Box sx={{display: "flex", justifyContent: "center", width: "100%", height: "100%"}}>
      <Box
          sx={{
              position: "relative",
              display: "flex",
              justifyContent: "center",
              alignItems: {xs: "start", sm: "start"},
              width: "100%",
              height: "100%",
              // textAlign: "center",
              // marginTop: {xs: "1.3rem", sm: "1rem"},
          }}
      >
        {loading ? <CustomLoader /> : (
          <Grid container sx={{ height: '100vh', gap: {xs: "2%", sm: "10%"} }}>
            <Grid item xs={0} sm={2} md={2} sx={{height: {xs:"80%", sm: "100%", md: "100%"}, backgroundColor: Colors.primary, display: {xs: "none", sm: "flex"}, flexDirection: "column", alignItems: "center", paddingTop: "2.5rem"}}>
              <Box component="img" sx={{width: "80%", height: "auto"}} alt="Logo" src="/images/logo-mypop-white.png" />
              <Typography variant="body2" sx={{color: "white", marginTop: "1rem", textAlign: "center"}}>
                AI Agent For Product Teams
              </Typography>
            </Grid>
            <Grid item xs={12} sm={8} md={8} sx={{display: "flex", justifyContent: "center"}}>
              <Grid container sx={{display: "flex", justifyContent: "start", textAlign: "left", height: {xs:"78%", sm: "80%", md: "70%"}, width: {xs: "90%", sm: "90%", md: "80%"}, marginTop: {xs: "3rem", sm: "2.5rem", md: "2.5rem"}, ml: {xs: "2%", sm: 0}}}>
                <Grid item xs={12} sm={0} md={0} sx={{display: {xs: "flex", sm: "none", md: "none"}, justifyContent: "start", alignItems: "center"}}>
                  <Grid container direction="column">  
                    <Grid item sx={{display: "flex", justifyContent: "start", alignItems: "center"}}>
                      <Box 
                        component="img"
                        sx={{
                          width: {xs:"80%", sm:"40%", md: "20%"},
                          height: {xs:"auto", sm:"auto", md: "auto"},
                        }}
                        alt="Logo"
                        src="/images/logo-mypop.png"
                      />
                    </Grid>
                    <Grid item sx={{display: "flex", justifyContent: "start", alignItems: "center", textAlign: "start"}}>
                      <Typography variant="body1" sx={{color: "black", marginTop: "0.4rem", fontWeight: "bold"}}>
                        AI Agent For Product Teams
                      </Typography>
                    </Grid>
                  </Grid> 
                </Grid>
                <Grid item xs={12} sx={{display: "flex", width: "100%"}}>
                  <Typography variant="h2" sx={{fontWeight: "bold", fontSize: {xs: "2.5rem", sm: "3.5rem"}}}>Login</Typography>
                </Grid>
                {steps[stepNumber].key === "username" && autocompleteUsers ? (
                  <Grid item xs={12} sm={12} md={12} sx={{display: "flex", justifyContent: "start", marginTop: "5rem", width: "100%"}}>
                    <Grid container direction="column" sx={{display: "flex", justifyContent: "center", alignItems: "start", textAlign: "left"}}>
                      <Grid item sx={{display: "flex", justifyContent: "start", alignItems: "center", textAlign: "left"}}>
                        <Typography variant="body1">Enter your email address to access your account</Typography>
                      </Grid>
                      <Grid item sx={{display: "flex", justifyContent: "start", alignItems: "cemter", textAlign: "left", width: "100%"}}>  
                        <Autocomplete sx={{width: {xs: "90%", sm: "90%", md: "40%"}}}
                          {...usersAssignedToDevice}
                          fullWidth
                          clearOnEscape
                          autoComplete = {true}
                          noOptionsText = {t("Login.userNotDevice")}
                          onChange={onChangeAutocomplete}
                          onInputChange={onChange}
                          renderInput={(params) => (
                            <TextField {...params} label={t("Login.email")} variant="standard" />
                          )}
                        />
                      </Grid>
                    </Grid>
                  </Grid>
                ) : steps[stepNumber].key === "password" ? (
                  <Grid item xs={12} sm={12} md={12} sx={{display: "flex", justifyContent: "start", marginTop: "5rem", width: "100%"}}>
                    <Grid container direction="column" sx={{display: "flex", justifyContent: "center", alignItems: "start", textAlign: "left"}}>
                      <Grid item sx={{display: "flex", justifyContent: "start", alignItems: "start", textAlign: "left"}}>
                        <Typography variant="body1">Enter your password</Typography>
                      </Grid>
                      <Grid item sx={{display: "flex", justifyContent: "start", alignItems: "start", textAlign: "left", width: "100%"}}> 
                        <TextField
                          type={showPassword ? 'text' : 'password'}
                          sx={{width: {xs: "90%", sm: "90%", md: "40%"}}}
                          fullWidth
                          label={<Typography variant="body1">{t("Register.password")}</Typography>}
                          variant="standard"
                          value={inputText}
                          onChange={onChange}
                          InputProps={{
                            endAdornment: (
                              <InputAdornment position="end">
                                <IconButton onClick={handlePasswordVisibility} edge="end">
                                  {showPassword ? <VisibilityIcon /> : <VisibilityOffIcon />}
                                </IconButton>
                              </InputAdornment>
                            ),
                          }}
                        />
                      </Grid>
                    </Grid>
                  </Grid>
                ) : (
                  <Grid item xs={12} sm={12} md={12} sx={{display: "flex", justifyContent: "start", marginTop: "5rem", width: "100%"}}>
                    <Grid container direction="column" sx={{display: "flex", justifyContent: "center", alignItems: "start", textAlign: "left"}}>
                      <Grid item sx={{display: "flex", justifyContent: "start", alignItems: "start", textAlign: "left"}}>
                        <Typography variant="body1">Enter your email address to access your account</Typography>
                      </Grid>
                      <Grid item sx={{display: "flex", justifyContent: "start", alignItems: "start", textAlign: "left", width: "100%"}}>     
                        <TextField
                          fullWidth
                          sx={{width: {xs: "90%", sm: "90%", md: "40%"}}}
                          label={<Typography variant="h6">{t("Register.email")}</Typography>}
                          variant="standard"
                          value={inputText}
                          onChange={onChange}
                        />
                      </Grid>
                    </Grid>
                  </Grid>
                )}
                {steps[stepNumber].key === "username" ? (
                  <Grid item xs={12} sm={12} md={12} sx={{display: "flex", justifyContent: {xs: "center", sm: "start"}}}>
                    <Button onClick={getUserCredentials} variant="contained" size="big" sx={{backgroundColor: Colors.primary, marginTop: "4rem", height: "3rem", width: {xs: "50%", sm: "30%", md: "26%"}, borderRadius: "100px 100px 100px 100px"}}>
                      {t("Login.okButton")}
                    </Button>
                  </Grid>
                ) : (
                  <Grid item xs={12} sm={12} md={12} sx={{display: "flex", justifyContent: "start"}}>
                    <Button onClick={handleNextClick} variant="contained" size="big" sx={{backgroundColor: Colors.primary, marginTop: "4rem", height: "3rem", width: {xs: "50%", sm: "30%", md: "26%"}, borderRadius: "100px 100px 100px 100px"}}>
                      {t("Login.okButton")}
                    </Button>
                  </Grid>
                )}
                <Grid item xs={12} sm={12} md={12} sx={{display: "flex", alignItems: "end", marginTop: "0.5rem", justifyContent: {xs: "center", sm: "start"}}}>
                  <Button onClick={goToForfotPwd} component="label" sx={{backgroundColor: "none", color: Colors.primary, fontSize: "0.8rem", textTransform: "none", fontWeight: "bold"}}>
                    {t("Login.passwordForgotten")}
                  </Button>
                </Grid>
                <Grid item xs={12} sm={12} md={12} sx={{display: "flex", alignItems: "end", marginTop: "0.5rem", justifyContent: {xs: "center", sm: "start"}}}>
                  <Button onClick={goToRegister} component="label" sx={{backgroundColor: "none", color: Colors.primary, fontSize: "0.8rem", fontWeight: "bold"}}>
                    {t("Login.notRegister")}
                  </Button>
                </Grid>
              </Grid>
            </Grid>
          </Grid>
        )}
      </Box>
    </Box>
  );
}