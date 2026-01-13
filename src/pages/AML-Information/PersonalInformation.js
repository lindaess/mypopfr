/**
 * PersonalInformation component provides a comprehensive onboarding form for collecting
 * company and individual user information required for AML (Anti-Money Laundering) compliance.
 * This component acts as a page component that handles the initial user registration process
 * after authentication, collecting essential business and personal details needed for
 * regulatory compliance and account setup.
 * 
 * The component integrates with the backend API to persist user information and supports
 * both company and individual user profiles. It includes form validation, dynamic field
 * rendering based on user selections, and internationalization support. The component
 * is part of the user onboarding flow and determines the user's role-based navigation
 * after profile completion.
 */
import React from 'react';
import {Box, Grid, TextField, Typography, Autocomplete, Button, MenuItem,
    Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions, Divider
} from "@mui/material";
import highlightsText from "../../Texts/HighlightsText";
import advisorsHighlightsText from '../../Texts/AdvisorsHighlightsText';
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DesktopDatePicker } from "@mui/x-date-pickers/DesktopDatePicker";
import dayjs from "dayjs";
import swal from "sweetalert";
import {persistPersonalInfo} from '../../utilityFunctions/WellnessUtil';
import Colors from "../../components/ui/Colors";
import { ukTerritories } from "../../Api"
import { useTranslation } from 'react-i18next';
import { useHistory } from "react-router-dom";
import CustomLoader from "../../components/CustomLoader";


const onboardingInformation = {};

const totalFields = false;

