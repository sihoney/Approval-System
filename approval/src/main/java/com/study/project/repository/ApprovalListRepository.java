package com.study.project.repository;

import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.study.project.entity.ApprovalList;

public interface ApprovalListRepository extends JpaRepository<ApprovalList, Integer>{
	// 사원 및 대리  : 내가 작성한 글 이외 다른 글은 노출X	
	Page<ApprovalList> findAllByWriterUserId(String writerId, Pageable pageable);
	
	Optional<ApprovalList> findTopByOrderByNumDesc();
	
	// 부장 : 내가 작성한 글, 결재중으로 올라온 문서, 결재완료된 모든 문서, 부장급에서 반려시킨 문서
	// (**다른 부장이 처리한 문서도 노출O)	
	@Query("""
			SELECT li
			FROM ApprovalList li
			JOIN li.writer emWriter
			JOIN li.approver emApprover
			WHERE li.writer.userId = :writerId
			   OR li.approvalStatus.statusCode IN ('APR', 'CMP')
			   OR (li.approvalStatus.statusCode = 'REJ' AND emApprover.position.positionCd = 'pm')
			""")
	Page<ApprovalList> findDocumentsForPM(@Param("writerId") String writerId, Pageable pageable);
	
	// 과장 : 내가 작성한 글 + 결재대기 올라온 문서() + 내가 결재 처리한 문서만 노출
	// (**다른 과장이 처리한 문서(반려 혹은 결재중) 노출 X)	
	@Query("""
			SELECT li
			FROM ApprovalList li
			JOIN FETCH li.writer w
			JOIN FETCH li.approver a
			WHERE li.writer.userId = :userId
			   OR (li.approvalStatus.statusCode = 'PND')
			   OR (li.approver.userId = :userId)
			""")
	Page<ApprovalList> findDocumentsForPL(@Param("userId") String userId, Pageable pageable);
}
