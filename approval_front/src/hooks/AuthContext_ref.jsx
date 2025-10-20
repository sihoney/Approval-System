import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

const AuthContext = createContext(null);
const BASE = "http://localhost:8080";

/*
AuthProvider
return {
    accessToken,
    me,
    status,
    setStatus,
    login,
    fetchWithAuth,
    logout,
}
*/

export function AuthProvider({ children }) {
  const [accessToken, setAccessToken] = useState(null);
  const [me, setMe] = useState(null); // 로그인 사용자 정보(선택)
  const [status, setStatus] = useState(""); // 단순 상태 문자열(선택)

  // 로그인: 서버에서 access + refresh(cookie) 수신
  const login = useCallback(async (username, password) => {
    setStatus("로그인 중…");

    const res = await fetch(`${BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include", // refresh 쿠키 수신
      body: JSON.stringify({ username, password }),
    });

    if (!res.ok) {
      if (res.status === 401) {
        setStatus("아이디 또는 비밀번호가 올바르지 않습니다.");
      } else if (res.status === 403) {
        setStatus("접근 권한이 없습니다.");
      } else {
        setStatus("서버 오류가 발생했습니다.");
      }
      throw new Error("Error: " + res.statusText);
    }

    const data = await res.json(); // { accessToken, user }
    console.log("data: ", data);
    setAccessToken(data.accessToken);
    setMe(data.user ?? null);
    setStatus("로그인 성공");

    return data.user ?? null; // me를 반환
  }, []);

  // 보호 API 호출: 401이면 refresh → 재시도
  // 보안 관련 호출
  const fetchWithAuth = useCallback(
    async (path, options = {}) => {
      const headers = {
        ...(options.headers || {}),
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        "Content-Type": "application/json",
      };

      let res = await fetch(`${BASE}${path}`, {
        ...options,
        headers,
        credentials: "include",
      });

      if (res.status !== 401) return res;

      // 401 → refresh 시도
      const r = await fetch(`${BASE}/auth/refresh`, {
        method: "POST",
        credentials: "include",
      });
      if (!r.ok) {
        // refresh 실패 → 세션 정리
        setAccessToken(null);
        setMe(null);
        throw new Error("Failed to refresh");
      }
      const { accessToken: newToken } = await r.json();
      setAccessToken(newToken);

      // 재시도
      const headers2 = {
        ...(options.headers || {}),
        Authorization: `Bearer ${newToken}`,
        "Content-Type": "application/json",
      };
      return fetch(`${BASE}${path}`, {
        ...options,
        headers: headers2,
        credentials: "include",
      });
    },
    [accessToken]
  );

  // 로그아웃: 서버/쿠키/클라이언트 정리
  const logout = useCallback(async () => {
    await fetch(`${BASE}/auth/logout`, {
      method: "POST",
      credentials: "include",
    });
    setAccessToken(null);
    setMe(null);
    setStatus("로그아웃 완료");
  }, []);

  const value = useMemo(
    () => ({
      accessToken,
      me,
      status,
      setStatus,
      login,
      fetchWithAuth,
      logout,
    }),
    [accessToken, me, status, login, fetchWithAuth, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
