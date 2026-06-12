import ForgottenUI from "./components/ui/ForgottenUI";

import IncomingCallManager from "./components/IncomingCallManager";
import ActivateAccountUI from "./components/ui/ActivateAccountUI";
import AppDialogProvider from "./components/ui/AppDialogProvider";
import HomePageUI from "./components/ui/HomePageUI";
import { AppSplashLoading } from "./components/ui/loading";
import LoginUI from "./components/ui/LoginUI";

import ProfileUI from "./components/ui/ProfileUI";
import PostDetailUI from "./components/ui/PostDetailUI";
import SignUp from "./components/ui/SignUp";
import { refreshStoredUser } from "./services/userService";
import { getStoredToken, getStoredUser } from "./utils/storage";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";

type RouteGuardProps = {
  children: ReactNode;
};

function LoadingScreen() {
  return <AppSplashLoading />;
}

function ProtectedRoute({ children }: RouteGuardProps) {
  const location = useLocation();
  const [isCheckingSession, setIsCheckingSession] = useState(() => {
    return Boolean(getStoredToken() && !getStoredUser()?.idUser);
  });
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return Boolean(getStoredToken());
  });

  useEffect(() => {
    let isMounted = true;

    const verifySession = async () => {
      const token = getStoredToken();

      if (!token) {
        setIsAuthenticated(false);
        setIsCheckingSession(false);
        return;
      }

      if (getStoredUser()?.idUser) {
        setIsAuthenticated(true);
        setIsCheckingSession(false);
        return;
      }

      setIsCheckingSession(true);
      const freshUser = await refreshStoredUser();

      if (!isMounted) return;

      setIsAuthenticated(Boolean(freshUser?.idUser));
      setIsCheckingSession(false);
    };

    void verifySession();

    return () => {
      isMounted = false;
    };
  }, []);

  if (isCheckingSession) {
    return <LoadingScreen />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <>{children}</>;
}

function GuestRoute({ children }: RouteGuardProps) {
  if (getStoredToken()) {
    return <Navigate to="/homepage" replace />;
  }

  return <>{children}</>;
}

function ProfileRedirect() {
  const [targetPath, setTargetPath] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const resolveProfilePath = async () => {
      if (!getStoredToken()) {
        setTargetPath("/login");
        return;
      }

      const user = await refreshStoredUser();
      if (!isMounted) return;

      setTargetPath(user?.idUser ? `/profile/${user.idUser}` : "/login");
    };

    void resolveProfilePath();

    return () => {
      isMounted = false;
    };
  }, []);

  if (!targetPath) {
    return <LoadingScreen />;
  }

  return <Navigate to={targetPath} replace />;
}

function App() {
  const [isBooting, setIsBooting] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setIsBooting(false);
    }, 900);

    return () => window.clearTimeout(timer);
  }, []);

  if (isBooting) {
    return <LoadingScreen />;
  }

  return (
    <div>
      <Router>
        <AppDialogProvider />
        <IncomingCallManager />
        <Routes>
          <Route
            path="/"
            element={
              <GuestRoute>
                <LoginUI />
              </GuestRoute>
            }
          />
          <Route
            path="/login"
            element={
              <GuestRoute>
                <LoginUI />
              </GuestRoute>
            }
          />
          <Route path="/forgotten" element={<ForgottenUI />} />
          <Route path="/activate-account" element={<ActivateAccountUI />} />
          <Route
            path="/homepage"
            element={
              <ProtectedRoute>
                <HomePageUI />
              </ProtectedRoute>
            }
          />
          <Route
            path="/notifications"
            element={
              <ProtectedRoute>
                <HomePageUI initialTab="notifications" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/messages"
            element={
              <ProtectedRoute>
                <HomePageUI initialTab="messages" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/friends"
            element={
              <ProtectedRoute>
                <HomePageUI initialTab="friends" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/posts/:postId"
            element={
              <ProtectedRoute>
                <PostDetailUI />
              </ProtectedRoute>
            }
          />
          <Route path="/signup" element={<SignUp />} />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfileRedirect />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile/:userId"
            element={
              <ProtectedRoute>
                <ProfileUI />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/homepage" replace />} />
        </Routes>
      </Router>
    </div>
  );
}

export default App;
