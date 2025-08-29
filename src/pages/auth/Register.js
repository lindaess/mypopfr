/**
 * Register component provides a comprehensive user registration interface with
 * support for modern WebAuthn biometric authentication setup. This component acts
 * as a page component that handles the complete user registration process,
 * including account creation, biometric credential registration, and initial
 * profile setup.
 * 
 * The component integrates with the backend API for user registration and supports
 * multiple authentication methods including traditional passwords and biometric
 * authentication through WebAuthn. It includes device fingerprinting, privacy
 * consent management, and intelligent routing to the onboarding process after
 * successful registration. The component is part of the authentication system
 * and serves as the entry point for new users to create accounts.
 */
import React, { useState, useEffect } from "react"
import { useHistory } from "react-router-dom"
import { css } from "@emotion/react"
import swal from "sweetalert"
import Colors from "../../components/ui/Colors"
import { webauthnPKRpId } from "../../Api";
import {Checkbox, Box, Grid, Button, TextField, Typography, Dialog, DialogActions, DialogContent, 
  DialogContentText, DialogTitle, Link, IconButton, InputAdornment} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import makeStyles from '@mui/styles/makeStyles';
import {authRegister, getUxLanguage, createWebauthnCredentials} from "../../utilityFunctions/AuthUtil";
import FingerprintJS from '@fingerprintjs/fingerprintjs';
// import FingerprintJS from '@fingerprintjs/fingerprintjs-pro';
import privacyConsent from '../../Texts/PrivacyConsent';
import FormControlLabel from '@mui/material/FormControlLabel';
import { useTranslation } from 'react-i18next';
import CustomLoader from "../../components/CustomLoader";

const fpPromise = FingerprintJS.load();
// const fpPromise = FingerprintJS.load({token: 'nDQ31LvAqr3zFsWM8omJ'});

const useStyles = makeStyles((theme) => ({
  
  dialogStyle:{
    whiteSpace: "pre-line"
  },
  
  linkStyle:{
    cursor: "pointer",
    textAlign: "center",
    color: "blue"
  },
}));

let secondFactor;

