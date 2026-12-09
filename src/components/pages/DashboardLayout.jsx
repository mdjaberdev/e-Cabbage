import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  Download,
  LayoutDashboard,
  Leaf,
  LogOut,
  Menu,
  Moon,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCcw,
  ShoppingCart,
  Store,
  Sun,
  TicketPercent,
  Users,
  X,
} from "lucide-react";
import {
  exportBackupJSON,
  initDashboardStorage,
  resetDummyData,
} from "../../utils/dashboardStorage";
import { logoutAdmin } from "../../utils/adminAuth";

const THEME_STORAGE_KEY = "cabbage_dashboard_theme";

const NAV_ITEMS = [
  {
    label: "Overview",
    description: "KPIs & stock alerts",
    to: "/dashboard",
    icon: LayoutDashboard,
    end: true,
  },
  {
    label: "Products",
    description: "Catalog & inventory",
    to: "/dashboard/products",
    icon: Package,
  },
  {
    label: "Orders",
    description: "Fulfillment & invoices",
    to: "/dashboard/orders",
    icon: ShoppingCart,
  },
  {
    label: "Coupons",
    description: "Promos & discounts",
    to: "/dashboard/coupons",
    icon: TicketPercent,
  },
  {
    label: "Customers",
    description: "Registered users",
    to: "/dashboard/customers",
    icon: Users,
  },
];

