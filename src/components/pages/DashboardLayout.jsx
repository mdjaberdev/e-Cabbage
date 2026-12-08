import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import {
  Download,
  LayoutDashboard,
  Leaf,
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
  X,
} from "lucide-react";
import {
  exportBackupJSON,
  initDashboardStorage,
  resetDummyData,
} from "../../utils/dashboardStorage";

const THEME_STORAGE_KEY = "cabbage_dashboard_theme";

const NAV_ITEMS = [
  { label: "Overview", to: "/dashboard", icon: LayoutDashboard, end: true },
  { label: "Products", to: "/dashboard/products", icon: Package },
  { label: "Orders", to: "/dashboard/orders", icon: ShoppingCart },
  { label: "Coupons", to: "/dashboard/coupons", icon: TicketPercent },
];

export default function DashboardLayout({ children }) {
  const { pathname } = useLocation();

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
    ? "bg-slate-900 border-slate-800 text-slate-100"
    : "bg-white border-slate-200 text-slate-900";

  const headerSurface = isDark
    ? "bg-slate-900/90 border-slate-800 text-slate-100"
    : "bg-white/90 border-slate-200 text-slate-900";

  const actionBtnSurface = isDark
    ? "bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700"
    : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50";

  const renderNavLinks = (collapsed) => (
    <nav className="flex-1 space-y-1.5 px-3 py-4">
      {NAV_ITEMS.map(({ label, to, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={() => setIsMobileOpen(false)}
          title={collapsed ? label : undefined}
          className={({ isActive }) =>
            [
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
              collapsed ? "justify-center" : "",
              isActive
                ? isDark
                  ? "bg-emerald-500/15 text-emerald-400"
                  : "bg-emerald-50 text-emerald-700"
                : isDark
                  ? "text-slate-400 hover:bg-slate-800 hover:text-slate-100"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
            ].join(" ")
          }
        >
          <Icon className="h-5 w-5 shrink-0" />
          {!collapsed && <span className="truncate">{label}</span>}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div
      className={`min-h-screen flex transition-colors ${
        isDark ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-900"
      }`}
    >
      {/* Mobile Drawer Backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-xs lg:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Mobile Sidebar Drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r transition-transform duration-200 lg:hidden ${sidebarSurface} ${
          isMobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-inherit px-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-xs">
              <Leaf className="h-5 w-5" />
            </span>
            <div className="leading-tight">
              <p className="text-sm font-bold tracking-tight">Cabbage</p>
              <p className="text-[11px] text-slate-500">Admin Panel</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsMobileOpen(false)}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-500/10"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {renderNavLinks(false)}

        <div className="border-t border-inherit p-3">
          <NavLink
            to="/"
            onClick={() => setIsMobileOpen(false)}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
              isDark
                ? "text-slate-400 hover:bg-slate-800 hover:text-slate-100"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <Store className="h-5 w-5 shrink-0" />
            <span>Back to Store</span>
          </NavLink>
        </div>
      </aside>

      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden lg:flex lg:flex-col lg:shrink-0 border-r transition-all duration-200 ${sidebarSurface} ${
          isCollapsed ? "w-20" : "w-64"
        }`}
      >
        <div
          className={`flex h-16 items-center border-b border-inherit px-4 ${
            isCollapsed ? "justify-center" : "justify-between"
          }`}
        >
          <div className="flex items-center gap-2.5 overflow-hidden">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-xs">
              <Leaf className="h-5 w-5" />
            </span>
            {!isCollapsed && (
              <div className="leading-tight">
                <p className="text-sm font-bold tracking-tight">Cabbage</p>
                <p className="text-[11px] text-slate-500">Admin Panel</p>
              </div>
            )}
          </div>
          {!isCollapsed && (
            <button
              type="button"
              onClick={() => setIsCollapsed(true)}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-500/10"
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}
        </div>

        {isCollapsed && (
          <div className="flex justify-center pt-3">
            <button
              type="button"
              onClick={() => setIsCollapsed(false)}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-500/10"
              aria-label="Expand sidebar"
              title="Expand sidebar"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          </div>
        )}

        {renderNavLinks(isCollapsed)}

        <div className="border-t border-inherit p-3">
          <NavLink
            to="/"
            title={isCollapsed ? "Back to Store" : undefined}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
              isCollapsed ? "justify-center" : ""
            } ${
              isDark
                ? "text-slate-400 hover:bg-slate-800 hover:text-slate-100"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <Store className="h-5 w-5 shrink-0" />
            {!isCollapsed && <span>Back to Store</span>}
          </NavLink>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header
          className={`sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b px-4 backdrop-blur-md sm:px-6 ${headerSurface}`}
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsMobileOpen(true)}
              className="rounded-xl p-2 text-slate-500 hover:bg-slate-500/10 lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-base font-semibold tracking-tight sm:text-lg">
                {currentNav.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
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
              <span className="hidden sm:inline">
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
              <span className="hidden sm:inline">Export JSON</span>
            </button>

            <button
              type="button"
              onClick={handleResetData}
              disabled={isResetting}
              className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-colors disabled:opacity-50 sm:text-sm ${
                isDark
                  ? "border-rose-500/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20"
                  : "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
              }`}
              title="Reset localStorage to dummy seed data"
            >
              <RotateCcw
                className={`h-4 w-4 ${isResetting ? "animate-spin" : ""}`}
              />
              <span className="hidden sm:inline">
                {isResetting ? "Resetting..." : "Reset Data"}
              </span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">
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
