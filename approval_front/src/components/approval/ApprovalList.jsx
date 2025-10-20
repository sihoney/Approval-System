import { useAuth } from "../../hooks/AuthContext";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const BASE = "http://localhost:8080";

// 사원 및 대리  : 내가 작성한 글 이외 다른 글은 노출X
// 과장 : 내가 작성한 글 + 결재대기 올라온 문서() + 내가 결재 처리한 문서만 노출
// (**다른 과장이 처리한 문서(반려 혹은 결재중) 노출 X)
// 부장 : 내가 작성한 글, 결재중으로 올라온 문서, 결재완료된 모든 문서, 부장급에서 반려시킨 문서
// (**다른 부장이 처리한 문서도 노출O)

export function ApprovalList() {
  const nav = useNavigate();
  const { me } = useAuth();

  const [apprList, setApprList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageGroup, setPageGroup] = useState(0); // 현재 페이지 그룹 (0: 1~5, 1: 6~10 ...)
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);

  let totalElements;

  const PAGES_PER_GROUP = 5;
  const startPage = pageGroup * PAGES_PER_GROUP + 1;
  const endPage = Math.min(startPage + PAGES_PER_GROUP - 1, totalPages);

  const pageNumbers = [];
  for (let i = startPage; i <= endPage; i++) {
    pageNumbers.push(i);
  }

  async function fetchList(page = 0) {
    const res = await fetch(
      `${BASE}/approvalList?writerId=${me.userId}&page=${page}`
    );

    if (!res.ok) {
      return;
    }

    const data = await res.json();
    // totalPages, itemsPerPage, totalItems 을 일반 변수와 state 중 어떻게 관리해야 하는지 ???
    setCurrentPage(data.currentPage);
    setTotalPages(data.totalPages);
    totalElements = data.totalElements;

    if (data.status == "success") {
      setApprList(data.list);
    }
  }

  // useEffect(): '렌더링 이후'에 실행되는 코드(부수 효과, Side Effect)를 작성할 때 사용하는 훅
  useEffect(() => {
    if (!me) {
      alert("로그아웃되었습니다");
      nav("/");
    }

    try {
      fetchList();
    } catch (error) {
      console.log("Error: ", error);
    } finally {
      setLoading(false);
    }
  }, []);

  // const moveToDetail = (num) => {
  //   nav(`/approvalList/${num}`);
  // };

  const fetchPage = (page) => {
    fetchList(page);
  };

  if (loading) {
    return <div>로딩 중...</div>;
  }

  return (
    <div className="mx-auto max-w-[1200px] p-6">
      {/* 환영 메세지 (왼쪽 정렬) */}
      <div className="mb-4 text-sm text-stone-600 text-left">
        <span className="font-semibold text-stone-800">
          {me?.empName}({me.position.positionName})
        </span>
        님 환영합니다.
      </div>

      {/* h1 (가운데 정렬) */}
      <h1 className="text-2xl font-bold text-stone-900 mb-4 text-center">
        결재 목록
      </h1>

      {/* 테이블 */}
      <div className="overflow-x-auto rounded-xl border border-stone-200 shadow-sm">
        <table className="w-full border-collapse bg-white">
          <thead className="bg-stone-50">
            <tr className="text-stone-700">
              <th className="px-4 py-3 text-sm font-semibold">글번호</th>
              <th className="px-4 py-3 text-sm font-semibold">작성자</th>
              <th className="px-4 py-3 text-sm font-semibold">제목</th>
              <th className="px-4 py-3 text-sm font-semibold">등록일</th>
              <th className="px-4 py-3 text-sm font-semibold">결재일</th>
              <th className="px-4 py-3 text-sm font-semibold">결재자</th>
              <th className="px-4 py-3 text-sm font-semibold">결재상태</th>
            </tr>
          </thead>

          <tbody className="[&>tr:hover]:bg-stone-50 text-center">
            {apprList.map((appr) => (
              <tr
                key={appr.num}
                onClick={() => nav(`/approvalList/${appr.num}`)}
                className="border-t border-stone-200"
              >
                <td className="px-4 py-3">{appr.num}</td>
                <td className="px-4 py-3">{appr.writer?.empName}</td>
                <td className="px-4 py-3">{appr.title}</td>
                <td className="px-4 py-3">{appr.regDate}</td>
                <td className="px-4 py-3">{appr.apprDate}</td>
                <td className="px-4 py-3">{appr.approver?.empName}</td>
                <td className="px-4 py-3 text-stone-700">
                  {appr.approvalStatus?.statusName}
                </td>
              </tr>
            ))}
          </tbody>

          <tfoot className="bg-white border-t border-stone-200">
            <tr>
              <td>
                <button
                  disabled={pageGroup === 0}
                  onClick={() => setPageGroup(pageGroup - 1)}
                >
                  [이전]
                </button>
              </td>
              {pageNumbers.map((p) => (
                <td key={p}>
                  <button
                    className={`cursor-pointer ${
                      p === currentPage + 1 ? "font-bold" : ""
                    }`}
                    onClick={() => fetchPage(p - 1)}
                  >
                    {p}
                  </button>
                </td>
              ))}
              <td>
                <button
                  disabled={endPage === totalPages}
                  onClick={() => setPageGroup(pageGroup + 1)}
                >
                  [다음]
                </button>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
