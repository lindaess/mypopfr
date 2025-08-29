/**
 * Home component serves as the application's entry point and intelligent routing hub.
 * This component acts as a page component that automatically determines whether users
 * should be directed to the login or registration interface based on device recognition.
 * It performs device fingerprinting to identify returning users and provides seamless
 * navigation to the appropriate authentication interface.
 * 
 * The component integrates with the device fingerprinting system to recognize previously
 * used devices and automatically routes users to the login interface with pre-filled
 * user information. For new devices, it directs users to the registration interface.
 * The component is part of the application's intelligent routing system and provides
 * a smooth user experience by eliminating the need for users to manually choose
 * between login and registration.
 */
// import React, {useEffect} from "react";
import React, { useEffect } from "react";
import { useHistory } from "react-router-dom";
import Colors from "../components/ui/Colors";

import FingerprintJS from '@fingerprintjs/fingerprintjs';
// import FingerprintJS from '@fingerprintjs/fingerprintjs-pro';
import{fetchDevicesUsers} from "./../utilityFunctions/FetchUtil";
import { PuffLoader } from "react-spinners";
import { css } from "@emotion/react";
import CustomLoader from "../components/CustomLoader";


const cssLoader = css`
  display: block;
  margin-left: auto;
  margin-right: auto;
`;

const autocompleteInfo = {
  deviceFingerprint: "",
  autocompleteUsers: false,
  usersAutocompleteArray: "",
};

const fpPromise = FingerprintJS.load();
// const fpPromise = FingerprintJS.load({token: 'nDQ31LvAqr3zFsWM8omJ'});

export default function Home(props) {
  const{updateDisplayExplanations} = props

  let history = useHistory();

  const[loading, setLoading] = React.useState(false);

  useEffect(() => {
    deviceFingerPrint();
  },[])

  /**
   * Performs device fingerprinting and intelligent routing based on device recognition.
   * This function generates a unique device identifier and checks if the current device
   * has been used before by querying the backend system. Based on the result, it
   * automatically routes users to either the login interface (with device recognition)
   * or the registration interface (for new devices).
   * 
   * The function manages loading states during the device verification process and
   * provides seamless navigation to the appropriate authentication interface. It
   * passes device fingerprinting information to the login component to enable
   * automatic user recognition and credential pre-filling.
   * 
   * @async
   * @returns {Promise<void>}
   */
  const deviceFingerPrint = async () =>{
    const fp = await fpPromise
    const result = await fp.get()

    // This is the visitor identifier:
    autocompleteInfo.deviceFingerprint = result.visitorId;
    console.log(autocompleteInfo.deviceFingerprint); //DEBUG PRINTING

    const FPVerification = {
      visitorsFingerprint: result.visitorId
    };

    setLoading(true);
    const deviceUsers = await fetchDevicesUsers(FPVerification);
      
      if(deviceUsers !== "Not found"){
        autocompleteInfo.autocompleteUsers = true;
        autocompleteInfo.usersAutocompleteArray = deviceUsers;
        setLoading(false);
        history.push({ 
          pathname: "/login", 
          state:{
            autocompleteInfo: autocompleteInfo
          }
        });
        return;
      }
      else{
          setLoading(false);
          history.push({ 
            pathname: "/register", 
          });
          return;  
      }
  }

  return (
    <div
      style={{
        display: "flex",
        // flexGrow: "1",
        width: "100%",
        height: "80%",
        justifyContent: "center",
        // alignContent:"center",
      }}
    >
      {/* {loading ? <PuffLoader size={100} color={Colors.secondary} css={cssLoader} /> : */}
      {loading ? <CustomLoader /> :
        <div
          style={{
            // width: "100vw",
            maxWidth: "670px",
            // maxWidth: "60%",
            width: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
        
        </div>
      }
    </div>
  );
}
