/**
 * Explanations - User Interface Text Explanations and Instructions
 * 
 * This is a utility component that provides explanatory text and instructions
 * for various user interface elements throughout the application. It contains
 * user-friendly explanations for credit simulation, registration, forms,
 * authentication, and other platform features to guide users through
 * different processes and workflows.
 * 
 * Role: Utility component for providing UI explanations and user guidance
 * Architecture: Multiple text constant exports for different UI contexts
 * Dependencies: Used by components that need to display explanatory text to users
 */

/**
 * Explanation text for credit simulation process
 * Guides users through the credit simulation workflow
 * @type {string} Credit simulation explanation text
 */
const simulatorExplanation = `Simula tu crédito para que conozcas las condiciones.

A medida que deslices los botones vas a poder ver el resultado simulado del crédito.

Posteriormente y solo si aceptas, te pediremos crear un usuario en nuestra plataforma y algunos datos`;

/**
 * Explanation text for user registration process
 * Provides instructions for creating user accounts
 * @type {string} Registration explanation text
 */
const registerExplanation = `Ingresa un usuario, contraseña y correo electrónico para continuar al siguiente paso.

Sigue las instrucciones en las condiciones de seguridad de la contraseña`;

/**
 * Explanation text for personal information form
 * Guides users through personal data collection process
 * @type {string} Personal information form explanation text
 */
const piiFormExplanation = `Llena la información solicitada para continuar con la creación. 

Recuerda leer la autorización de privacidad para que puedas aceptar el uso que le daremos a tu información personal`;

/**
 * Explanation text for authentication process
 * Describes the verification code process
 * @type {string} Authentication explanation text
 */
const authenticationExplanation = `Te llegará un mesnsaje o llamada al celular que registraste con un código. 
Por favor ingresa el código en el espacio correspondiente`;

/**
 * Explanation text for login process
 * Provides guidance for user authentication
 * @type {string} Login explanation text
 */
const loginExplanation = `Selecciona tu usario para ingresar. Por algunas condiciones de tu dispositivo te podemos pedir que ingreses nuevamente el usuario y contraseña, esto es por tu seguridad`;

/**
 * Explanation text for credit conditions review
 * Guides users through final credit terms review
 * @type {string} Credit conditions explanation text
 */
const creditExplanation = `A continuación encontrarás las condiciones finales del crédito que simulaste y los documentos que formalizan la solicitud. Solo acepta si estás de acuerdo. Te invitamos a leer con atención todos los documentos.`;

/**
 * Explanation text for logged-in user credit simulation
 * Provides guidance for authenticated users in credit simulation
 * @type {string} Logged-in simulator explanation text
 */
const loggedSimulatorExplanation = `Simula tu crédito para que conozcas las condiciones.

A medida que deslices los botones vas a poder ver el resultado simulado del crédito.

Posteriormente, encontratas las condiciones finales del crédito que simulaste y solicitaste y los documentos que formalizan la solicitud. Solo acepta si estás de acuerdo. Te invitamos a leer con atención todos los documentos.`;

/**
 * Explanation text for credit management
 * Describes credit handling and management features
 * @type {string} Credit management explanation text
 */
const handleCreditExplanation = `Administra tu crédito de forma sencilla. Puedes revisar las condiciones de tu crédito, la fecha del próximo pago y hacer los pagos`;

/**
 * Explanation text for account creation
 * Placeholder for account creation guidance
 * @type {string} Account creation explanation text
 */
const createAccountExplanation = ``;

/**
 * Explanation text for account management
 * Placeholder for account handling guidance
 * @type {string} Account management explanation text
 */
const handleAccountsExplanation = ``;

/**
 * Explanation text for payment process
 * Placeholder for payment guidance
 * @type {string} Payment explanation text
 */
const paymentExplanation = ``;

/**
 * Explanation text for second factor authentication
 * Describes the implications of enabling 2FA
 * @type {string} Second factor authentication explanation text
 */
const F2Explanation = `Activar el segundo factor de autenticación implica pasos adicionales que debes realizar al ingresar al sistema.

Si estás seguro de cambiar el segundo factor de autenticación y sus implicaciones, por favor ingresa la palabra Acepto`;

/**
 * Explanation text for awards and points system
 * Guides users through the rewards process
 * @type {string} Awards explanation text
 */
const awardsExplanation = `Ingresa la información solicitada para premiar con puntos`;

export {simulatorExplanation, registerExplanation, piiFormExplanation, authenticationExplanation, 
    loginExplanation, creditExplanation, loggedSimulatorExplanation, handleCreditExplanation, F2Explanation,
    awardsExplanation }