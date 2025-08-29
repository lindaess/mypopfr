/**
 * OperationResult - User Operation Result Messages and Error Handling
 * 
 * This is a utility component that provides standardized messages for various
 * operation results, errors, and user guidance scenarios. It contains text for
 * handling duplicate users, authentication conditions, transaction errors, and
 * other common user experience situations to provide consistent messaging
 * throughout the application.
 * 
 * Role: Utility component for displaying operation result messages and error guidance
 * Architecture: Multiple text constant exports for different operation scenarios
 * Dependencies: Used by components that need to display operation feedback to users
 */

/**
 * General operation failure message with guidance
 * Provides help for users when operations fail
 * @type {string} General operation failure message
 */
const operationUnsuccesful = 
`\n Ocurrió un error, puede que ya hayas creado una cuenta. 

Si es así, al oprimir el botón entiendo te redirigimos a la opción de ingreso. Si no te redirigimos automáticamente, por favor oprime la opción ¿Ya estás registrado?  

Si el error persiste, te invitamos a comunicarte con nosotros`;

/**
 * Duplicate user account error message
 * Handles cases where user already has an account
 * @type {string} Duplicate user error message
 */
const duplicatedUSer = 
`\n 
Ocurrió un error, puede que ya hayas creado una cuenta, si es así, al oprimir el botón entendido te redirigiremos a la pantalla de ingreso.
`;

/**
 * Duplicate username error message
 * Handles cases where phone number is already registered
 * @type {string} Duplicate username error message
 */
const duplicatedUsername = 
`\n 
Ocurrió un error, ingresaste un celular que ya está registrado. 

Si ya tienes una cuenta, al oprimir el botón entendido te redirigiremos a la pantalla de ingreso.
`;

/**
 * Duplicate email error message
 * Handles cases where email is already registered
 * @type {string} Duplicate email error message
 */
const duplicatedEmail = 
`\n 
Ocurrió un error, ingresaste un correo electrónico que ya está registrado. 

Si ya tienes una cuenta, al oprimir el botón entendido te redirigiremos a la pantalla de ingreso.
`;

/**
 * Authentication condition message for device verification
 * Explains device association security process
 * @type {string} Device authentication message
 */
const authCondition = 
`\n Este dispositivo no está asociado a tu usuario. Por tu seguridad te enviamos 
un correo para que nos confirmes que eres tú.\n\n

Cuando hayas confirmado el correo oprime Confirmado para continuar

Gracias por ayudarnos con tu seguridad`

/**
 * Email confirmation message for authentication
 * Guides users through email verification process
 * @type {string} Email confirmation message
 */
const authConditionEmail = 
`\n Por tu seguridad te enviamos un correo electrónico para confirmarlo.

Cuando hayas confirmado el correo oprime Confirmado para continuar

Gracias por ayudarnos con tu seguridad`

/**
 * Simulator authentication condition message
 * Specific authentication guidance for simulator users
 * @type {string} Simulator authentication message
 */
const authConditionSimulator = 
`\n Por tu seguridad te enviamos 
un correo para que nos confirmes que eres tú.\n\n

Cuando hayas confirmado el correo oprime Confirmado para ingresar con tu celular y contraseña

Gracias por ayudarnos con tu seguridad`

/**
 * Transaction error message with retry guidance
 * Provides help for failed transaction scenarios
 * @type {string} Transaction error message
 */
const errTransaction = `\n Ocurrió un error, te invitamos a volver a intentarlo. 

Si el error persiste, te invitamos a comunicarte con nosotros`;

/**
 * Bank account explanation message
 * Guides users through bank account registration process
 * @type {string} Bank account explanation message
 */
const bankAccountExp = `\n Ingresa la información de tu cuenta bancaria. 

Si ya tienes registrada una cuenta con nostros, te desembolsarémos el préstamo a esa cuenta. 

Por tu seguridad, si deseas cambiar tu cuenta bancaria registrda debes comunicarte con nuestro equipo de servicio al cliente`;

export {operationUnsuccesful, duplicatedUSer, authCondition, authConditionSimulator, authConditionEmail, errTransaction, 
    duplicatedUsername, duplicatedEmail, bankAccountExp }

export default operationUnsuccesful;