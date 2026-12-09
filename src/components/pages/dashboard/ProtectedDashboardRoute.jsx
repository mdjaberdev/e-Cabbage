import { Navigate, Outlet, useLocation } from "react-router-dom";
import { isAdminAuthenticated } from "../../../utils/adminAuth";

export default function ProtectedDashboardRoute({ children }) {
  const location = useLocation();

  if (!isAdminAuthenticated()) {
    return (
      <Navigate
        to="/dashboard/login"
        replace
        state={{ from: location }}
      />
    );
  }

  return children ?? <Outlet />;
}