export default function DashboardLayout({ children }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logoutAdmin();
    navigate("/dashboard/login", { replace: true });
  };

  const [isDark, setIsDark] = useState(() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) === "dark";
    } catch {
      return false;
    }
  });
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? "dark" : "light");
    } catch {
      // Ignore storage write errors
    }
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  useEffect(() => {
    let active = true;
    initDashboardStorage()
      .then(() => {
        if (!active) return;
        setRefreshKey((prev) => prev + 1);
        window.dispatchEvent(new Event("cabbage:storage-updated"));
      })
      .finally(() => {
        if (active) setIsInitializing(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isMobileOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setIsMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isMobileOpen]);

  const currentNav =
    NAV_ITEMS.find((item) =>
      item.end ? pathname === item.to : pathname.startsWith(item.to),
    ) || NAV_ITEMS[0];

  const handleResetData = async () => {
    setIsResetting(true);
    try {
      await resetDummyData();
      setRefreshKey((prev) => prev + 1);
      window.dispatchEvent(new Event("cabbage:storage-updated"));
    } finally {
      setIsResetting(false);
    }
  };

  const handleExportJSON = () => {
    exportBackupJSON();
  };

  const sidebarSurface = isDark
    ? "bg-slate-900/95 border-slate-800/90 text-slate-100"
    : "bg-white border-slate-200/90 text-slate-900";

  const headerSurface = isDark
    ? "bg-slate-900/85 border-slate-800/90 text-slate-100"
    : "bg-white/85 border-slate-200/90 text-slate-900";

  const actionBtnSurface = isDark
    ? "bg-slate-800/90 border-slate-700/80 text-slate-200 hover:bg-slate-700 hover:border-slate-600"
    : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300 shadow-2xs";

  const renderBrand = (collapsed = false) => (
    <div className="flex items-center gap-3 overflow-hidden">
      <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 text-white shadow-sm shadow-emerald-600/20 ring-1 ring-inset ring-white/20">
        <Leaf className="h-5 w-5" />
      </span>
      {!collapsed && (
        <div className="min-w-0 leading-tight">
          <div className="flex items-center gap-2">
            <p className="truncate text-sm font-bold tracking-tight">
              e-Cabbage
            </p>
            <span
              className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                isDark
                  ? "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30"
                  : "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/15"
              }`}
            >
              Admin
            </span>
          </div>
          <p
            className={`truncate text-[11px] ${
              isDark ? "text-slate-400" : "text-slate-500"
            }`}
          >
            Storefront Workspace
          </p>
        </div>
      )}
    </div>
  );

  const renderNavLinks = (collapsed) => (
    <nav
      aria-label="Dashboard Navigation"
      className="flex-1 space-y-1 px-3 py-4"
    >
      {!collapsed && (
        <p
          className={`mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider ${
            isDark ? "text-slate-500" : "text-slate-400"
          }`}
        >
          Management
        </p>
      )}
      {NAV_ITEMS.map(({ label, description, to, icon, end }) => {
        const Icon = icon;
        return (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={() => setIsMobileOpen(false)}
          title={collapsed ? label : undefined}
          className={({ isActive }) =>
            [
              "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150",
              collapsed ? "justify-center" : "",
              isActive
                ? isDark
                  ? "bg-emerald-500/15 text-emerald-300 ring-1 ring-inset ring-emerald-500/25 shadow-2xs"
                  : "bg-emerald-50/90 text-emerald-800 ring-1 ring-inset ring-emerald-600/15 shadow-2xs"
                : isDark
                  ? "text-slate-400 hover:bg-slate-800/80 hover:text-slate-100"
                  : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900",
            ].join(" ")
          }
        >
          {({ isActive }) => (
            <>
              {isActive && !collapsed && (
                <span
                  aria-hidden="true"
                  className="h-5 w-1 shrink-0 rounded-full bg-emerald-500"
                />
              )}
              <Icon
                className={`h-5 w-5 shrink-0 transition-colors ${
                  isActive
                    ? isDark
                      ? "text-emerald-400"
                      : "text-emerald-600"
                    : isDark
                      ? "text-slate-400 group-hover:text-slate-200"
                      : "text-slate-400 group-hover:text-slate-700"
                }`}
              />
              {!collapsed && (
                <div className="min-w-0 flex-1">
                  <p className="truncate leading-snug">{label}</p>
                  <p
                    className={`truncate text-[11px] font-normal ${
                      isActive
                        ? isDark
                          ? "text-emerald-400/75"
                          : "text-emerald-700/70"
                        : isDark
                          ? "text-slate-500"
                          : "text-slate-400"
                    }`}
                  >
                    {description}
                  </p>
                </div>
              )}
            </>
          )}
        </NavLink>
        );
      })}
    </nav>
  );

  const renderStoreFooterLink = (collapsed = false, closeMobile = false) => (
    <div className="space-y-2 border-t border-inherit p-3">
      <NavLink
        to="/"
        onClick={() => {
          if (closeMobile) setIsMobileOpen(false);
        }}
        title={collapsed ? "Back to Store" : undefined}
        className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
          collapsed ? "justify-center" : ""
        } ${
          isDark
            ? "bg-slate-800/50 text-slate-300 hover:bg-slate-800 hover:text-white"
            : "bg-slate-50 text-slate-700 hover:bg-slate-100 hover:text-slate-900"
        }`}
      >
        <Store className="h-4 w-4 shrink-0 text-emerald-500" />
        {!collapsed && <span className="truncate">Back to Storefront</span>}
      </NavLink>
      <button
        type="button"
        onClick={() => {
          if (closeMobile) setIsMobileOpen(false);
          handleLogout();
        }}
        title={collapsed ? "Logout" : undefined}
        className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
          collapsed ? "justify-center" : ""
        } ${
          isDark
            ? "text-rose-300 hover:bg-rose-500/15 hover:text-rose-200"
            : "text-rose-600 hover:bg-rose-50 hover:text-rose-700"
        }`}
      >
        <LogOut className="h-4 w-4 shrink-0" />
        {!collapsed && <span className="truncate">Logout</span>}
      </button>
    </div>
  );

  return (
    <div
      className={`flex min-h-screen transition-colors duration-200 ${
        isDark
          ? "bg-slate-950 text-slate-100 selection:bg-emerald-500/30 selection:text-emerald-200"
          : "bg-slate-50/90 text-slate-900 selection:bg-emerald-500/20 selection:text-emerald-900"
      }`}
    >
      {/* Mobile Drawer Backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/55 backdrop-blur-xs transition-opacity lg:hidden"
          onClick={() => setIsMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Mobile Sidebar Drawer */}
      <aside
        aria-label="Mobile Sidebar"
        className={`fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r shadow-xl transition-transform duration-200 ease-out lg:hidden ${sidebarSurface} ${
          isMobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-inherit px-4">
          {renderBrand(false)}
          <button
            type="button"
            onClick={() => setIsMobileOpen(false)}
            className={`rounded-xl p-2 transition-colors ${
              isDark
                ? "text-slate-400 hover:bg-slate-800 hover:text-slate-100"
                : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
            }`}
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {renderNavLinks(false)}
        {renderStoreFooterLink(false, true)}
      </aside>

      {/* Fixed Desktop Collapsible Sidebar */}
      <aside
        aria-label="Desktop Sidebar"
        className={`hidden shrink-0 flex-col border-r transition-all duration-200 ease-in-out lg:sticky lg:top-0 lg:flex lg:h-screen lg:overflow-y-auto ${sidebarSurface} ${
          isCollapsed ? "w-20" : "w-68"
        }`}
      >
        <div
          className={`flex h-16 shrink-0 items-center border-b border-inherit px-4 ${
            isCollapsed ? "justify-center" : "justify-between"
          }`}
        >
          {renderBrand(isCollapsed)}
          {!isCollapsed && (
            <button
              type="button"
              onClick={() => setIsCollapsed(true)}
              className={`rounded-xl p-1.5 transition-colors ${
                isDark
                  ? "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                  : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
              }`}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}
        </div>

        {isCollapsed && (
          <div className="flex shrink-0 justify-center border-b border-inherit/60 py-2.5">
            <button
              type="button"
              onClick={() => setIsCollapsed(false)}
              className={`rounded-xl p-2 transition-colors ${
                isDark
                  ? "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                  : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
              }`}
              aria-label="Expand sidebar"
              title="Expand sidebar"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          </div>
        )}

        {renderNavLinks(isCollapsed)}
        {renderStoreFooterLink(isCollapsed, false)}
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header
          className={`sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b px-4 backdrop-blur-md sm:px-6 ${headerSurface}`}
        >
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setIsMobileOpen(true)}
              className={`rounded-xl p-2 transition-colors lg:hidden ${
                isDark
                  ? "text-slate-300 hover:bg-slate-800"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
              aria-label="Open sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2.5">
                <h1 className="text-base font-bold tracking-tight sm:text-lg">
                  {currentNav.label}
                </h1>
                {isInitializing && (
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                      isDark
                        ? "bg-emerald-500/15 text-emerald-300"
                        : "bg-emerald-50 text-emerald-700"
                    }`}
                  >
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                    Syncing
                  </span>
                )}
              </div>
              <p
                className={`hidden truncate text-xs sm:block ${
                  isDark ? "text-slate-400" : "text-slate-500"
                }`}
              >
                {currentNav.description}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setIsDark((prev) => !prev)}
              className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-colors sm:text-sm ${actionBtnSurface}`}
              aria-label="Toggle color theme"
              title={isDark ? "Switch to Light mode" : "Switch to Dark mode"}
            >
              {isDark ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4 text-slate-600" />
              )}
              <span className="hidden md:inline">
                {isDark ? "Light" : "Dark"}
              </span>
            </button>

            <button
              type="button"
              onClick={handleExportJSON}
              className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-colors sm:text-sm ${actionBtnSurface}`}
              title="Export dashboard backup JSON"
            >
              <Download className="h-4 w-4 text-emerald-500" />
              <span className="hidden md:inline">Export JSON</span>
            </button>

            <button
              type="button"
              onClick={handleResetData}
              disabled={isResetting}
              className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm ${
                isDark
                  ? "border-rose-500/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20"
                  : "border-rose-200/90 bg-rose-50/90 text-rose-700 hover:bg-rose-100"
              }`}
              title="Reset localStorage to dummy seed data"
            >
              <RotateCcw
                className={`h-4 w-4 ${isResetting ? "animate-spin" : ""}`}
              />
              <span className="hidden md:inline">
                {isResetting ? "Resetting..." : "Reset Data"}
              </span>
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1600px] flex-1 p-4 sm:p-6">
          {children ?? (
            <Outlet
              context={{
                isDark,
                refreshKey,
                isInitializing,
              }}
            />
          )}
        </main>
      </div>
    </div>
  );
}
