import { Navigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { ROUTES } from "@/config/routes";
import { useTranslation } from "react-i18next";

export default function AuthRedirectRoute({ children }: { children: JSX.Element }) {
  const { user, loading } = useAuth();
  const { t } = useTranslation();

  if (loading) {
    return <div>{t('loading.message')}</div>;
  }

  // If user is already authenticated, redirect to home
  if (user) {
    return <Navigate to={ROUTES.HOME} replace />;
  }

  return children;
}
