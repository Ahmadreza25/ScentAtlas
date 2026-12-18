export const ACCOUNT_TABS = ["profile", "reviews", "submissions", "liked", "saved"] as const;

export type AccountTab = (typeof ACCOUNT_TABS)[number];
