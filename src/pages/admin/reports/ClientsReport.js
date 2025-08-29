/**
 * ClientsReport component displays a comprehensive tabular report of all client users in the system.
 * This component acts as a page component that provides administrators with an overview of client
 * information including personal details, contact information, onboarding dates, and account status.
 * 
 * The component integrates with the backend API to fetch client user data and presents it in a
 * structured table format. It includes responsive design considerations for different screen sizes
 * and provides navigation back to the main admin interface if no clients are found. The component
 * is part of the administrative reporting system and helps administrators monitor user activity
 * and account status across the platform.
 */
import React from 'react';
import {Grid, Box, Typography, List, ListItem} from '@mui/material';
import Colors from "../../../components/ui/Colors";
import { PuffLoader } from "react-spinners";
import { css } from "@emotion/react";
import swal from 'sweetalert';
import {getAllClientUsers} from '../../../utilityFunctions/AdminUtil';
import { loaderAnimation } from '../../../Api';
import { useHistory} from "react-router-dom";

const cssLoader = css`
  display: block;
  margin-left: auto;
  margin-right: auto;
`;

const dateOptions = {
    // weekday: "short",
    day: "numeric",
    month: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
};

/**
 * ClientsReport component displays a tabular report of all client users in the system.
 * Shows information like name, email, phone, city, onboarding date, login count, and account status.
 * 
 * @param {Object} props - Component props
 * @param {Object} props.loginUser - The logged-in admin user with authentication token
 * @returns {JSX.Element} The ClientsReport component
 */
export default function ClientsReport(props) {

    const {loginUser} = props;

    const history = useHistory();

    const [loading, setLoading] = React.useState(false);

    const [clientUsers, setClientUsers] = React.useState(null);

    React.useEffect(() => {
        /**
         * Initializes the component by loading all client users when the component mounts.
         */
        const loadInitialValues = async () => {
            await initialValues();
        }
        loadInitialValues();
    }, []);

    /**
     * Fetches all client users from the server and populates the report table.
     * This function is called during component initialization to load the complete list
     * of client users for display. It handles loading states and provides appropriate
     * feedback if no clients are found or if errors occur. The function also manages
     * navigation back to the main admin interface when appropriate.
     * 
     * @async
     * @returns {Promise<Array|null>} The list of client users or null if the operation fails
     */
    const initialValues = async () => {
        setLoading(true);
        const response = await getAllClientUsers(loginUser.jwtToken);
        setLoading(false);

        if(!response){
            swal({
                title: "Info",
                text: "Clients not found",
                icon: "info",
                button: "OK",
            }).then(() => {
                history.push("/handle_profile");
                return;
            });
            
        }

        else if(response.length === 0){
            swal({
                title: "Info",
                text: "Clients not found",
                icon: "info",
                button: "OK",
            }).then(() => {
                history.push("/handle_profile");
                return;
            });
        }

        setClientUsers(response);
        return response;
    }



    return (
        <Box sx={{display: "flex", justifyContent: "center", width: "100%", height: "100%"}}>
             <Box
                sx={{
                    display: "flex",
                    // flex: 1,
                    justifyContent: "center",
                    alignItems: {xs: "start", sm: "center"},
                    width: "98%",
                    height: "100%",
                    textAlign: "center",
                    overflowY: "scroll",
                }}
            >
                {loading ? loaderAnimation: 
                    <Grid container>
                        <Grid item xs={12} sm={12} md={12}>
                            <Grid container sx={{marginTop: "1.5rem"}}>
                                <Grid  item xs={4} sm={3} md={3} sx={{display: "flex", justifyContent: "center"}}>
                                    <Typography variant="body1" sx={{color: "black", fontWeight: "bold", textDecoration: 'underline',}}>Name</Typography>
                                </Grid>
                                <Grid  item xs={4} sm={3} md={3} sx={{display: "flex", justifyContent: "center"}}>
                                    <Typography variant="body1" sx={{color: "black", fontWeight: "bold", textDecoration: 'underline',}}>Email</Typography>
                                </Grid>
                                <Grid  item xs={4} sm={2} md={2} sx={{display: "flex", justifyContent: "center"}}>
                                    <Typography variant="body1" sx={{color: "black", fontWeight: "bold", textDecoration: 'underline',}}>Phone</Typography>
                                </Grid>
                                <Grid  item xs={0} sm={2} md={2} sx={{display: {xs: "none", sm: "flex"}, justifyContent: "center"}}>
                                    <Typography variant="body1" sx={{color: "black", fontWeight: "bold", textDecoration: 'underline',}}>Onboarding</Typography>
                                </Grid>
                                <Grid  item xs={0} sm={2} md={2} sx={{display: {xs: "none", sm: "flex"}, justifyContent: "center"}}>
                                    <Typography variant="body1" sx={{color: "black", fontWeight: "bold", textDecoration: 'underline',}}>Status</Typography>
                                </Grid>
                            </Grid>
                        </Grid>
                        {clientUsers && 
                            <List sx={{width: "100%", marginTop: {xs: "3rem", sm: "2rem", md: "2rm"}}}>
                                {clientUsers.map((client, index) => {
                                    return(
                                        <ListItem key={client.id} disablePadding divider sx={{marginBottom: "1.5rem"}}>
                                            <Grid container spacing={1}>
                                                <Grid item xs={4} sm={3} md={3} sx={{display: "flex", justifyContent: "center"}}>
                                                    <Typography variant="body2" sx={{ fontSize: "12px"}}>{`${client.firstName} ${client.lastName}`}</Typography>
                                                </Grid>
                                                <Grid item xs={4} sm={3} md={3} sx={{display: "flex", justifyContent: "center"}}>
                                                    <Typography variant="body2" sx={{ fontSize: "12px"}}>{client.email}</Typography>
                                                </Grid>
                                                <Grid item xs={4} sm={2} md={2} sx={{display: "flex", justifyContent: "center"}}>
                                                    <Typography variant="body2" sx={{ fontSize: "12px"}}>{client.phone}</Typography>
                                                </Grid>
                                                <Grid  item xs={0} sm={2} md={2} sx={{display: {xs: "none", sm: "flex"}, justifyContent: "center"}}>
                                                    <Typography variant="body2" sx={{ fontSize: "12px"}}>{new Intl.DateTimeFormat('en-US', dateOptions).format(new Date(client.createdOn))}</Typography>
                                                </Grid>
                                                <Grid  item xs={0} sm={2} md={2} sx={{display: {xs: "none", sm: "flex"}, justifyContent: "center"}}>
                                                    <Typography variant="body2" sx={{ fontSize: "12px"}}>{!!client.accountNonLocked ? "Active" : "Blocked"}</Typography>
                                                </Grid>
                                            </Grid>
                                        </ListItem>
                                    )
                                })}
                            </List>
                        }
                    </Grid>
                }
            </Box>
        </Box>
    )
}
