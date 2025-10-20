import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

const AuthContext = createContext(null);
const BASE = "http://localhost:8080";

export function AuthProvider({ children }) {
  const [me, setMe] = useState(null);
  // const [status, setState] = useState("") // 단순 상태 문자열

  const login = useCallback(async (username, password) => {
    const res = await fetch(`${BASE}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username,
        password,
      }),
    });

    if (!res.ok) {
      setError("서버 오류");
      throw new Error("Error: " + res.statusText);
      //   return;
    }

    const data = await res.json();

    setMe(data.user);
    return data;
  }, []);

  const logout = useCallback(() => {}, []);

  // const fetchWithAuth = () => {};

  const value = useMemo(
    () => ({
      me,
      login,
      logout,
    }),
    [me, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
