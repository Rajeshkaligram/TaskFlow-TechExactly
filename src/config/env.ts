import Config from 'react-native-config';

export type AppEnvironment = 'development' | 'staging' | 'production';

type EnvShape = {
  APP_ENV: AppEnvironment;
  APP_NAME: string;
  FIREBASE_API_KEY: string;
  FIREBASE_AUTH_DOMAIN: string;
  FIREBASE_PROJECT_ID: string;
  FIREBASE_STORAGE_BUCKET: string;
  FIREBASE_MESSAGING_SENDER_ID: string;
  FIREBASE_APP_ID: string;
};

const fallback: EnvShape = {
  APP_ENV: 'development',
  APP_NAME: 'TaskFlow Dev',
  FIREBASE_API_KEY: '',
  FIREBASE_AUTH_DOMAIN: '',
  FIREBASE_PROJECT_ID: '',
  FIREBASE_STORAGE_BUCKET: '',
  FIREBASE_MESSAGING_SENDER_ID: '',
  FIREBASE_APP_ID: '',
};

function readEnv(): EnvShape {
  const appEnv = (Config.APP_ENV || fallback.APP_ENV) as AppEnvironment;

  return {
    APP_ENV: appEnv,
    APP_NAME: Config.APP_NAME || fallback.APP_NAME,
    FIREBASE_API_KEY: Config.FIREBASE_API_KEY || fallback.FIREBASE_API_KEY,
    FIREBASE_AUTH_DOMAIN:
      Config.FIREBASE_AUTH_DOMAIN || fallback.FIREBASE_AUTH_DOMAIN,
    FIREBASE_PROJECT_ID:
      Config.FIREBASE_PROJECT_ID || fallback.FIREBASE_PROJECT_ID,
    FIREBASE_STORAGE_BUCKET:
      Config.FIREBASE_STORAGE_BUCKET || fallback.FIREBASE_STORAGE_BUCKET,
    FIREBASE_MESSAGING_SENDER_ID:
      Config.FIREBASE_MESSAGING_SENDER_ID ||
      fallback.FIREBASE_MESSAGING_SENDER_ID,
    FIREBASE_APP_ID: Config.FIREBASE_APP_ID || fallback.FIREBASE_APP_ID,
  };
}

export const env = readEnv();

export const isDevEnv = env.APP_ENV === 'development';
export const isProdEnv = env.APP_ENV === 'production';

export function assertFirebaseConfigured() {
  if (!env.FIREBASE_API_KEY || !env.FIREBASE_PROJECT_ID) {
    throw new Error(
      'Firebase keys missing. Copy .env.development.example → .env.development and fill in your project values.',
    );
  }
}
