import { useAuth } from "../../hooks/AuthContext";
import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";

const BASE = "http://localhost:8080";

// APR	결재중
// CMP	결재완료
// PND	결재대기
// REJ	반려
// TMP	임시저장

// TMP(임시저장) -> PND(결재대기) -> APR(결재중) -> CMP(결재 완료) -> REJ(반려)

const HistoryRow = ({ history }) => {
  const {
    approvalList,
    approvalStatus,
    hisNum,
    hisRegDate,
    position,
    processor,
  } = history;

  return (
    <tr className="border-t border-stone-200">
      <td className="px-4 py-3 text-sm">{hisNum}</td>
      <td className="px-4 py-3 text-sm">{processor?.empName}</td>
      <td className="px-4 py-3 text-sm">{position.positionName}</td>
      <td className="px-4 py-3 text-sm">
        <span className="rounded-md bg-stone-100 px-2 py-1 text-xs text-stone-700 ring-1 ring-stone-200">
          {approvalStatus.statusName}
        </span>
      </td>
    </tr>
  );
};

export function ApprovalFormProc() {
  const nav = useNavigate();
  const { me } = useAuth();
  const { num } = useParams();

  const [approval, setApproval] = useState({});
  const [loading, setLoading] = useState(true);
  const [history, setHistory] = useState([]);

  const fetchApprovalOne = async () => {
    try {
      const res = await fetch(`${BASE}/approvalList/${num}`);

      if (!res.ok) {
        console.log("Error: 서버 요청 중 에러 발생");
        return;
      }

      const data = await res.json();
      // console.log(data);

      if (data.status == "success") {
        const approval = data.result;
        // console.log(approval);
        setApproval(approval);
      } else {
        console.log("status: fail");
      }
    } catch (error) {
      console.log("Error: ", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchHistory = async (approval_num) => {
    try {
      const res = await fetch(`${BASE}/history?approvalNum=${approval_num}`);

      if (!res.ok) {
        console.log("Error: 서버 요청 중 에러 발생");
        return;
      }

      const data = await res.json();
      setHistory(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (!me) {
      alert("로그아웃됐습니다");
      nav("/");
    }

    fetchApprovalOne();
    fetchHistory(num);
  }, [num, me]);

  const handleCancel = () => {
    nav("/approvalList");
  };

  // 반려 : 과장 혹은 부장이 반려 시킬 수 있고 반려된 문서는 다시 결재 요청할 수 있는 상태로 돌아감
  const handleRej = async () => {
    try {
      const res = await fetch(
        `${BASE}/approvalList/reject?approvalNum=${num}&processorId=${me.userId}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
        }
      );

      if (!res.ok) {
        throw new Error("서버 에러가 발생");
      }

      const data = await res.json();
      console.log("반려 성공: ", data);
      alert("반려 성공");
      // update history state
      setHistory(data);
      setApproval((prev) => ({
        ...prev,
        approvalStatus: {
          statusCode: "REJ",
        },
      }));
    } catch (error) {
      console.log("반려 실패: ", error);
    }
  };

  const handleAppr = () => {
    // 1. 승인할 수 있는 담담자가
    // 2. approvalList의 status를 다음 단계로 변경
  };

  if (loading) {
    return <div>로딩중...</div>;
  }

  // if (!approval) {
  //   return <div>데이터가 없습니다.</div>;
  // }

  return (
    <div className="mx-auto max-w-3xl p-6">
      {/* 제목 */}
      <h1 className="mb-6 text-center text-2xl font-bold text-stone-900">
        결재 처리
      </h1>

      {/* 결재 상태 선택 (테이블) */}
      <div className="mb-8 rounded-xl border border-stone-200 bg-white shadow-sm">
        <div className="border-b border-stone-100 px-5 py-3">
          <h2 className="text-base font-semibold text-stone-900">결재 상태</h2>
        </div>

        <div className="overflow-x-auto px-5 py-5">
          <table className="min-w-full border-collapse border border-stone-200 text-center">
            <thead className="bg-stone-50">
              <tr>
                <th className="border border-stone-200 px-4 py-3 text-sm font-semibold text-stone-700">
                  결재대기
                </th>
                <th className="border border-stone-200 px-4 py-3 text-sm font-semibold text-stone-700">
                  결재중
                </th>
                <th className="border border-stone-200 px-4 py-3 text-sm font-semibold text-stone-700">
                  결재완료
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border border-stone-200 px-4 py-4">
                  <input
                    type="checkbox"
                    checked={["PND", "APR", "CMP"].includes(
                      approval?.approvalStatus?.statusCode
                    )}
                    disabled
                    className="h-5 w-5 rounded border-stone-300 text-amber-600 focus:ring-amber-500"
                  />
                </td>
                <td className="border border-stone-200 px-4 py-4">
                  <input
                    type="checkbox"
                    checked={["APR", "CMP"].includes(
                      approval?.approvalStatus?.statusCode
                    )}
                    disabled
                    className="h-5 w-5 rounded border-stone-300 text-blue-600 focus:ring-blue-500"
                  />
                </td>
                <td className="border border-stone-200 px-4 py-4">
                  <input
                    type="checkbox"
                    checked={["CMP"].includes(
                      approval?.approvalStatus?.statusCode
                    )}
                    disabled
                    className="h-5 w-5 rounded border-stone-300 text-green-600 focus:ring-green-500"
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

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
              name="num"
              value={approval?.num}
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
              value={approval?.writer?.empName}
              disabled
              className="w-full rounded-lg border border-stone-300 bg-stone-100 px-3 py-2 text-sm text-stone-700"
            />
          </div>

          {/* 제목 */}
          <div className="flex items-center gap-4">
            <label className="w-28 shrink-0 text-sm text-stone-600">제목</label>
            <input
              type="text"
              value={approval.title}
              placeholder="제목을 입력하세요"
              disabled
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm placeholder-stone-400 focus:border-stone-500 focus:outline-none"
            />
          </div>

          {/* 내용 */}
          <div className="flex items-start gap-4">
            <label className="w-28 shrink-0 text-sm text-stone-600 leading-7">
              내용
            </label>
            <textarea
              value={approval?.content}
              placeholder="내용을 입력하세요"
              rows={6}
              disabled
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm placeholder-stone-400 focus:border-stone-500 focus:outline-none"
            ></textarea>
          </div>

          {/* 버튼 */}
          <div className="mt-2 flex justify-end gap-2">
            <button
              onClick={handleCancel}
              className="rounded-lg border border-stone-300 px-4 py-2 text-sm hover:bg-stone-50"
            >
              취소
            </button>
            <button
              onClick={handleRej}
              className="rounded-lg bg-blue-900 px-4 py-2 text-sm text-white hover:opacity-90"
            >
              반려
            </button>
            <button
              onClick={handleAppr}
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
              {history.map((h) => (
                <HistoryRow key={h.hisNum} history={h} />
              ))}
              {/* <tr className="border-t border-stone-200">
                <td className="px-4 py-3 text-sm">1</td>
                <td className="px-4 py-3 text-sm">김철수</td>
                <td className="px-4 py-3 text-sm">사원</td>
                <td className="px-4 py-3 text-sm">
                  <span className="rounded-md bg-stone-100 px-2 py-1 text-xs text-stone-700 ring-1 ring-stone-200">
                    임시저장
                  </span>
                </td>
              </tr>

              <tr className="border-t border-stone-200">
                <td className="px-4 py-3 text-sm">2</td>
                <td className="px-4 py-3 text-sm">김철수</td>
                <td className="px-4 py-3 text-sm">사원</td>
                <td className="px-4 py-3 text-sm">
                  <span className="rounded-md bg-amber-50 px-2 py-1 text-xs text-amber-700 ring-1 ring-amber-200">
                    결재대기
                  </span>
                </td>
              </tr>

              <tr className="border-t border-stone-200">
                <td className="px-4 py-3 text-sm">3</td>
                <td className="px-4 py-3 text-sm">장미라</td>
                <td className="px-4 py-3 text-sm">과장</td>
                <td className="px-4 py-3 text-sm">
                  <span className="rounded-md bg-blue-50 px-2 py-1 text-xs text-blue-700 ring-1 ring-blue-200">
                    결재중
                  </span>
                </td>
              </tr>

              <tr className="border-t border-stone-200">
                <td className="px-4 py-3 text-sm">4</td>
                <td className="px-4 py-3 text-sm">서동욱</td>
                <td className="px-4 py-3 text-sm">부장</td>
                <td className="px-4 py-3 text-sm">
                  <span className="rounded-md bg-rose-50 px-2 py-1 text-xs text-rose-700 ring-1 ring-rose-200">
                    반려
                  </span>
                </td>
              </tr>

              <tr className="border-t border-stone-200">
                <td className="px-4 py-3 text-sm">5</td>
                <td className="px-4 py-3 text-sm">김철수</td>
                <td className="px-4 py-3 text-sm">사원</td>
                <td className="px-4 py-3 text-sm">
                  <span className="rounded-md bg-amber-50 px-2 py-1 text-xs text-amber-700 ring-1 ring-amber-200">
                    결재대기
                  </span>
                </td>
              </tr>

              <tr className="border-t border-stone-200">
                <td className="px-4 py-3 text-sm">6</td>
                <td className="px-4 py-3 text-sm">한소영</td>
                <td className="px-4 py-3 text-sm">과장</td>
                <td className="px-4 py-3 text-sm">
                  <span className="rounded-md bg-amber-50 px-2 py-1 text-xs text-amber-700 ring-1 ring-amber-200">
                    결재대기
                  </span>
                </td>
              </tr>

              <tr className="border-t border-stone-200">
                <td className="px-4 py-3 text-sm">7</td>
                <td className="px-4 py-3 text-sm">서동욱</td>
                <td className="px-4 py-3 text-sm">부장</td>
                <td className="px-4 py-3 text-sm">
                  <span className="rounded-md bg-emerald-50 px-2 py-1 text-xs text-emerald-700 ring-1 ring-emerald-200">
                    결재완료
                  </span>
                </td>
              </tr> */}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