const restictedDomains = /romebook|pk2s|ponotaxi|pibwifi/i;
const restrictedCharacters = /[*ñ´|\":<>[\]{}`\\()';@& $áéíóúàèìòù]/;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const restrictedPhoneCharacters = /[ \-+()a-zA-Z]/;

let deviceFingerprint;

let privacyConsentChecked = false;

const userParams ={
  username: "",
  email: "",
  password: "",
  account: "",
  totpEnabled: "",
  deviceFingerprint: "",
  privacyConsentChecked: false
}

export default function Register(props) {
  const { updateRegisterUser, updateNavBarEnabled, userdata } = props
  
  let history = useHistory()

  const { t, i18n } = useTranslation();

  const classes = useStyles();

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

  const PASSWORDMESSAGE = t("Register.pwdHelper");

  const [userInfo, setUserInfo] = useState({
    username: "", email: "", password: ""
  })
  const [stepNumber, setStepNumber] = useState(0) 
  const [inputText, setInputText] = useState("")
  const [color, setColor] = useState("")
  const [strengthMessage, setStrengthMessage] = useState("")
  const [strengthLevel, setStrengthLevel] = useState(0);
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchUxLang();
    
    updateNavBarEnabled(false);
    
    privacyConsentChecked = false;
    deviceFingerPrint(); 
  }, []);

  /**
   * Handles device fingerprinting for security and user recognition.
   * This function generates a unique device identifier that helps with
   * security monitoring and provides a foundation for device-based
   * authentication features.
   * 
   * @async
   * @returns {Promise<void>}
   */
  const deviceFingerPrint = async () =>{
    const fp = await fpPromise
    const result = await fp.get()

    // This is the visitor identifier:
    deviceFingerprint = result.visitorId
    console.log(deviceFingerprint) //DEBUG PRINTING

  }

  useEffect(() => {
    setInputText("");
  }, [stepNumber])

  /**
   * Fetches and applies the user's preferred language setting.
   * This function retrieves the user's language preference from the backend and
   * updates the internationalization system accordingly. It ensures the interface
   * is displayed in the user's preferred language during registration.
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
   * Handles text input changes for the registration form fields.
   * This function updates the component state and user information object as
   * the user types in the registration fields. It also triggers password
   * strength validation when the password field is being edited.
   * 
   * @param {Event} e - The change event from the input field
   * @returns {void}
   */
  const textChange = (e) => {
    
    setInputText(e.target.value)
    if(steps[stepNumber].key === 'password'){
      checkPassword(e.target.value);
    }
   
    setUserInfo({
      ...userInfo,
      [steps[stepNumber].key]: e.target.value
    })
  }

  /**
   * Validates password strength based on multiple criteria.
   * This function analyzes the password against various security requirements
   * including character types, length, and complexity. It provides real-time
   * feedback on password strength and updates the UI accordingly.
   * 
   * @param {string} password - The password string to validate
   * @returns {void}
   */
  const checkPassword = (password) => {
    //Regular Expressions.
    const regex = new Array();
    regex.push("[A-Z]"); //Uppercase Alphabet.
    regex.push("[a-z]"); //Lowercase Alphabet.
    regex.push("[0-9]"); //Digit.
    regex.push("[$@$!%*#?&]"); //Special Character.

    let level = 0;

    //Validate for each Regular Expression.
    for (let i = 0; i < regex.length; i++) {
        if (new RegExp(regex[i]).test(password)) {
          level++;
        }
    }

    //Validate for length of Password.
    if (level > 2 && password.length > 8) {
      level++;
    }

    if (password.length > 15) {
      level++;
    }
    
    switch (level) {
        
        case 1:
          setStrengthMessage(`${PASSWORDMESSAGE}`);
          setColor("red");
        break;
        case 2:
          setStrengthMessage(`${PASSWORDMESSAGE}`);
          setColor("darkgrey");
        break;
        case 3:
        case 4:
          setStrengthMessage(`${PASSWORDMESSAGE}`);
          setColor("darkorange");
        break;
        case 5:
          setStrengthMessage("Good");
          setColor("green");
        break;
        case 6:
          setStrengthMessage("Strong");
          setColor("darkgreen");
        break;
        case 0:
        default:
          setStrengthMessage("");
          setColor("");
          setStrengthLevel(0);
        
    }
    setStrengthLevel(level);
  };

  /**
   * Handles progression through the registration steps.
   * This function manages the multi-step registration process, including
   * validation, privacy consent checking, and final registration submission.
   * It coordinates the flow between email entry, password entry, and account creation.
   * 
   * @returns {void}
   */
  const handleNextClick = () => {
    
    if (!inputText) return

    if(steps[stepNumber].key === 'username'){
      if(!privacyConsentChecked){
        swal({
          title: t("Register.requiredInfo"),
          text: t("Register.missingPrivacyConsent"),
          icon: "info",
          button: "Ok",
        });
        return;
      };
    }
    if(steps[stepNumber].key === 'password'){
      if(strengthLevel < 5){
        setColor("red");
        setStrengthMessage(t("Register.pwdHelper"));
        return;
      }
    }
    if(steps[stepNumber].key === 'username' && restictedDomains.test(inputText)){
      swal({
        title: t("Register.restrictedEmailTitle"),
        text: t("Register.restrictedEmail"),
        icon: "error",
        buttons: "OK"
      }).then(()=>{
        setInputText("");
      });
      return;
    }

    if(steps[stepNumber].key === 'username' && !emailRegex.test(inputText)){
      swal({
        title: t("Register.invalidEmailTitle"),
        text: t("Register.invalidEmail"),
        icon: "error",
        buttons: "OK"
      }).then(()=>{
        setInputText("");
      });
      return;
    }

    if (stepNumber < steps.length - 1) {
      setStepNumber(stepNumber + 1);
    }
    else{
      submit();
    }
  }
  
  /**
   * Submits the user registration request to the backend server.
   * This function sends the user's registration data to the registration API
   * and handles various response scenarios including success, confirmation
   * requirements, and error conditions. It manages the complete registration workflow.
   * 
   * @async
   * @returns {Promise<void>}
   */
  const submit = async () => {
    
    updateRegisterUser(userInfo);
    
    userParams.username = userInfo.username;
    userParams.email = userInfo.username;
    userParams.password = userInfo.password;
    userParams.totpEnabled = secondFactor;
    userParams.deviceFingerprint = deviceFingerprint;
    userParams.privacyConsentChecked= privacyConsentChecked;

    //Disable the navbar to hide it while the personal information is completed
    updateNavBarEnabled(false);

    setLoading(true);
    const response = await authRegister(userParams);
    setLoading(false);
    console.log(response);
    
    if(response.status === 200){

      swal({
        title: t("Register.newUserTitle"),
        icon: "success",
        button: "OK"
      })

      // secondFactorRegister(response.response);
    }

    else if(response.status === 201){

      newWebAuthnCredentials(response.response);

      // succesfullRegister(response.response);
      
    }
    
    else if(response.status === 428){
      swal({
        title: t("Register.confirmationRequired"),
        text: t("Register.authConditionEmail"),
        icon: "success",
        button: t("Register.emailConfirm")
      })
      .then(()=>{
        submit(); 
      });
    }
     
    else if(response.status === 409){
      swal({
        title: t("Register.duplicatedUsername"),
        // text: duplicatedUsername,
        icon: "error",
        button: "Ok"
      }).then(()=>{
        history.push({
          pathname: "/"
        });  
      }); 
    }

    else if(response.status === 417){
      swal({
        title: t("Register.duplicatedEmail"),
        // text: duplicatedEmail,
        icon: "error",
        button: "Ok"
      }).then(()=>{
        history.push({
          pathname: "/"
        });  
      }); 
    }

    else {
      swal({
        title: t("Register.registerError"),
        // text: errTransaction,
        icon: "error",
        button: "Entiendo"
      }).then(()=>{
        history.push({
          pathname: "/"
        });  
      }); 
    }
  };

  /**
   * Creates new WebAuthn credentials for biometric authentication.
   * This function handles the registration of new biometric credentials during
   * the user registration process. It includes challenge generation, credential
   * creation, and backend registration of the new credentials.
   * 
   * @async
   * @param {Object} userCredentials - Object containing user information for credential creation
   * @returns {Promise<void>}
   */
  const newWebAuthnCredentials = async (userCredentials) => {

    console.log(userCredentials);

    const isBiometricAvailable = await checkWebAuthnSupport();

    if(!isBiometricAvailable){
      console.log("Biometric not available");
      succesfullRegister(userCredentials);
      return;
    };

    const hashedUsername = await sha256(userCredentials.username);

    const createWebAuthnOptions = {
      publicKey:{
        rp:{id: webauthnPKRpId , name: "Wupo"},
        user:{
          id: hashedUsername,
          name: userCredentials.username,
          displayName: userCredentials.username,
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
        
        succesfullRegister(userCredentials);
        return;
      };

      console.log(webAuthnResponse);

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
        succesfullRegister(userCredentials);
        return;
      }

      const credentialsRequest = {};
      credentialsRequest.username = userCredentials.username;
      credentialsRequest.credentialId = webAuthnResponse.id;
      credentialsRequest.publicKey = publicKeyBase64;
      credentialsRequest.authenticatorData = authenticatorDataBase64;

      setLoading(true);
      const response = await createWebauthnCredentials(credentialsRequest, userCredentials.accessToken);
      

      if(!response){
        swal({
          title: t("Register.biometricError"),
          icon: "error",
          button: "Ok",
        }).then(() => {
          succesfullRegister(userCredentials);
          return;
        });
      }

      swal({
        title: t("Register.biometricSuccessfull"),
        icon: "success",
        button: "Ok",
      }).then(() => {
        succesfullRegister(userCredentials);
        return;
      });

      console.log(response);
    }catch(error){
      setLoading(false);
      succesfullRegister(userCredentials);
      console.log(error);
      // handleNextClick();
    }

  };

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
  
      // Continue with WebAuthn biometric registration or login
    } catch (error) {
      console.error("Error checking WebAuthn support:", error);
      return null;
    }
  };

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
   * Compares two Uint8Array objects for equality.
   * This utility function is used to validate challenge responses in the WebAuthn
   * credential creation process, ensuring the received challenge matches the expected value.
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
   * credential creation process to prevent replay attacks and ensure security.
   * 
   * @param {number} length - The length of the challenge in bytes
   * @returns {Uint8Array} A random challenge array
   */
  const generateRandomChallenge = (length) => {
    const array = new Uint8Array(length);
    window.crypto.getRandomValues(array);
    return array;
}

  /**
   * Handles successful user registration and redirects to onboarding.
   * This function processes the successful registration response and prepares
   * the user for the next step in the onboarding process. It updates the
   * application state and navigates to the personal information collection interface.
   * 
   * @param {Object} body - The successful registration response data
   * @returns {void}
   */
  const succesfullRegister = (body) => {

      const loginInfo = {
        accountId: body.username,
        ilpBearerToken: body.ilpBearerToken,
        totpToken: body.totpToken,
        jwtToken: body.accessToken,
        profileCompleted: body.profileCompleted,
        roles: body.roles  
      }

      // console.log(loginInfo);
      userdata(loginInfo);

      updateNavBarEnabled(false); //Disable NavBar

      console.log(userParams)
      history.push({pathname: "/onboarding/personalinformation",
                  state:{
                    loginInfo: loginInfo,
                    loginParams: userParams,
                  }
      });
      return;  
      
  };


  //Disclaimer and privacy consent handling
  const [disclaimer, setDisclaimer] = React.useState(false);
  /**
   * Opens the privacy consent and disclaimer dialog.
   * This function controls the visibility of the modal dialog that displays
   * important privacy information and terms that users must review before
   * completing registration.
   * 
   * @returns {void}
   */
  function handleDisclaimer(){
      setDisclaimer(true);
  }

  /**
   * Closes the privacy consent and disclaimer dialog.
   * This function hides the modal dialog and prevents user interaction with
   * the privacy consent content.
   * 
   * @returns {void}
   */
  const handleClose = () => {
      setDisclaimer(false);
  };

  /**
   * Handles changes to the privacy consent checkbox.
   * This function updates the privacy consent state when the user checks
   * or unchecks the consent checkbox. It maintains the consent status
   * for validation and submission purposes.
   * 
   * @param {Event} e - The change event from the privacy consent checkbox
   * @returns {void}
   */
  const handleChange = (e) => {
    privacyConsentChecked = e.target.checked;
  };

  /**
   * Navigates to the login page.
   * This function uses React Router to redirect users who already have
   * accounts to the login interface where they can authenticate with
   * existing credentials.
   * 
   * @returns {void}
   */
  const goToLogin = () => {
    history.push("/login");
  };

  const [showPassword, setShowPassword] = useState(false);

  /**
   * Toggles the password visibility in the password input field.
   * This function controls whether the password is displayed as plain text or
   * hidden characters, providing users with the option to verify their input
   * during the registration process.
   * 
   * @returns {void}
   */
  const handlePasswordVisibility = () => {
    setShowPassword(!showPassword);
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
        {/* {loading ? <PuffLoader size={200} color={Colors.secondary} css={cssLoader}/>: */}
        {loading ? <CustomLoader /> :
        <>
        {/* <Grid container sx={{position: "absolute", bottom: 30}}>
          <Grid item xs={12} sm={12} md={12} sx={{display: "flex", justifyContent: "center", alignItems: "center"}}>
            <Typography variant="body2" sx={{color: Colors.primary, fontWeight: "bold"}}>{t("Register.footerText")}</Typography>
          </Grid>
        </Grid> */}
        <Grid container sx={{ height: '100vh', gap: {xs: "2%", sm: "10%"} }}>
          <Grid item xs={0} sm={2} md={2} sx={{height: {xs:"80%", sm: "100%", md: "100%"}, backgroundColor: Colors.primary, display: {xs: "none", sm: "flex"}, flexDirection: "column", alignItems: "center", paddingTop: "2.5rem"}}>
            <Box 
              component="img"
              sx={{width: "80%", height: "auto"}}
              alt="Logo"
              src="/images/logo-mypop-white.png"
            />
            <Typography variant="body2" sx={{color: "white", marginTop: "1rem", textAlign: "center"}}>
              AI Agent For Product Teams
            </Typography>
          </Grid>
          <Grid item xs={12} sm={8} md={8} sx={{display: "flex", justifyContent: "center"}}>
            <Grid container sx={{display: "flex", justifyContent: "start", textAlign: "left", height: {xs:"78%", sm: "80%", md: "80%"}, width: {xs: "90%", sm: "90%", md: "80%"}, marginTop: {xs: "3rem", sm: "2.5rem", md: "2.5rem"}, ml: {xs: "2%", sm: 0}}}>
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
                <Grid container direction="column" sx={{display: "flex", justifyContent: "center", alignItems: "start", textAlign: "left"}}>
                    <Grid item sx={{display: "flex", justifyContent: "end", alignItems: "start", textAlign: "left"}}>
                      <Typography variant="h2" sx={{fontWeight: "bold", fontSize: {xs: "2.5rem", sm: "3.5rem"}}}>Welcome</Typography>
                    </Grid>
                    {stepNumber === 0 &&
                      <>
                        <Grid item sx={{display: "flex", justifyContent: "center", alignItems: "start", textAlign: "left"}}>
                          <Typography variant="h6" sx={{fontWeight: "bold"}}>Start Your AI Project Copilot</Typography>
                        </Grid>
                        <Grid item sx={{display: "flex", justifyContent: "center", alignItems: "start", textAlign: "left"}}>
                          <Typography variant="body1" sx={{}}>{t("Register.emailExplanation")}</Typography>
                        </Grid>
                      </>
                    }
                    {stepNumber === 1 &&
                      <Grid item sx={{display: "flex", marginTop: stepNumber === 0 ? "0rem" : "1.5rem"}}>
                        <Typography variant="h6">Enter your password</Typography>
                      </Grid>
                    }
                </Grid>
              </Grid>              
              {stepNumber === 0 ?
              <Grid item xs={12} sm={12} md={12} sx={{display: "flex", marginTop: "1.5rem"}}>
                <TextField
                  sx={{width: {xs: "90%", sm: "90%", md: "70%"}}}
                  variant="standard"
                  type="email"
                  label={<Typography variant="h6">{t("Register.email")}</Typography>}
                  fullWidth
                  value={inputText}
                  autoComplete="given-email"
                  onChange={textChange}
                  // inputProps={{ maxLength: 10, minLength: 10}}
                />
              </Grid>
              :
              <Grid item xs={12} sm={12} md={12} sx={{display: "flex", marginTop: "2.5rem"}}>
                <TextField
                  sx={{width: {xs: "90%", sm: "90%", md: "70%"}}}
                  variant="standard"
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  label={<Typography variant="h6">{t("Register.password")}</Typography>}
                  fullWidth
                  value={inputText}
                  onChange={textChange}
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
              }
              { color && strengthMessage &&
                <Grid item xs={12} sm={12} md={12} sx={{display: "flex", marginTop: "1rem"}}>
                  <em style={{color: color, whiteSpace: "pre-line", fontSize:"0.8rem", maxWidth: "300px"}}>{strengthMessage}</em>
                </Grid>
              }
              {stepNumber === 0 &&
                <>
                <Grid item xs={12} sm={12} md={12} sx={{display: "flex", alignItems: "end", justifyContent: {xs: "center", sm: "start"}}}>
                  <FormControlLabel
                      required
                      control={<Checkbox color="secondary" name="privacyConsent" value="yes" />}
                      label={t("Register.acceptPrivaceConsent")}
                      onChange={handleChange}
                  />
                </Grid>
                <Grid item xs={12} sm={12} md={12} sx={{display: "flex", alignItems: "start", justifyContent: {xs: "center", sm: "start"}}}>
                  <Link onClick={handleDisclaimer} sx={{cursor: "pointer", textAlign: "center", color: "blue"}}>
                    {t("Register.privacyConsent")}
                  </Link>
                </Grid>
                </>
              }
              <Grid item xs={12} sm={12} md={12} sx={{display: "flex", justifyContent: {xs: "center", sm: "start"}}}>
                  <Button onClick={handleNextClick} variant="contained" size="big" sx={{backgroundColor: Colors.primary, marginTop: "1.1rem", height: "3rem", width: {xs: "60%", sm: "40%", md: "30%"}, borderRadius: "100px 100px 100px 100px", fontWeight: "bold"}}>
                    {t("Register.continueButton")}
                  </Button>
              </Grid>
              <Grid item xs={12} sm={12} md={12} sx={{display: "flex", alignItems: "end", marginTop: "0.5rem", justifyContent: {xs: "center", sm: "start"}}}>
                <Button onClick={goToLogin} component="label" sx={{backgroundColor: "none", color: Colors.primary, fontSize: "1rem", fontWeight: "bold"}}>
                  {t("Register.alreadyRegistered")}
                </Button>
              </Grid>
            </Grid>
          </Grid>
        </Grid>
        <Dialog open={disclaimer} onClose={handleDisclaimer}>
          <DialogTitle>{t("Register.privacyConsent")}</DialogTitle>
          <DialogContent>
            <DialogContentText className={classes.dialogStyle}>
          
            {privacyConsent}

            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleClose} sx={{backgroundColor: Colors.primary, color: "white"}}>
                Ok
            </Button>
          </DialogActions>
        </Dialog>
        </>
        }
      </Box>
    </Box>
  )
}