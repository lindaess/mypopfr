/**
 * ResetPassword component provides an interface for users to set new passwords
 * after receiving a password reset token. This component acts as a page component
 * that handles the password reset process through a multi-step form including
 * new password entry, confirmation, and strength validation.
 * 
 * The component integrates with the backend API to submit password reset requests
 * and includes comprehensive password strength validation. It provides real-time
 * feedback on password requirements and ensures password confirmation matches.
 * The component is part of the authentication system and serves as the final
 * step in the password recovery process.
 */
import React, { useState, useCallback, useEffect } from "react";
import { useHistory} from "react-router-dom";
import { PuffLoader } from "react-spinners";
import {Button} from "@mui/material";
import swal from "sweetalert";
import { css } from "@emotion/react";
import ContentForm from "../../layout/ContentForm"
import StepProgress from "../../components/ui/StepProgress";
import PageLabel from "../../components/ui/PageLabel";
import Colors from "../../components/ui/Colors";
import TextField from '@mui/material/TextField';
import { loaderAnimation } from "../../Api";
import { t } from "i18next";

const steps = [

  {
    key: "password",
    name: t("ResetPassword.newPwd"),
    value: "",
  },
  {
    key: "confirmPassword",
    name: t("ResetPassword.confirmPwd"),
    value: "",
  },
];

const cssLoader = css`
  display: block;
  margin-left: auto;
  margin-right: auto;
`;

const PASSWORDMESSAGE = t("ResetPassword.pwdHelper");

export default function ResetPassword(props) {
  const { wupoServerUri } = props;
  const query = new URLSearchParams(props.location.search);
  const token = query.get('token');
  const history = useHistory();
  const [userInfo, setUserInfo] = useState({
    resetToken: token,
    password: "",
    confirmPassword: "",
  });
  const [stepNumber, setStepNumber] = useState(0);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  const [color, setColor] = useState("");
  const [strengthMessage, setStrengthMessage] = useState("")
  const [strengthLevel, setStrengthLevel] = useState(0);

  useEffect(() => {
    setInputText("");
  }, [stepNumber]);

  /**
   * Handles input changes for the password reset form fields.
   * This function updates the component state and user information object as
   * the user types in the password fields. It also triggers password strength
   * validation to provide real-time feedback on password requirements.
   * 
   * @param {Event} e - The change event from the input field
   * @returns {void}
   */
  const onChange = useCallback((e) => {
    setInputText(e.target.value);
    checkPassword(e.target.value);
    setUserInfo({
        ...userInfo,
        [steps[stepNumber].key]: e.target.value,
    });
  }, [userInfo, stepNumber]);

  /**
   * Submits the password reset request to the backend server.
   * This function sends the new password, confirmation, and reset token to the
   * password reset API and handles the response appropriately. It manages loading
   * states and provides user feedback through success and error messages.
   * 
   * @returns {void}
   */
  const resetPassword = () => {
    const resetPasswordData = {
        password: userInfo.password,
        confirmPassword: userInfo.confirmPassword,
        resetToken: userInfo.resetToken
    };
    
    fetch(`${wupoServerUri.devnet}/api/auth/reset`, {
        method: "POST",
        body: JSON.stringify(resetPasswordData),
        headers: {
          "Content-Type": "application/json",
        },
      })
      .then((response) => {
          if(!response.ok) return Promise.reject(response);
          return response.json();
      })
      // catch error response and extract the error message
      .catch(async response => {
          const error = await response.json().then(json => json)
          console.log(error);
          return Promise.reject(error)
      })
      .then(data => {
          setLoading(false);
          setStepNumber(0);
          setInputText("");
          
          swal({
              title: t("ResetPassword.resetPwdSuccess"),
              // text: `\n ${data.message}`,
              icon: "success",
              button: "ok",
          }).then(() =>{
            history.push("/");
          });
      })
      .catch(error => {
          setLoading(false);
          setStepNumber(0);
          setInputText("");
          swal({
              title: t("ResetPassword.resetPwdError"),
              // text: `\n ${error?.subErrors ? error.subErrors[0].message : error.message}`,
              icon: "error",
              button: "ok",
          });
      });
  };

  /**
   * Handles progression through the password reset steps.
   * This function manages the multi-step password reset process, including
   * validation, password strength checking, and final submission. It coordinates
   * the flow between password entry, confirmation, and reset submission.
   * 
   * @returns {void}
   */
  const handleNextClick = () => {
    if (!inputText) return;
    if(steps[stepNumber].key === 'password'){
      if(strengthLevel < 4){
        setColor("red");
        setStrengthMessage(PASSWORDMESSAGE);
        return;
      }
    }
    

    if (stepNumber < steps.length - 1) {
      setStepNumber(stepNumber + 1);
    } else {
      if(userInfo.password !== userInfo.confirmPassword){
        setStrengthMessage(t("ResetPassword.passwordsDontMatch"));
        setColor("red");
        return;
      }else {
        setStrengthMessage("");
      }
      setLoading(true);
      resetPassword();
    }
  };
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

    if (password.length > 10) {
      level++;
    }
    
    switch (level) {
        
        case 1:
          setStrengthMessage(PASSWORDMESSAGE);
          setColor("red");
        break;
        case 2:
          setStrengthMessage(PASSWORDMESSAGE);
          setColor("darkgrey");
        break;
        case 3:
        case 4:
          setStrengthMessage(PASSWORDMESSAGE);
          setColor("darkorange");
        break;
        case 5:
          setStrengthMessage("ok");
          setColor("green");
        break;
        case 6:
          setStrengthMessage("ok");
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
  return (
    <div
      style={{
        display: "flex",
        flexGrow: "1",
        justifyContent: "center",
      }}
    >
      <ContentForm>
        {loading ? (
          loaderAnimation
        ) : (
          <>
            <StepProgress stepNumber={stepNumber} steps={steps} />
            <PageLabel>{steps[stepNumber].name}</PageLabel>
            {/* <Input value={inputText} type={"password"} onChangeInfo={onChange} /> */}
            <div style={{maxWidth: "250px", width: "100%"}}>
                <TextField
                  required
                  variant="standard"
                  id="password"
                  type="text"
                  name="password"
                  label={t("ResetPassword.password")}
                  fullWidth
                  value={inputText}
                  onChange={onChange}
                />
              
              { color && strengthMessage ?
                <em style={{color: color, fontSize: "0.8rem"}}>{strengthMessage}</em>
                :
                <></>
                }
            </div>
            <Button 
                variant="contained"
                fullWidth
                onClick={handleNextClick}
                size="big" 
                sx={{backgroundColor: Colors.secondary, marginTop: "2rem", height: "3rem", width: {xs: "50%", sm: "30%", md: "26%"}, borderRadius: "100px 100px 100px 100px"}}
            >
                {stepNumber === steps.length - 1 ? "Ok" : "Ok"}
            </Button>
          </>
        )}
      </ContentForm>
    </div>
  );
}
