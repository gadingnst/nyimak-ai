/** @see https://wxt.dev/guide/essentials/config/environment-variables.html */

export const NODE_ENV = import.meta.env.MODE;

export const IS_DEV = import.meta.env.DEV;

/** Target browser of this build (`chrome`, `edge`, ...). */
export const BROWSER = import.meta.env.BROWSER;
