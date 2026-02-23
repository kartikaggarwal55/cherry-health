export const CARRIERS = [
  "Anthem Blue Cross",
  "Blue Shield of California",
  "Cigna",
  "Aetna",
  "UnitedHealthcare",
  "Health Net",
] as const;

export const PLAN_TYPES = ["PPO", "HMO", "EPO", "POS"] as const;

export const ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  SIGNUP: "/signup",
  DASHBOARD: "/dashboard",
  RESULTS: "/results",
  METHODOLOGY: "/methodology",
} as const;

export const PROTECTED_ROUTES = ["/dashboard", "/results"];
export const AUTH_ROUTES = ["/login", "/signup"];
