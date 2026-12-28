// 'demo' = bundled sample data, nothing leaves the browser.
// 'live' = the plug/v1 WordPress bridge (see ../../README.md for the endpoints it needs).
export const MODE = 'demo';
export const API = 'https://tickets.plugservices.ca/wp-json/plug/v1';
// Admins sign in here. Never link to wp-login.php or /wp-admin/.
export const SIGN_IN = 'https://organizer.plugservices.ca/';
export const PARTNER_PRICE = 19;
export const PAYOUT_SLA_DAYS = 5;
