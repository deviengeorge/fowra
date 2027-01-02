/** True only in the Android app's build (`vite build --mode native`). */
export const native = import.meta.env.MODE === 'native';

/** The app has no server of its own: its requests and shared links go to the website. */
export const site = () => (native ? 'https://fowra.vercel.app' : location.origin);

/** Where the app lives: the website also serves a landing page at `/`. */
export const appPath = native ? '/' : '/app';
