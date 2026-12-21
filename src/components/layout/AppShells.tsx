import { useState, type ReactNode } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Calendar,
  ClipboardList,
  Globe,
  Home,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  MessageCircle,
  MessageSquare,
  PhoneCall,
  ScrollText,
  Settings,
  ShieldCheck,
  Stethoscope,
  User,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "../../app/AuthProvider";
import { useI18n } from "../../i18n/I18nProvider";
import { cn } from "../../lib/cn";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { BrandMark } from "./BrandMark";

export function PublicShell({ children }: { children: ReactNode }) {
  const { session, logout } = useAuth();
  const { t } = useI18n();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const homePath =
    session?.userType === "patient"
      ? "/patient"
      : session?.userType === "specialist"
        ? "/specialist"
        : session?.userType === "admin"
          ? "/admin"
          : "/";

  return (
    <div className="min-h-screen flex flex-col bg-ground text-ink">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <header className="sticky top-0 z-30 border-b border-line bg-surface/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-6 min-w-0">
            <Link
              to="/"
              className="flex items-center gap-2.5 text-ink no-underline font-semibold text-base shrink-0"
            >
              <BrandMark />
              <span>{t("brand")}</span>
            </Link>

            <nav className="hidden md:flex items-center gap-1" aria-label="Primary navigation">
              <NavLink
                to="/specialists"
                className={({ isActive }) =>
                  cn(
                    "px-3 py-2 rounded-[10px] text-sm font-medium no-underline transition-colors",
                    isActive ? "bg-sage-soft text-sage" : "text-ink-2 hover:bg-surface-sunk hover:text-ink",
                  )
                }
              >
                {t("specialists")}
              </NavLink>
              <NavLink
                to="/forum"
                className={({ isActive }) =>
                  cn(
                    "px-3 py-2 rounded-[10px] text-sm font-medium no-underline transition-colors",
                    isActive ? "bg-sage-soft text-sage" : "text-ink-2 hover:bg-surface-sunk hover:text-ink",
                  )
                }
              >
                {t("forum")}
              </NavLink>
              <NavLink
                to="/settings/language"
                className={({ isActive }) =>
                  cn(
                    "px-3 py-2 rounded-[10px] text-sm font-medium no-underline transition-colors",
                    isActive ? "bg-sage-soft text-sage" : "text-ink-2 hover:bg-surface-sunk hover:text-ink",
                  )
                }
              >
                {t("language")}
              </NavLink>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/support"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-[10px] border border-crisis-line bg-crisis-soft px-3 text-sm font-medium text-crisis no-underline hover:bg-crisis hover:text-on-crisis transition-colors"
            >
              <PhoneCall className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">{t("crisisHelp")}</span>
              <span className="sm:hidden">Help</span>
            </Link>

            {session ? (
              <div className="hidden md:flex items-center gap-2">
                <Button variant="primary" size="sm" onClick={() => navigate(homePath)}>
                  Open portal
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    logout();
                    navigate("/");
                  }}
                >
                  {t("signOut")}
                </Button>
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={() => navigate("/login")}>
                  {t("signIn")}
                </Button>
                <Button variant="primary" size="sm" onClick={() => navigate("/register")}>
                  {t("getStarted")}
                </Button>
              </div>
            )}

            <button
              type="button"
              className="inline-flex md:hidden h-11 w-11 items-center justify-center rounded-[10px] border border-line text-ink cursor-pointer"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((o) => !o)}
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {menuOpen ? (
          <div className="border-t border-line bg-surface px-4 py-4 md:hidden">
            <div className="flex flex-col gap-1.5">
              <Link
                to="/specialists"
                onClick={() => setMenuOpen(false)}
                className="min-h-11 flex items-center rounded-[10px] px-3 text-[15px] font-medium text-ink no-underline hover:bg-surface-sunk"
              >
                {t("specialists")}
              </Link>
              <Link
                to="/forum"
                onClick={() => setMenuOpen(false)}
                className="min-h-11 flex items-center rounded-[10px] px-3 text-[15px] font-medium text-ink no-underline hover:bg-surface-sunk"
              >
                {t("forum")}
              </Link>
              <Link
                to="/settings/language"
                onClick={() => setMenuOpen(false)}
                className="min-h-11 flex items-center rounded-[10px] px-3 text-[15px] font-medium text-ink no-underline hover:bg-surface-sunk"
              >
                {t("language")}
              </Link>
              <div className="pt-2 flex flex-col gap-2">
                {session ? (
                  <Button
                    variant="primary"
                    onClick={() => {
                      setMenuOpen(false);
                      navigate(homePath);
                    }}
                  >
                    Open portal
                  </Button>
                ) : (
                  <>
                    <Button
                      variant="primary"
                      onClick={() => {
                        setMenuOpen(false);
                        navigate("/register");
                      }}
                    >
                      {t("getStarted")}
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() => {
                        setMenuOpen(false);
                        navigate("/login");
                      }}
                    >
                      {t("signIn")}
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        ) : null}
      </header>

      <main id="main-content" className="flex-1 mx-auto w-full max-w-[1200px] px-4 sm:px-6 py-8 sm:py-10">
        {children}
      </main>

      <footer className="border-t border-line bg-surface-sunk/60 mt-auto">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-sm text-ink-2">
          <div className="flex flex-col gap-1">
            <span className="font-semibold text-ink">{t("brand")}</span>
            <span>{t("disclaimerShort")}</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/support" className="text-crisis font-medium no-underline hover:underline">
              {t("crisisHelp")}
            </Link>
            <Link to="/specialists" className="text-ink-2 no-underline hover:text-ink hover:underline">
              {t("specialists")}
            </Link>
            <Link to="/forum" className="text-ink-2 no-underline hover:text-ink hover:underline">
              {t("forum")}
            </Link>
            <Link to="/settings/language" className="text-ink-2 no-underline hover:text-ink hover:underline">
              {t("language")}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

interface SidebarItem {
  to: string;
  label: string;
  icon: ReactNode;
  end?: boolean;
  locked?: boolean;
}

function PortalShell({
  roleLabel,
  sectionTitle,
  items,
  mobileItems,
  showCrisisButton,
  statusBadge,
  children,
}: {
  roleLabel: string;
  sectionTitle: string;
  items: SidebarItem[];
  mobileItems: SidebarItem[];
  showCrisisButton?: boolean;
  statusBadge?: ReactNode;
  children: ReactNode;
}) {
  const { logout } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex bg-ground text-ink">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col border-e border-line bg-surface-sunk/70 sticky top-0 h-screen">
        <div className="flex items-center gap-2.5 px-5 h-16 border-b border-line">
          <Link to="/" className="flex items-center gap-2.5 text-ink no-underline font-semibold">
            <BrandMark />
            <span>{t("brand")}</span>
          </Link>
        </div>

        <div className="px-5 pt-4 pb-2">
          <span className="text-xs font-medium text-ink-3">{roleLabel}</span>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 flex flex-col gap-1" aria-label={`${roleLabel} navigation`}>
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  "flex min-h-11 items-center justify-between gap-2 rounded-[10px] px-3 text-sm font-medium no-underline transition-colors",
                  isActive
                    ? "bg-surface text-sage border border-line"
                    : "text-ink-2 border border-transparent hover:bg-surface/60 hover:text-ink",
                  item.locked && "opacity-65",
                )
              }
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <span className="shrink-0" aria-hidden="true">
                  {item.icon}
                </span>
                <span className="truncate">{item.label}</span>
              </span>
              {item.locked ? <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> : null}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-line flex flex-col gap-2">
          {showCrisisButton ? (
            <Link
              to="/support"
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[10px] bg-crisis text-on-crisis text-sm font-medium no-underline hover:bg-crisis-hover transition-colors"
            >
              <PhoneCall className="h-4 w-4" aria-hidden="true" />
              {t("crisisHelp")}
            </Link>
          ) : null}
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start text-ink-2"
            onClick={() => {
              logout();
              navigate("/login");
            }}
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            {t("signOut")}
          </Button>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-line bg-surface/95 backdrop-blur-sm px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <Link to="/" className="lg:hidden shrink-0" aria-label="MindMate home">
              <BrandMark className="h-6 w-6" />
            </Link>
            <span className="text-[15px] font-semibold text-ink truncate">{sectionTitle}</span>
            {statusBadge}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden sm:inline-flex">
              <Badge tone="neutral">PKT (UTC+5)</Badge>
            </span>
            {showCrisisButton ? (
              <Link
                to="/support"
                className="inline-flex lg:hidden min-h-11 items-center gap-1.5 rounded-[10px] bg-crisis px-3 text-sm font-medium text-on-crisis no-underline hover:bg-crisis-hover"
              >
                <PhoneCall className="h-4 w-4" aria-hidden="true" />
                <span>Help</span>
              </Link>
            ) : null}
            <Button
              variant="ghost"
              size="sm"
              className="lg:hidden px-2"
              aria-label="Sign out"
              onClick={() => {
                logout();
                navigate("/login");
              }}
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </header>

        <main
          id="main-content"
          className="flex-1 mx-auto w-full max-w-[1040px] px-4 sm:px-6 py-6 sm:py-8 pb-24 lg:pb-10"
        >
          {children}
        </main>

        {/* Mobile bottom nav */}
        <nav
          className="lg:hidden fixed bottom-0 inset-x-0 z-30 grid grid-cols-5 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)]"
          aria-label="Mobile navigation"
        >
          {mobileItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  "flex min-h-14 flex-col items-center justify-center gap-0.5 px-1 text-[11px] font-medium no-underline transition-colors",
                  isActive ? "text-sage bg-sage-soft/50" : "text-ink-3 hover:text-ink",
                )
              }
            >
              <span aria-hidden="true">{item.icon}</span>
              <span className="truncate max-w-full">{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  );
}

