/**
 * PasswordRecovery component provides an interface for users to request password
 * recovery when they have forgotten their login credentials. This component acts
 * as a page component that handles the password recovery process through email
 * verification and reset procedures.
 * 
 * The component integrates with the backend API to send password recovery emails
 * and provides user feedback throughout the process. It includes form validation,
 * loading states, and appropriate error handling. The component is part of the
 * authentication system and serves as a recovery mechanism for users who cannot
 * access their accounts through normal login procedures.
 */
import React, { useState, useEffect } from "react";
import { PuffLoader } from "react-spinners";
import swal from "sweetalert";
import { css } from "@emotion/react";
import {Button} from "@mui/material";
// import Content from "../../layout/Content";
import ContentForm from "../../layout/ContentForm"

import PageLabel from "../../components/ui/PageLabel";  

import Colors from "../../components/ui/Colors";
import TextField from '@mui/material/TextField';
import { loaderAnimation } from "../../Api";
import { useTranslation } from 'react-i18next';

const cssLoader = css`
  display: block;
  margin-left: auto;
  margin-right: auto;
`;

export default function PasswordRecovery(props) {
  const { wupoServerUri } = props;

  const { t } = useTranslation();

  const [userInfo, setUserInfo] = useState({
    email: ""
  });
  
  const [inputText, setInputText] = useState("");
  const [inputType, setInputType] = useState("email");
  const [length, setLength] = useState(100);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setInputText("");
    setInputType("email");
    setLength(100);
  }, []);

  useEffect(() => {
    swal({
      title: t("PasswordRecovery.recoverPwd"),
      text: t("PasswordRecovery.recoveryPwdSteps"),
      icon: "success",
      button: "Ok",
    });
  }, []);

  /**
   * Handles changes to the email input field.
   * This function updates the component state and user information object as
   * the user types in the email field. It maintains synchronization between
   * the displayed input value and the data that will be submitted.
   * 
   * @param {Event} e - The change event from the email input field
   * @returns {void}
   */
  const onChange = (e) => {
    setInputText(e.target.value);
    setUserInfo({
      ...userInfo,
      email: e.target.value,
    });
  };

  /**
   * Sends the password recovery request to the backend server.
   * This function submits the user's email address to the password recovery API
   * and handles the response appropriately. It manages loading states and
   * provides user feedback through success and error messages.
   * 
   * @returns {void}
   */
  const requestPasswordRecovery = () => {
    const user = {
      email: userInfo.email
    };

    fetch(`${wupoServerUri.devnet}/api/auth/recover-password`, {
      method: "POST",
      body: JSON.stringify(user),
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
        setInputText("");
        
        swal({
            title: t("PasswordRecovery.emailSent"),
            // text: `Te acabamos de enviar un correo para que cambies tu contraseña.
            // Recuerda revisar tus correos no deseados `,
            icon: "success",
            button: "Ok",
        });
    })
    .catch(error => {
        setLoading(false);
        setInputText("");
        swal({
            title: "ERROR",
            text: t("PasswordRecovery.invalidEmail"),
            icon: "error",
            button: "Ok",
        });
    });
  };

  /**
   * Handles the form submission for password recovery.
   * This function validates that the email field is not empty and then
   * initiates the password recovery process. It manages loading states
   * and coordinates the recovery workflow.
   * 
   * @returns {void}
   */
  const handleSubmitClick = () => {
    if (!inputText) return;
    setLoading(true);
    requestPasswordRecovery();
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
            <PageLabel>{t("PasswordRecovery.email")}</PageLabel>
            {/* <Input value={inputText} type={inputType} length={length} onChangeInfo={onChange} required /> */}
            <div style={{maxWidth: "300px", width: "100%"}}>
                <TextField
                  variant="standard"
                  required
                  id="email"
                  type="email"
                  name="email"
                  label={t("PasswordRecovery.email")}
                  autoComplete="given-email"
                  fullWidth
                  value={inputText}
                  onChange={onChange}
                />
            </div>
            <Button 
                variant="contained"
                fullWidth
                onClick={handleSubmitClick}
                size="big" 
                sx={{backgroundColor: Colors.secondary, marginTop: "2rem", height: "3rem", width: {xs: "50%", sm: "30%", md: "26%"}, borderRadius: "100px 100px 100px 100px"}}
            >
                Ok
            </Button>
          </>
        )}
      </ContentForm>
    </div>
  );
}
