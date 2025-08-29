/**
 * Main authentication component that manages user authentication state and routing.
 * 
 * This component serves as the central authentication controller for the React application.
 * It manages user authentication state, handles login/logout flows, and conditionally
 * renders either authenticated routes or public routes based on the user's auth status.
 * 
 * The component acts as a bridge between the authentication system and the routing
 * system, ensuring that users are properly directed to appropriate sections of the
 * application based on their authentication status.
 * 
 * @component
 * @example
 * <Auth />
 */
import React, { useState } from "react";
import AuthedRoutes from "../AuthedRoutes";
import Routes from "../Routes";
import {
  wupoServerUri,
  retailOperation,

} from "../Api";


// let isAuth=false;

export default function Auth() {
  const [user, setUser] = useState();
  const [ledgerAccounts, setLedgerAccounts] = useState([]);
  const [loginUser, setLoginUser] = useState({});
  const [registerUser, setRegisterUser] = useState();
  const [visitorAccounts, setVisitorAccounts] = useState();
  const [visitorLoans, setVisitorsLoans] = useState();
  const [creditRiskStatus, setCreditRiskStatus] = useState();
  const [navBarEnabled, setNavBarEnabled] = useState(true);
  const [wupoAvailableAssets, setWupoAvailableAssets] = useState();
  const [loanCostsSettings, setLoanCostsSettings] = useState();
  const [loanConditionsSettings, setLoanConditionsSettings] = useState();
  const [refinancingCostsSettings, setRefinancingCostsSettings] = useState();
  const [refinancingConditionsSettings, setRefinancingConditionsSettings] = useState();
  const [displayExplanations, setDisplayExplanations] = useState();
  const [dealsDefinitions, setDealsDefinitions] = useState();
  const [dealsList, setDealsList] = useState();
  const [isAuth, setIsAuth] = useState(false);

  React.useEffect(() => {
    // Check for JWT token on component mount
    
    if (loginUser && loginUser.jwtToken) {
      setIsAuth(true);
      // Optionally validate token with backend here
    }
  }, []);

  /**
   * Updates the navigation bar enabled state and logs the change.
   * 
   * This function controls whether the navigation bar is displayed or hidden
   * throughout the application. It's used to conditionally show/hide navigation
   * elements based on the current application state or user preferences.
   * 
   * @param {boolean} enabled - Whether the navigation bar should be enabled (true) or disabled (false)
   * @returns {boolean} The current navigation bar enabled state
   * @sideEffect Updates the navBarEnabled state and logs the change to console
   */
  const updateNavBarEnabled = (enabled) =>{
    console.log(enabled);
    setNavBarEnabled(enabled)
    return navBarEnabled;
  };


  /**
   * Updates user authentication data and manages authentication state.
   * 
   * This function is the primary method for updating user information after login
   * or when user data changes. It sets the authentication state based on whether
   * user data is provided, and merges new user data with existing login user data.
   * 
   * If no user data is provided, it clears the authentication state and login user
   * information, effectively logging the user out.
   * 
   * @param {Object|null} userData - User data object containing authentication information, or null to clear user data
   * @sideEffect Updates isAuth state and loginUser state based on the provided user data
   */
  const updatedUserData = (userData) => {
    console.log(userData);
    if(userData){
      setIsAuth(true);
    }else{
      setIsAuth(false);
    }

    if (!userData) {
      setLoginUser(null);
      return
    }
    
    setLoginUser(prevLoginUser => ({
      ...prevLoginUser,
      ...userData
    }));
  };

  /**
   * Updates the registration user data state.
   * 
   * This function stores user information during the registration process.
   * It's used to maintain registration form data across different registration
   * steps or when registration data needs to be updated.
   * 
   * @param {Object} userData - Registration user data to be stored
   * @sideEffect Updates the registerUser state with the provided user data
   */
  const updateRegisterUser = (userData) => {
    setRegisterUser(userData)
  };

  
  /**
   * Updates the current user based on asset selection and manages authentication state.
   * 
   * This function handles user switching when different assets are selected.
   * It searches for existing user data in the ledger accounts based on the
   * current user account and selected asset, and updates the user state accordingly.
   * 
   * The function also ensures the user remains authenticated when switching
   * between different asset contexts.
   * 
   * @param {string} asset - The asset identifier to search for in user's ledger accounts
   * @sideEffect Updates the isAuth state to true and potentially updates the user state if a matching ledger account is found
   */
  const updateUser = (asset) => {
    // console.log(loginUser);
    // console.log(asset);
    setIsAuth(true);


    const existUser =
            user &&
            ledgerAccounts.find((el) => el.account === user.account && el.asset===asset);
    if (existUser) {
      setUser(existUser);
      // console.log(existUser)
      // console.log("user in updateLedger if: " + JSON.stringify(user)) // DEBUG PRINTING
    }

  }

  return isAuth ? ( //loginUser
        <AuthedRoutes
          user={user}
          loginUser={loginUser}
          wupoServerUri={wupoServerUri}
          userdata={updatedUserData}
          updateUser={updateUser}
          visitorAccounts={visitorAccounts}
          visitorLoans={visitorLoans}
          creditRiskStatus={creditRiskStatus}
          updateNavBarEnabled={updateNavBarEnabled}
          navBarEnabled={navBarEnabled}
          wupoAvailableAssets={wupoAvailableAssets}
          loanCostsSettings={loanCostsSettings}
          loanConditionsSettings={loanConditionsSettings}
          refinancingCostsSettings={refinancingCostsSettings}
          refinancingConditionsSettings={refinancingConditionsSettings}
          displayExplanations={displayExplanations}
          dealsDefinitions={dealsDefinitions}
          dealsList={dealsList}
        />
      )
      :
      (
        <Routes 
          userdata={updatedUserData} 
          updateRegisterUser={updateRegisterUser}
          wupoServerUri={wupoServerUri}
          registerUser={registerUser}
          updateNavBarEnabled={updateNavBarEnabled}
          navBarEnabled={navBarEnabled}
          visitorLoans={visitorLoans}
          visitorAccounts={visitorAccounts}
          loanCostsSettings={loanCostsSettings}
          loanConditionsSettings={loanConditionsSettings}
          displayExplanations={displayExplanations}
          
        />
      );
}
