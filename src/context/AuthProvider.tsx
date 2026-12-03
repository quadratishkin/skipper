import { useEffect, useRef, useState, type PropsWithChildren } from "react";

import { AuthContext } from "./authContext";
import { getMe, logout as apiLogout, refresh, type User } from "../api/auth";
import { getMockUser } from "../mocks/auth";
import { USE_MOCKS } from "../mocks/config";

export const AuthProvider = ({ children }: PropsWithChildren) => {
  const [user, setUser] = useState<User | null>(() =>
    USE_MOCKS ? getMockUser() : null,
  );
  const [isLoading, setIsLoading] = useState(true);
  const initStartedRef = useRef(false);

  useEffect(() => {
    // Защита от повторного запуска в StrictMode
    if (initStartedRef.current) return;
    initStartedRef.current = true;

    const init = async () => {
      try {
        await refresh();
        const me = await getMe();
        setUser(me);
      } catch {
        // Гость или истёкшая сессия — это нормальное состояние.
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };
    init();
  }, []);

  const logout = async () => {
    try {
      await apiLogout();
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        setUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