export default function PersonalInformation(props) {

    const {loginUser, userdata, updateNavBarEnabled} = props;

    const { t } = useTranslation();

    let history = useHistory();

    const profileTypes = [
        {
          type: "company",
          label: t("Company")
        },
        {
          type: "user",
          label: t("PersonalInformation.profileTypes.user")
        }
    ];
    
    const clientIdTypes = [
        {
            type: "passport",
            label: t("PersonalInformation.clientIdTypes.passport", {defaultValue: "Passport (UK/International)"})
        },
        {
            type: "drivingLicence",
            label: t("PersonalInformation.clientIdTypes.drivingLicence", {defaultValue: "UK Driving Licence"})
        },
        {
            type: "nationalInsurance",
            label: t("PersonalInformation.clientIdTypes.nationalInsurance", {defaultValue: "National Insurance Number"})
        },
        {
            type: "residencePermit",
            label: t("PersonalInformation.clientIdTypes.residencePermit", {defaultValue: "Biometric Residence Permit"})
        },
    ];

    
    const companyIdTypes = [
        {
            type: "companiesHouseNumber",
            label: "Companies House Registration Number (CRN)"
        },
        {
            type: "vatNumber",
            label: "VAT Registration Number"
        },
        {
            type: "utr",
            label: "Unique Taxpayer Reference (UTR)"
        },
        {
            type: "dunsNumber",
            label: "DUNS Number"
        }
    ];

    const alreadyRetired = [
        {
            type: "yes",
            label: t("PersonalInformation.alreadyRetired.yes")
        },
        {
            type: "no",
            label: t("PersonalInformation.alreadyRetired.no")
        }
    ];

    const practiceTypes = [
        {
            type: "independent",
            label: t("PersonalInformation.practices.independent")
        },
        {
            type: "ria",
            label: t("PersonalInformation.practices.ria")
        },
        {
            type: "insuranceAgent",
            label: t("PersonalInformation.practices.insuranceAgent")
        },
    ]

    const[profile, setProfile] = React.useState("");
    const [idType, setIdType] = React.useState("");
    const [firstName, setFirstName] = React.useState("");
    const [lastName, setLastName] = React.useState("");
    const [idNumber, setIdNumber] = React.useState("");
    const [county, setCounty] = React.useState("");
    const [city, setCity] = React.useState("");
    const [address, setAddress] = React.useState("");
    const [phone, setPhone] = React.useState("");
    const [loading, setLoading] = React.useState(false);
    const [selectedDate, setSelectedDate] = React.useState(null);
    const [retired, setRetired] = React.useState("");
    const [zipCode, setZipCode] = React.useState("");
    const [practiceType, setPracticeType] = React.useState("");
    const [companyName, setCompanyName] = React.useState("");
    const [companyIdType, setCompanyIdType] = React.useState("");
    const [companyIdNumber, setCompanyIdNumber] = React.useState("");

    const englandTerritories = React.useMemo(
        () => ukTerritories.filter((territory) => territory.Territory === "England"),
        []
    );

    React.useEffect(() => {
        onboardingInformation.country = "England";
        onboardingInformation.countryCode = "GB";
    }, []);

    const englandCounties = React.useMemo(() => {
        return [...new Set(englandTerritories.map((territory) => (territory.County || "").trim()))]
            .filter(Boolean)
            .sort();
    }, [englandTerritories]);

    const englandTownsByCounty = React.useMemo(() => {
        const grouped = {};
        englandTerritories.forEach(({County = "", Name = ""}) => {
            const countyKey = (County || "").trim();
            if(!countyKey){
                return;
            }
            if(!grouped[countyKey]){
                grouped[countyKey] = new Set();
            }
            grouped[countyKey].add((Name || "").trim());
        });

        const towns = {};
        Object.keys(grouped).forEach((countyKey) => {
            towns[countyKey] = Array.from(grouped[countyKey]).filter(Boolean).sort();
        });
        return towns;
    }, [englandTerritories]);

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
              resolve("ADMIN");
              // history.push({pathname: "/account/handle_account"});
            }
    
            else{
              resolve("USER");
            }
    
          }
        }));
    };

    /**
     * Handles changes to the profile type selection.
     * Updates the component state and the onboarding information object when the user
     * selects between company and individual user profiles. This selection affects
     * which form fields are displayed and validated.
     * 
     * @param {Event} e - The change event object from the profile type selector
     * @returns {void}
     */
    const profileChange = (e) => {
      setProfile(e.target.value);
      onboardingInformation.profile = e.target.value;
      console.log(props?.location?.state?.loginParams);
    };

    /**
     * Updates the company name field in both the component state and the onboarding
     * information object. This function maintains synchronization between the displayed
     * form value and the data that will be submitted to the server.
     * 
     * @param {Event} e - The change event object from the company name text field
     * @returns {void}
     */
    const changeCompanyName = (e) => {
        setCompanyName(e.target.value);
        onboardingInformation.companyName = e.target.value;
    };

    /**
     * Updates the company identification type field in both the component state and
     * the onboarding information object. This function handles the selection of
     * different types of company identification documents.
     * 
     * @param {Event} e - The change event object from the company ID type selector
     * @returns {void}
     */
    const changeCompanyIdType = (e) => {
        setCompanyIdType(e.target.value);
        onboardingInformation.companyIdType = e.target.value;
    };

    /**
     * Updates the company identification number field in both the component state and
     * the onboarding information object. This function captures the specific
     * identification number for the selected company ID type.
     * 
     * @param {Event} e - The change event object from the company ID number text field
     * @returns {void}
     */
    const changeCompanyIdNumber = (e) => {
        setCompanyIdNumber(e.target.value);
        onboardingInformation.companyIdNumber = e.target.value;
    };

    /**
     * Updates the first name field in both the component state and the onboarding
     * information object. This function maintains synchronization between the displayed
     * form value and the data that will be submitted to the server.
     * 
     * @param {Event} e - The change event object from the first name text field
     * @returns {void}
     */
    const changeFirstName = (e) => {
        onboardingInformation.firstName = e.target.value;
        setFirstName(e.target.value);
    };

    /**
     * Updates the last name field in both the component state and the onboarding
     * information object. This function maintains synchronization between the displayed
     * form value and the data that will be submitted to the server.
     * 
     * @param {Event} e - The change event object from the last name text field
     * @returns {void}
     */
    const changeLastName = (e) => {
        onboardingInformation.lastName = e.target.value;
        setLastName(e.target.value);
    }

    /**
     * Updates the identification type field in both the component state and the onboarding
     * information object. This function handles the selection of different types of
     * personal identification documents.
     * 
     * @param {Event} e - The change event object from the ID type selector
     * @returns {void}
     */
    const idTypeChange = (e) => {
        onboardingInformation.idType = e.target.value;
      setIdType(e.target.value);
      
    };

    /**
     * Updates the identification number field in both the component state and the onboarding
     * information object. This function captures the specific identification number
     * for the selected ID type.
     * 
     * @param {Event} e - The change event object from the ID number text field
     * @returns {void}
     */
    const changeIdNumber = (e) => {
        onboardingInformation.idNumber = e.target.value;
        setIdNumber(e.target.value);
    }

    

    /**
     * Handles the selection of an English county from the autocomplete dropdown.
     * Updates the component state and the onboarding information object when a county
     * is selected. This selection enables the town/city dropdown for the chosen county.
     * 
     * @param {Event} e - The change event object from the county autocomplete
     * @param {string} value - The selected county name
     * @returns {void}
     */
    const countyChange = (e, value) => {
        if(!value){
            return;
        }

        setCounty(value);
        onboardingInformation.state = value;
    }

   

    /**
     * Handles the selection of a city from the autocomplete dropdown.
     * Updates the component state and the onboarding information object when a city
     * is selected. This selection enables additional address-related form fields.
     * 
     * @param {Event} e - The change event object from the city autocomplete
     * @param {string} value - The selected city name
     * @returns {void}
     */
    const cityChange = (e, value) => {
        if(!value){
            return;
        }

        setCity(value);
        onboardingInformation.city = value;
    }

    /**
     * Updates the address field in both the component state and the onboarding
     * information object. This function captures the street address information
     * for the selected city and state.
     * 
     * @param {Event} e - The change event object from the address text field
     * @returns {void}
     */
    const addressChange = (e) => {
        onboardingInformation.address = e.target.value;
        setAddress(e.target.value);
    }

    /**
     * Updates the phone number field in both the component state and the onboarding
     * information object. This function captures the contact phone number for
     * communication and verification purposes.
     * 
     * @param {Event} e - The change event object from the phone text field
     * @returns {void}
     */
    const phoneChange = (e) => {
        onboardingInformation.phone = e.target.value;
        setPhone(e.target.value);
    }

    /**
     * Handles changes to the birth date picker component.
     * Updates the component state with the selected date and formats it for the
     * onboarding information object. The date is stored in YYYYMMDD format for
     * backend compatibility.
     * 
     * @param {Object} date - The selected date object from the date picker
     * @returns {void}
     */
    const handleDateChange = (date) => {
        // setSelectedDate(dayjs(date).format('YYYYMMDD'));
        setSelectedDate(date);
        onboardingInformation.birthDateString=dayjs(date).format('YYYYMMDD');
    };

    /**
     * Updates the retirement status field in both the component state and the onboarding
     * information object. This function handles the selection of whether the user
     * is already retired or not.
     * 
     * @param {Event} e - The change event object from the retirement status selector
     * @returns {void}
     */
    const retiredChange = (e) => {
        setRetired(e.target.value);
        onboardingInformation.alreadyRetired = e.target.value;
    };

    /**
     * Updates the zip code field in both the component state and the onboarding
     * information object. This function captures the postal code for address
     * verification and location services.
     * 
     * @param {Event} e - The change event object from the zip code text field
     * @returns {void}
     */
    const zipCodeChange = (e) => {
        setZipCode(e.target.value);
        onboardingInformation.zipCode = e.target.value;
    };

    /**
     * Updates the practice type field in both the component state and the onboarding
     * information object. This function handles the selection of different types of
     * financial advisory practices.
     * 
     * @param {Event} e - The change event object from the practice type selector
     * @returns {void}
     */
    const practiceTypeChange = (e) => {
        setPracticeType(e.target.value);
        onboardingInformation.practiceType = e.target.value;
    };

    const [disclaimer, setDisclaimer] = React.useState(false);
    /**
     * Opens the highlights/disclaimer dialog for company information.
     * This function controls the visibility of the modal dialog that displays
     * important information and disclaimers related to company onboarding.
     * 
     * @returns {void}
     */
    const openHighlights = () => {
        setDisclaimer(true);
    };

    /**
     * Closes the highlights/disclaimer dialog for company information.
     * This function hides the modal dialog and prevents user interaction with
     * the company highlights content.
     * 
     * @returns {void}
     */
    const closeHighlights = () => {
        setDisclaimer(false);
    };

    const [advisorsDisclaimer, setAdvisorsDisclaimer] = React.useState(false);
    /**
     * Opens the highlights/disclaimer dialog for advisor information.
     * This function controls the visibility of the modal dialog that displays
     * important information and disclaimers related to advisor onboarding.
     * 
     * @returns {void}
     */
    const openAdvisorHighlights = () => {
        setAdvisorsDisclaimer(true);
    };

    /**
     * Closes the highlights/disclaimer dialog for advisor information.
     * This function hides the modal dialog and prevents user interaction with
     * the advisor highlights content.
     * 
     * @returns {void}
     */
    const closeAdvisorsHighlights = () => {
        setAdvisorsDisclaimer(false);
    };

    /**
     * Submits the collected personal information to the backend server.
     * This function validates that all required fields are completed, sends the
     * onboarding data to the server, and handles the response appropriately.
     * On success, it updates the navigation bar state, stores user data in the
     * application context, and redirects the user based on their profile type.
     * 
     * @async
     * @returns {Promise<void>}
     */
    const submitPersonalInfo = async () => {

        onboardingInformation.password=props?.location?.state?.loginParams?.password;

        setLoading(true);
        const response = await persistPersonalInfo(onboardingInformation, loginUser.jwtToken);
        setLoading(false);

        if(!response){
            
            swal({
                title: "Error",
                text: t("PersonalInformation.errorSubmiting"),
                icon: "error",
                button: "OK",
            });
            return;
        }

        updateNavBarEnabled(true);

        userdata({
            accountId: response.username,
            ilpBearerToken: response.ilpBearerToken,
            totpToken: response.totpToken,
            jwtToken: response.accessToken,
            profileCompleted: response.profileCompleted,
            roles: response.roles,
            firstName: response.firstName,
        });

        if(profile === "ADMIN"){
          history.push("/admin/manage_users");
        }
        else{
          history.push("/projectadvisor/create_project");
        }

        return;
    };

    return (
        <Box sx={{display: "flex", justifyContent: "center", width: "100%", height: "100%"}}>
            <Box
                sx={{
                position: "relative",
                display: "flex",
                justifyContent: "center",
                alignItems: {xs: "start", sm: "start"},
                width: "95%",
                height: "99%",
                // textAlign: "center",
                marginTop: {xs: "1.3rem", sm: "1rem"},
                }}
            >
                {loading ? <CustomLoader /> :
                    <>
                        <Grid container sx={{ position: "absolute", top: 0, left: 0}}>
                            <Grid item xs={12}>
                                <Box 
                                    component="img"
                                    sx={{
                                    width: {xs:"80%", sm:"30%", md: "20%"},
                                    height: {xs:"auto", sm:"auto", md: "auto"},
                                    }}
                                    alt="Logo"
                                    src="/images/logo-mypop.png"
                                />
                            </Grid>
                        </Grid>
                        <Grid container spacing={2} sx={{display: "flex", justifyContent: "center", width: "90%", marginTop: {xs: "2rem", sm: "1rem"}}}>
                            <Grid item xs={12} sm={12} md={12} sx={{display: "flex", justifyContent: "center", textAlign: "center", marginTop: "1rem", marginBottom: "1.5rem"}}>
                                <Typography variant="h5">Company and User Information</Typography>
                            </Grid>
                            <>
                            {/* Company section */}
                            <Grid item xs={12} sm={6} md={6} sx={{display: "flex", justifyContent: "center"}}>
                                <TextField
                                    sx={{textAlign: "start", width: {xs: "90%", sm: "90%", md: "90%"}}}
                                    variant="standard"
                                    fullWidth={true}
                                    label={<Typography variant="body2">Company Name</Typography>}
                                    value={companyName}
                                    onChange={(e)=> changeCompanyName(e)}
                                    autoComplete="off"
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={6} sx={{display: "flex", justifyContent: "center"}}>
                                <TextField
                                    sx={{textAlign: "start", width: {xs: "90%", sm: "90%", md: "90%"}}}
                                    variant="standard"
                                    fullWidth={true}
                                    select
                                    label={<Typography variant="body2">Company Id Type</Typography>}
                                    value={companyIdType}
                                    onChange={(e)=>changeCompanyIdType(e)}
                                    autoComplete="off"
                                >
                                    {companyIdTypes.map((typeEl) => (
                                        <MenuItem key={typeEl.type} value={typeEl.type}>
                                            {typeEl.label}
                                        </MenuItem>
                                    ))}
                                </TextField> 
                            </Grid>
                            <Grid item xs={12} sm={6} md={6} sx={{display: "flex", justifyContent: "center"}}>
                                <TextField
                                    sx={{textAlign: "start", width: {xs: "90%", sm: "90%", md: "90%"}}}
                                    variant="standard"
                                    fullWidth={true}
                                    label={<Typography variant="body2">Company Id Number</Typography>}
                                    value={companyIdNumber}
                                    onChange={(e)=> changeCompanyIdNumber(e)}
                                    autoComplete="off"
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={6} sx={{display: "flex", justifyContent: "center"}}>
                                <Autocomplete 
                                    sx={{textAlign: "start", width: {xs: "90%", sm: "90%", md: "90%"}}}
                                    options={englandCounties}
                                    getOptionLabel={(option) => option}
                                    clearOnEscape
                                    autoComplete = {true}
                                    noOptionsText = {t("PersonalInformation.nonState", {defaultValue: "No counties available"})}
                                    fullWidth
                                    onChange={countyChange}
                                    renderInput={(params) => (
                                    <TextField  {...params} label={"County"} variant="standard" />
                                    )}
                                />
                            </Grid>  
                            {county &&
                                <Grid item xs={12} sm={6} md={6} sx={{display: "flex", justifyContent: "center"}}>
                                    <Autocomplete 
                                        sx={{textAlign: "start", width: {xs: "90%", sm: "90%", md: "90%"}}}
                                        options={englandTownsByCounty[county] || []}
                                        clearOnEscape
                                        autoComplete = {true}
                                        noOptionsText = {t("PersonalInformation.nonCity", {defaultValue: "No towns or cities available"})}
                                        fullWidth
                                        onChange={cityChange}
                                        renderInput={(params) => (
                                        <TextField  {...params} label={"Town / City"} variant="standard" />
                                        )}
                                    />
                                </Grid>
                            }
                            {city &&
                                <>
                                <Grid item xs={12} sm={6} md={6} sx={{display: "flex", justifyContent: "center"}}>
                                    <TextField
                                        sx={{textAlign: "start", width: {xs: "90%", sm: "90%", md: "90%"}}}
                                        variant="standard"
                                        fullWidth={true}
                                        label={<Typography variant="body2">{t("PersonalInformation.address")}</Typography>}
                                        value={address}
                                        onChange={(e)=> addressChange(e)}
                                        autoComplete="off"
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6} md={6} sx={{display: "flex", justifyContent: "center"}}>
                                    <TextField
                                        sx={{textAlign: "start", width: {xs: "90%", sm: "90%", md: "90%"}}}
                                        variant="standard"
                                    label={<Typography variant="body2">{t("PersonalInformation.phone", {defaultValue: "Phone"})}</Typography>}
                                        fullWidth
                                        value={phone}
                                        autoComplete="given-phone"
                                        onChange={(e) => phoneChange(e)}
                                        // inputProps={{ maxLength: 10, minLength: 10}}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6} md={6} sx={{display: "flex", justifyContent: "center"}}>
                                    <TextField
                                        sx={{textAlign: "start", width: {xs: "90%", sm: "90%", md: "90%"}}}
                                        variant="standard"
                                    label={<Typography variant="body2">{t("PersonalInformation.postCode", {defaultValue: "Postcode"})}</Typography>}
                                        fullWidth
                                        value={zipCode}
                                        onChange={(e) => zipCodeChange(e)}
                                    />
                                </Grid>
                                </>
                            }
                            <Grid item xs={12} sm={12} md={12} sx={{display: "flex", justifyContent: "center", textAlign: "center", marginTop: {xs: "1rem", sm: "1rem", md: "2rem"}}}>
                                <Typography variant="body1">User Information</Typography>
                            </Grid>
                            <Grid item xs={12} sm={12} md={12} sx={{display: "flex", justifyContent: "center", width: "100%"}}>
                                <Divider sx={{width: "90%", marginBottom: "1.5rem"}} />
                            </Grid>
                            {/* Individual Section */}
                            <Grid item xs={12} sm={6} md={6} sx={{display: "flex", justifyContent: "center"}}>
                                <TextField
                                    sx={{textAlign: "start", width: {xs: "90%", sm: "90%", md: "90%"}}}
                                    variant="standard"
                                    fullWidth={true}
                                    label={<Typography variant="body2">{t("PersonalInformation.name")}</Typography>}
                                    value={firstName}
                                    onChange={(e)=> changeFirstName(e)}
                                    autoComplete="off"
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={6} sx={{display: "flex", justifyContent: "center"}}>
                                <TextField
                                    variant="standard"
                                    sx={{textAlign: "start", width: {xs: "90%", sm: "90%", md: "90%"}}}
                                    fullWidth={true}
                                    label={<Typography variant="body2">{t("PersonalInformation.lastName")}</Typography>}
                                    value={lastName}
                                    onChange={(e)=> changeLastName(e)}
                                    autoComplete="off"
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={6} sx={{display: "flex", justifyContent: "center"}}>
                                <TextField
                                    sx={{textAlign: "start", width: {xs: "90%", sm: "90%", md: "90%"}}}
                                    variant="standard"
                                    fullWidth={true}
                                    select
                                    label={<Typography variant="body2">{t("PersonalInformation.idType")}</Typography>}
                                    value={idType}
                                    onChange={(e)=>idTypeChange(e)}
                                    autoComplete="off"
                                >
                                    {clientIdTypes.map((typeEl) => (
                                        <MenuItem key={typeEl.type} value={typeEl.type}>
                                            {typeEl.label}
                                        </MenuItem>
                                    ))}
                                </TextField> 
                            </Grid>
                            <Grid item xs={12} sm={6} md={6} sx={{display: "flex", justifyContent: "center"}}>
                                <TextField
                                    sx={{textAlign: "start", width: {xs: "90%", sm: "90%", md: "90%"}}}
                                    variant="standard"
                                    fullWidth={true}
                                    label={<Typography variant="body2">{t("PersonalInformation.idNumber")}</Typography>}
                                    value={idNumber}
                                    onChange={(e)=> changeIdNumber(e)}
                                    autoComplete="off"
                                />
                            </Grid>
                            {companyName && companyIdType && companyIdNumber && firstName && lastName && idType && idNumber && county && city && address && phone && zipCode &&
                                <Grid item xs={12} sm={12} md={12} sx={{display: "flex", justifyContent: "center"}}>
                                    <Button onClick={submitPersonalInfo} variant="contained" sx={{backgroundColor: Colors.secondary, marginTop: "0.7rem", marginBottom: "2rem"}}>
                                        {t("PersonalInformation.submit")}
                                    </Button>
                                </Grid>
                            }                           
                            </>
                            
                        </Grid>
                    </>
                }
                </Box>
        </Box>
    )
}