export function PatientShell({ title, children }: { title: string; children: ReactNode }) {
  const { t } = useI18n();
  const items: SidebarItem[] = [
    { to: "/patient", label: t("navHome"), icon: <Home className="h-4 w-4" />, end: true },
    { to: "/patient/chat", label: t("navChat"), icon: <MessageCircle className="h-4 w-4" /> },
    { to: "/patient/assessments", label: t("navHistory"), icon: <ClipboardList className="h-4 w-4" /> },
    { to: "/patient/appointments", label: t("navVisits"), icon: <Calendar className="h-4 w-4" /> },
    { to: "/specialists", label: t("specialists"), icon: <Stethoscope className="h-4 w-4" /> },
    { to: "/forum", label: t("forum"), icon: <MessageSquare className="h-4 w-4" /> },
    { to: "/patient/consent", label: t("navConsent"), icon: <ShieldCheck className="h-4 w-4" /> },
    { to: "/patient/profile", label: t("navProfile"), icon: <User className="h-4 w-4" /> },
  ];
  const mobileItems: SidebarItem[] = [
    { to: "/patient", label: t("navHome"), icon: <Home className="h-4 w-4" />, end: true },
    { to: "/patient/chat", label: "Chat", icon: <MessageCircle className="h-4 w-4" /> },
    { to: "/patient/assessments", label: t("navHistory"), icon: <ClipboardList className="h-4 w-4" /> },
    { to: "/patient/appointments", label: "Visits", icon: <Calendar className="h-4 w-4" /> },
    { to: "/patient/profile", label: t("navProfile"), icon: <User className="h-4 w-4" /> },
  ];
  return (
    <PortalShell
      roleLabel="Patient portal"
      sectionTitle={title}
      items={items}
      mobileItems={mobileItems}
      showCrisisButton
    >
      {children}
    </PortalShell>
  );
}

