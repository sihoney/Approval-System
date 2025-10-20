import { useAuth } from "../../hooks/AuthContext";
import { useNavigate } from "react-router-dom";
import { useEffect, useState, useRef } from "react";

const BASE = "http://localhost:8080";

export function ApprovalForm() {
  const nav = useNavigate();
  const { me, login, logout } = useAuth();
  const [loading, setLoading] = useState(true);
  // const numRef = useRef(null);
  const [numLatest, setNumLatest] = useState(null);
  const [form, setForm] = useState({});

  useEffect(() => {
    async function fetchNumLatest() {
      if (!me) {
        alert("로그아웃되었습니다");
        nav("/");
        return;
      }

      try {
        const res = await fetch(`${BASE}/approvalList/numLatest`);
        if (!res.ok) return;

        const data = await res.json();
        if (data.status === "success") {
          // console.log(typeof data.numLatest);

          setNumLatest(data.numLatest);

          // 여기서 ref에 값 설정
          // if (numRef.current) {
          // console.log(numRef.current.value);
          // numRef.current.value = data.numLatest;
          // }
        }
      } catch (error) {
        console.error("Error:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchNumLatest();
  }, [me]);

  if (loading) {
    return <div>로딩 중...</div>;
  }

  const handleCancle = () => {
    nav("approvalList");
  };

  const handleTempSave = async () => {
    const title = form.title;
    const content = form.content;

    if (!title | !content) {
      alert("제목과 내용을 작성해주세요");
      return;
    }

    try {
      const res = await fetch(`${BASE}/approvalList`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          writerId: me.userId,
          title,
          content,
          statusCode: "TMP",
        }),
      });
      if (!res.ok) {
        return;
      }
      const data = await res.json();
      console.log(data);

      if (data?.status == "success") {
        alert("임시 저장이 완료되었습니다.");
        nav("/approvalList");
      }
    } catch (error) {
      console.log("Error: ", error);
    } finally {
    }
  };

  const handleRequest = async () => {
    const title = form.title;
    const content = form.content;

    if (!title | !content) {
      alert("제목과 내용을 작성해주세요");
      return;
    }

    try {
      const res = await fetch(`${BASE}/approvalList`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          writerId: me.userId,
          title,
          content,
          statusCode: "PND",
        }),
      });
      if (!res.ok) {
        return;
      }
      const data = await res.json();
      console.log(data);

      if (data?.status == "success") {
        alert("결제 요청이 완료되었습니다.");
        nav("/approvalList");
      }
    } catch (error) {
      console.log("Error: ", error);
    } finally {
    }
  };

  return (
    <div className="mx-auto max-w-3xl p-6">
      {/* 제목 */}
      <h1 className="mb-6 text-center text-2xl font-bold text-stone-900">
        결재 등록
      </h1>

      {/* 카드: 기본 정보 입력 */}
      <div className="mb-8 rounded-xl border border-stone-200 bg-white shadow-sm">
        <div className="border-b border-stone-100 px-5 py-3">
          <h2 className="text-base font-semibold text-stone-900">기본 정보</h2>
        </div>

        <div className="grid grid-cols-1 gap-4 px-5 py-5">
          {/* 글번호 */}
          <div className="flex items-center gap-4">
            <label className="w-28 shrink-0 text-sm text-stone-600">
              글번호
            </label>
            <input
              type="text"
              value={numLatest}
              disabled
              className="w-full rounded-lg border border-stone-300 bg-stone-100 px-3 py-2 text-sm text-stone-700"
            />
          </div>

          {/* 작성자 */}
          <div className="flex items-center gap-4">
            <label className="w-28 shrink-0 text-sm text-stone-600">
              작성자
            </label>
            <input
              type="text"
              value={me.empName}
              disabled
              className="w-full rounded-lg border border-stone-300 bg-stone-100 px-3 py-2 text-sm text-stone-700"
            />
          </div>

          {/* 제목 */}
          <div className="flex items-center gap-4">
            <label className="w-28 shrink-0 text-sm text-stone-600">제목</label>
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  title: e.target.value,
                }))
              }
              placeholder="제목을 입력하세요"
              required
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm placeholder-stone-400 focus:border-stone-500 focus:outline-none"
            />
          </div>

          {/* 내용 */}
          <div className="flex items-start gap-4">
            <label className="w-28 shrink-0 text-sm text-stone-600 leading-7">
              내용
            </label>
            <textarea
              name="content"
              value={form.content}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  content: e.target.value,
                }))
              }
              placeholder="내용을 입력하세요"
              rows={6}
              required
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm placeholder-stone-400 focus:border-stone-500 focus:outline-none"
            ></textarea>
          </div>

          {/* 버튼 */}
          <div className="mt-2 flex justify-end gap-2">
            <button
              onClick={handleCancle}
              className="rounded-lg border border-stone-300 px-4 py-2 text-sm hover:bg-stone-50"
            >
              취소
            </button>
            <button
              onClick={handleTempSave}
              className="rounded-lg bg-red-900 px-4 py-2 text-sm text-white hover:opacity-90"
            >
              임시저장
            </button>
            <button
              onClick={handleRequest}
              className="rounded-lg bg-green-900 px-4 py-2 text-sm text-white hover:opacity-90"
            >
              결재
            </button>
          </div>
        </div>
      </div>

      {/* 카드: 문서 상태 히스토리 */}
      <div className="rounded-xl border border-stone-200 bg-white shadow-sm">
        <div className="border-b border-stone-100 px-5 py-3">
          <h3 className="text-base font-semibold text-stone-900">문서상태</h3>
        </div>
        <div className="mt-3 pl-5 text-left text-xs text-stone-500 ">
          * 상태는 시간 순서대로 표시됩니다.
        </div>

        <div className="overflow-x-auto px-5 py-5">
          <table className="min-w-full border-collapse">
            <thead className="bg-stone-50">
              <tr className="text-left text-stone-700">
                <th className="px-4 py-3 text-sm font-semibold">번호</th>
                <th className="px-4 py-3 text-sm font-semibold">등록/결재자</th>
                <th className="px-4 py-3 text-sm font-semibold">직급</th>
                <th className="px-4 py-3 text-sm font-semibold">결재상태</th>
              </tr>
            </thead>
            <tbody className="[&>tr:hover]:bg-stone-50">
              <tr className="border-t border-stone-200">
                <td colSpan={4} className="px-4 py-3 text-sm text-center">
                  문서 작성중...
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
