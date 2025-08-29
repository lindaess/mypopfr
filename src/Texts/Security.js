/**
 * Security - Second Factor Authentication Information and Setup
 * 
 * This is a utility component that provides information about WUPO's security
 * controls and second factor authentication options. It explains the platform's
 * verification processes and guides users through enabling additional security
 * measures like Google Authenticator for enhanced account protection.
 * 
 * Role: Utility component for displaying security and authentication information
 * Architecture: Simple text constant export for use in security-related UI components
 * Dependencies: Used by components that need to display security information to users
 */

/**
 * Second factor authentication explanation and setup guide
 * Describes WUPO's security controls and 2FA options
 * @type {string} Security and 2FA setup explanation text
 */
const AuthSecondFactorText = 
`
En WUPO tenemos varios controles de verificación, para que solo tú puedas acceder a tu cuenta.

Sin embargo, si quieres mayor seguridad, puedes habilitar la opción de clave dinámica que cambia cada minuto y brinda una capa adicional de seguridad. Es opcional.

Para habilitarlo necesitas descargar el Autenticador de Google y usarlo cada vez que entras a WUPO. 
`

export {AuthSecondFactorText}

export default AuthSecondFactorText;