export function SpecialistShell({
  title,
  isPubliclyAvailable,
  children,
}: {
  title: string;
  isPubliclyAvailable?: boolean;
  children: ReactNode;
}) {
  const gated = isPubliclyAvailable === false;
  const items: SidebarItem[] = [
    { to: "/specialist", label: "Dashboard", icon: <LayoutDashboard className="h-4 w-4" />, end: true },
    { to: "/specialist/appointments", label: "Appointments", icon: <Calendar className="h-4 w-4" /> },
    { to: "/specialist/patients", label: "My patients", icon: <Users className="h-4 w-4" /> },
    { to: "/specialist/reviews", label: "Clinical reviews", icon: <ClipboardList className="h-4 w-4" /> },
    { to: "/specialist/forum", label: "Forum queue", icon: <MessageSquare className="h-4 w-4" />, locked: gated },
    { to: "/specialist/profile", label: "Profile & credentials", icon: <Settings className="h-4 w-4" /> },
  ];
  const mobileItems: SidebarItem[] = [
    { to: "/specialist", label: "Home", icon: <LayoutDashboard className="h-4 w-4" />, end: true },
    { to: "/specialist/appointments", label: "Visits", icon: <Calendar className="h-4 w-4" /> },
    { to: "/specialist/patients", label: "Patients", icon: <Users className="h-4 w-4" /> },
    { to: "/specialist/reviews", label: "Reviews", icon: <ClipboardList className="h-4 w-4" /> },
    { to: "/specialist/profile", label: "Profile", icon: <Settings className="h-4 w-4" /> },
  ];
  return (
    <PortalShell
      roleLabel="Specialist portal"
      sectionTitle={title}
      items={items}
      mobileItems={mobileItems}
      statusBadge={
        isPubliclyAvailable === undefined ? null : isPubliclyAvailable ? (
          <Badge tone="sage">Approved &amp; active</Badge>
        ) : (
          <Badge tone="amber">Pending approval</Badge>
        )
      }
    >
      {children}
    </PortalShell>
  );
}

