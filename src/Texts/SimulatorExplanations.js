/**
 * SimulatorExplanations - Credit Simulation Term Explanations
 * 
 * This is a utility component that provides detailed explanations for various
 * terms and concepts used in the credit simulation process. It helps users
 * understand financial terminology like disbursed amounts, interest rates,
 * warranties, platform fees, and total payment calculations to make informed
 * decisions about credit products.
 * 
 * Role: Utility component for explaining credit simulation terms and concepts
 * Architecture: Multiple text constant exports for different financial terms
 * Dependencies: Used by components that need to explain credit simulation concepts
 */

/**
 * Explanation text for disbursed amount
 * Clarifies what the disbursed amount represents in credit terms
 * @type {string} Disbursed amount explanation text
 */
const disbursedText = `Es el monto  que desembolsaremos en tu cuenta o que reclamarás en efectivo en alguno de los puntos autorizados.`;

/**
 * Explanation text for interest rate
 * Explains how interest is calculated and applied to credit
 * @type {string} Interest rate explanation text
 */
const rateText = `Son los intereses que te cobraremos sobre  el capital adeudado, que es más bajo que  el establecido por la Superintendencia Financiera.`;

/**
 * Explanation text for warranty requirements
 * Describes the mandatory warranty service through CONFÉ
 * @type {string} Warranty explanation text
 */
const warrantyText = `Para tener acceso a tu préstamo, necesitas un fiador que nosotros te brindamos a través del  Fondo de Garantías CONFÉ, quien sirve como garantía y respaldo de tu préstamo. Este servicio es obligatorio.`;

/**
 * Explanation text for platform fees
 * Clarifies what platform fees cover and their mandatory nature
 * @type {string} Platform fees explanation text
 */
const platformText = `Es el costo que pagas por el servicio de nuestra Plataforma PlaticApp  que  incluye la evaluación de tu crédito , servicio de firma electrónica y el procesamiento y desembolso del mismo. Este es obligatorio para acceder a tu préstamo. `;

/**
 * Explanation text for platform discounts
 * Describes variable discounts based on credit terms
 * @type {string} Platform discount explanation text
 */
const platformDiscountText = `Es un descuento que te brindamos para promover el uso de nuestra plataforma PlaticApp, el cual varía dependiendo del plazo.`;

/**
 * Explanation text for VAT
 * Placeholder for VAT explanation (currently contains Lorem ipsum text)
 * @type {string} VAT explanation text
 */
const vatText = `Aliquam eget finibus ante, non facilisis lectus. Sed vitae dignissim est, vel aliquam tellus.
Praesent non nunc mollis, fermentum neque at, semper arcu.
Nullam eget est sed sem iaculis gravida eget vitae justo.`;

/**
 * Explanation text for total payment
 * Clarifies the total amount due at credit maturity
 * @type {string} Total payment explanation text
 */
const totalPaymentText = `Es el monto total que deberás pagar en el momento del vencimiento de tu préstamo.`;

export {disbursedText, rateText, warrantyText, platformText, platformDiscountText, vatText, totalPaymentText}