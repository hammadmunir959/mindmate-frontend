/**
 * UI string dictionary (English + Roman Urdu only — zero Devanagari or Urdu script).
 */
export type AppLocale = "en" | "roman-ur";

const en = {
  brand: "MindMate",
  disclaimerShort: "Screening summary for specialist review only — not a medical diagnosis.",
  crisisHelp: "Crisis Help",
  signIn: "Sign in",
  signOut: "Sign out",
  getStarted: "Get started",
  specialists: "Specialists",
  forum: "Forum",
  language: "Language",
  loading: "Loading...",
  retry: "Try again",
  cancel: "Cancel",
  confirm: "Confirm",
  saveChanges: "Save changes",
  back: "Back",
  heroHeadline: "A calm first step toward support.",
  heroSub:
    "Speak with PIA for a private screening check-in, then connect with a verified specialist in Pakistan.",
  startScreening: "Start screening",
  browseSpecialists: "Browse specialists",
  talkWithPia: "Talk with PIA",
  homeWelcome: "Take things one step at a time.",
  urgentBanner: "In urgent distress? Help is available right now.",
  viewHelplines: "View helplines",
  anonymousLabel: "Anonymous",
  pendingVerification: "Numbers pending clinical owner verification (P-18).",
  navHome: "Home",
  navChat: "Check-in",
  navHistory: "History",
  navVisits: "Appointments",
  navConsent: "Consent",
  navProfile: "Profile",
  navMore: "More",
};

const romanUr: typeof en = {
  brand: "MindMate",
  disclaimerShort: "Yeh sirf specialist review ke liye screening hai — final diagnosis nahi.",
  crisisHelp: "Fauri Madad",
  signIn: "Login karein",
  signOut: "Sign out",
  getStarted: "Shuru karein",
  specialists: "Specialists",
  forum: "Forum",
  language: "Zaban",
  loading: "Load ho raha hai...",
  retry: "Dobara koshish karein",
  cancel: "Band karein",
  confirm: "Tasdeeq karein",
  saveChanges: "Tabdeeli mehfooz karein",
  back: "Wapas",
  heroHeadline: "Madad ki taraf aik pur-sukoon pehla qadam.",
  heroSub:
    "PIA se niji screening check-in karein, aur Pakistan mein verified specialist se rabta karein.",
  startScreening: "Screening shuru karein",
  browseSpecialists: "Specialists dekhein",
  talkWithPia: "PIA se baat karein",
  homeWelcome: "Koi jaldi nahi, aaram se aik qadam lein.",
  urgentBanner: "Fauri pareshani mein hain? Madad abhi dastiyab hai.",
  viewHelplines: "Helplines dekhein",
  anonymousLabel: "Anonymous",
  pendingVerification: "Numbers ki clinical verification baqi hai (P-18).",
  navHome: "Home",
  navChat: "Check-in",
  navHistory: "History",
  navVisits: "Appointments",
  navConsent: "Consent",
  navProfile: "Profile",
  navMore: "Mazeed",
};

export const STRINGS: Record<AppLocale, typeof en> = {
  en,
  "roman-ur": romanUr,
};

export type StringKey = keyof typeof en;