export function AdminShell({ title, children }: { title: string; children: ReactNode }) {
  const { isSuperAdmin } = useAuth();
  const items: SidebarItem[] = [
    { to: "/admin", label: "Overview (V2)", icon: <LayoutDashboard className="h-4 w-4" />, end: true },
    { to: "/admin/specialists", label: "Specialist queue", icon: <Stethoscope className="h-4 w-4" /> },
    { to: "/admin/appointments", label: "Appointments", icon: <Calendar className="h-4 w-4" /> },
    { to: "/admin/moderation", label: "Moderation (V2)", icon: <MessageSquare className="h-4 w-4" /> },
    ...(isSuperAdmin
      ? [
          { to: "/admin/admins", label: "Admin accounts", icon: <ShieldCheck className="h-4 w-4" /> },
          { to: "/admin/patients", label: "Patients directory", icon: <Users className="h-4 w-4" /> },
          { to: "/admin/audit-logs", label: "PHI audit logs", icon: <ScrollText className="h-4 w-4" /> },
        ]
      : []),
    { to: "/settings/language", label: "Language & RTL", icon: <Globe className="h-4 w-4" /> },
  ];
  const mobileItems: SidebarItem[] = [
    { to: "/admin", label: "Home", icon: <LayoutDashboard className="h-4 w-4" />, end: true },
    { to: "/admin/specialists", label: "Queue", icon: <Stethoscope className="h-4 w-4" /> },
    { to: "/admin/appointments", label: "Visits", icon: <Calendar className="h-4 w-4" /> },
    { to: "/admin/moderation", label: "Forum", icon: <MessageSquare className="h-4 w-4" /> },
    { to: isSuperAdmin ? "/admin/audit-logs" : "/settings/language", label: isSuperAdmin ? "Audit" : "Lang", icon: <ScrollText className="h-4 w-4" /> },
  ];
  return (
    <PortalShell
      roleLabel={isSuperAdmin ? "SuperAdmin console" : "Admin console"}
      sectionTitle={title}
      items={items}
      mobileItems={mobileItems}
      statusBadge={<Badge tone="neutral">{isSuperAdmin ? "super_admin" : "admin"}</Badge>}
    >
      {children}
    </PortalShell>
  );
}

