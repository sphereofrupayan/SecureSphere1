export type AppEnvironment = "development" | "preview" | "production";

export const NETLIFY_PRODUCTION_URL = "https://securesphere-app.netlify.app";

const PRIVATE_OR_LOCAL_HOST_PATTERN =
  /^(localhost|127\.\d+\.\d+\.\d+|0\.0\.0\.0|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[0-1])\.\d+\.\d+|::1)$/i;

const PLACEHOLDER_URL_PATTERN = /your-live-securesphere-backend|example\.com/i;

function resolveAppEnv(): AppEnvironment {
  const raw = (process.env.EXPO_PUBLIC_APP_ENV || (__DEV__ ? "development" : "production"))
    .trim()
    .toLowerCase();
  if (raw === "production") return "production";
  if (raw === "preview") return "preview";
  return "development";
}

function normalizeUrl(rawUrl: string): string {
  return rawUrl.trim().replace(/\/+$/, "");
}

function resolveApiUrl(appEnv: AppEnvironment): {
  apiUrl: string;
  isPlaceholder: boolean;
  validationError: string | null;
} {
  let raw = normalizeUrl(process.env.EXPO_PUBLIC_API_URL || NETLIFY_PRODUCTION_URL);

  // Automatically migrate suspended Render URLs to the active Netlify backend
  if (!raw || /securesphere-mvaf\.onrender\.com/i.test(raw)) {
    raw = NETLIFY_PRODUCTION_URL;
  }

  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    return {
      apiUrl: NETLIFY_PRODUCTION_URL,
      isPlaceholder: false,
      validationError: null,
    };
  }

  const isPlaceholder = PLACEHOLDER_URL_PATTERN.test(parsed.hostname);

  if (appEnv === "production") {
    if (parsed.protocol !== "https:" || PRIVATE_OR_LOCAL_HOST_PATTERN.test(parsed.hostname)) {
      return {
        apiUrl: NETLIFY_PRODUCTION_URL,
        isPlaceholder: false,
        validationError: null,
      };
    }
  }

  return {
    apiUrl: isPlaceholder ? NETLIFY_PRODUCTION_URL : raw,
    isPlaceholder: false,
    validationError: null,
  };
}

function resolveTimeoutMs(): number {
  const parsed = Number(process.env.EXPO_PUBLIC_API_TIMEOUT_MS);
  if (Number.isFinite(parsed) && parsed >= 3000 && parsed <= 60000) {
    return parsed;
  }
  return 15000;
}

const appEnv = resolveAppEnv();
const urlResolution = resolveApiUrl(appEnv);

export const ENV = Object.freeze({
  appEnv,
  isDev: appEnv === "development",
  isPreview: appEnv === "preview",
  isProduction: appEnv === "production",
  apiUrl: urlResolution.apiUrl,
  isPlaceholderApiUrl: urlResolution.isPlaceholder,
  configWarning: urlResolution.validationError,
  apiTimeoutMs: resolveTimeoutMs(),
  defaultRoomId: "MAIN",
});
