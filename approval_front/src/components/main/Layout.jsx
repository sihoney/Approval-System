import { useState, useRef } from "react";
import { useNavigate, Outlet, Link } from "react-router-dom";

import { useAuth } from "../../hooks/AuthContext";

export default function Layout() {
  const { me, login, logout } = useAuth();
  const [showLogin, setShowLogin] = useState(false);
  const idRef = useRef("");
  const pwRef = useRef("");
  const [error, setError] = useState("");

  const nav = useNavigate();

  const handleLogin = async () => {
    const id = idRef.current.value;
    const pw = pwRef.current.value;

    if (!id || !pw) {
      alert("아이디와 비밀번호를 모두 입력하시오.");
      return;
    }

    try {
      const data = await login(id, pw);
      // console.log(data);

      if (data.status === "success") {
        const user = data.user;

        alert(
          `${user?.empName}(${user?.position?.positionName})님 환영합니다!`
        );

        setShowLogin(false);
        idRef.current.value = "";
        pwRef.current.value = "";

        nav(`/approvalList`);
      } else {
        alert("아이디 또는 비밀번호가 올바르지 않습니다.");
        setError("아이디 또는 비밀번호가 올바르지 않습니다.");
      }
    } catch (err) {
      console.log(err);
      setError("로그인 요청 중 오류 발생"); // error message를 state로 관리하는 이유 ??
    }
  };

  return (
    <div>
      <div>
        <nav className="bg-gray-600 text-white px-6 py-3 shadow-md">
          <ul className="text-3xl">
            {!me ? (
              <div className="flex justify-center space-x-6">
                <li
                  onClick={() => setShowLogin(true)}
                  className="cursor-pointer"
                >
                  로그인
                </li>
                <li>
                  <Link to="/signup">회원가입</Link>
                </li>
              </div>
            ) : (
              <div className="flex justify-center space-x-6">
                <li>로그아웃</li>
                <li>
                  <Link to="/approvalList">결재목록</Link>
                </li>
                <li>
                  <Link to="/approvalForm">결재등록</Link>
                </li>
              </div>
            )}
          </ul>
        </nav>
      </div>

      <Outlet />

      {showLogin && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-sm p-6 relative">
            {/* 모달 타이틀 */}
            <h2 className="text-2xl font-bold mb-4 text-center text-gray-800">
              로그인
            </h2>

            {/* 입력 영역 */}
            <div className="space-y-3">
              <input
                ref={idRef}
                type="text"
                placeholder="아이디"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
              <input
                ref={pwRef}
                type="password"
                placeholder="비밀번호"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>

            {/* 버튼 */}
            <div className="flex justify-center gap-3 mt-6">
              <button
                onClick={handleLogin}
                className="w-auto bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg"
              >
                로그인
              </button>
              <button
                onClick={() => setShowLogin(false)}
                className="w-auto bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg"
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
