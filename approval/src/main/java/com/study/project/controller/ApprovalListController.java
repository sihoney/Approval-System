package com.study.project.controller;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.study.project.dto.ApprovalRequest;
import com.study.project.entity.ApprovalEmp;
import com.study.project.entity.ApprovalHistory;
import com.study.project.entity.ApprovalList;
import com.study.project.entity.ApprovalStatus;
import com.study.project.entity.Position;
import com.study.project.repository.ApprovalEmpRepository;
import com.study.project.repository.ApprovalHistoryRepository;
import com.study.project.repository.ApprovalListRepository;
import com.study.project.repository.ApprovalStatusRepository;
import com.study.project.service.ApprovalService;

import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
@RestController
public class ApprovalListController {
	
	private final ApprovalListRepository approvalRepository;
	private final ApprovalEmpRepository empRepository;
	private final ApprovalStatusRepository statusRepository;
    private final ApprovalService approvalService;
    private final ApprovalHistoryRepository historyRepository;
	
//	public ApprovalListController(
//			ApprovalListRepository approvalRepository, 
//			ApprovalEmpRepository empRepository, 
//			ApprovalStatusRepository statusRepository,
//			ApprovalService approvalService,
//			ApprovalHistoryRepository historyRepository) {
//		this.approvalRepository = approvalRepository;
//		this.empRepository = empRepository;
//		this.statusRepository = statusRepository;
//		this.approvalService = approvalService;
//		this.historyRepository = historyRepository;
//	}
	
	@GetMapping("/approvalList")
	public ResponseEntity<Map<String, Object>> getApprovalListByUserId(
			@RequestParam String writerId,
			@RequestParam(defaultValue = "0") int page,
			@RequestParam(defaultValue = "10") int size
		) {
		Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "regDate"));
		
        ApprovalEmp currentUser = empRepository.findByUserId(writerId)
                .orElseThrow(() -> new IllegalArgumentException("사용자 정보가 존재하지 않습니다.")); // 예외 메시지 구체화

        Page<ApprovalList> listPage = approvalService.getDocumentsByPosition(currentUser, pageable);

        Map<String, Object> result = new HashMap<>();
        result.put("status", "success");
        result.put("list", listPage.getContent());
        result.put("currentPage", listPage.getNumber());
        result.put("totalPages", listPage.getTotalPages());
        result.put("totalElements", listPage.getTotalElements());
//        result.put("list", documents);

        return ResponseEntity.ok(result); // ResponseEntity -> HTTP 상태 코드 명확히 표현
	}
	
	@GetMapping("/approvalList/numLatest")
	public Map<String, Object> getNumLatest() {
		Map<String, Object> result = new HashMap<>();
		
		Optional<ApprovalList> approvalLatest = approvalRepository.findTopByOrderByNumDesc();
		
		if(approvalLatest.isPresent()) {
			result.put("status", "success");
			result.put("numLatest", approvalLatest.get().getNum());
		} else {
			result.put("status", "fail");
		}
		
		return result;
	}
	
	@PostMapping("/approvalList")
	public Map<String, Object> saveApproval(
			@RequestBody ApprovalRequest request
		) {
		Map<String, Object> result = new HashMap<>();
		System.out.println(request);		
		
//		1. 작성자 조회
		ApprovalEmp writer = empRepository.findByUserId(request.getWriterId())
		        .orElseThrow(() -> new RuntimeException("작성자 정보가 없습니다."));

//		2. 상태 코드 조회(TMP: 임시저장, PND: 결제요청)
		ApprovalStatus status = statusRepository.findById(request.getStatusCode()) // 예: TMP, PND
		        .orElseThrow(() -> new RuntimeException("결재상태 코드가 없습니다."));
		
//		3. 등록일
		LocalDate now = LocalDate.now();
		
//		4. ApprovalList 저장 (결제 안건)
		ApprovalList saved = approvalRepository.save(
				ApprovalList.builder()
				.writer(writer) 
				.title(request.getTitle())
				.content(request.getContent())
				.regDate(now)
				.approvalStatus(status)
				.build()
		);
		
//		5. 작성자의 직급(Position) 조회
		Position writerPosition = writer.getPosition();
		
//		6. ApprovalHistory 저장
		historyRepository.save(
				ApprovalHistory.builder()
				.approvalList(saved) // 결제 안건
				.hisRegDate(now) // 등록일자
				.approvalStatus(status) // 요청 안건 상태
				.position(writerPosition) // 직급
				.processor(writer) // 처리자 = 작성자
				.build()
		);
		
//		7. 결과 반환
		result.put("status", "success");
		result.put("result", saved);
		return result;
	}
	
	@GetMapping("/approvalList/{num}")
	public Map<String, Object> getDetailPage(@PathVariable Integer num) {
		Map<String, Object> result = new HashMap<>();
		System.out.println(num);
		Optional<ApprovalList> approvalList = approvalRepository.findById(num);
		
		if(approvalList.isPresent()) {
			result.put("status", "success");
			result.put("result", approvalList.get());
		} else {
			result.put("status", "fail");
		}
		
		return result;
	}
	
	@PatchMapping("/approvalList/reject")
	public ResponseEntity<List<ApprovalHistory>> reject(
			@RequestParam Integer approvalNum, // 요청 안건 id
			@RequestParam String processorId // 처리자 id
		) {
		ApprovalList approvalRequest = approvalRepository.findById(approvalNum)
				.orElseThrow(() -> new RuntimeException("결재요청 정보가 없습니다."));
		
//		1. rej status 로 변경
		ApprovalStatus rejectStatus = statusRepository.findById("REJ")
				.orElseThrow(() -> new RuntimeException("반려 상태 엔터티 생성 중 에러 발생"));
		approvalRequest.setApprovalStatus(rejectStatus); 
		approvalRepository.save(approvalRequest);
		
//		2. 히스토리 생성
		ApprovalEmp processor = empRepository.findByUserId(processorId)
				.orElseThrow(() -> new RuntimeException("처리자 정보가 없습니다."));
		
		ApprovalHistory historyRejected = historyRepository.save(
				ApprovalHistory.builder()
				.approvalList(approvalRequest)
				.hisRegDate(LocalDate.now())
				.approvalStatus(approvalRequest.getApprovalStatus())
				.processor(processor)
				.position(processor.getPosition())
				.build()
		);
		
//		3. 히스토리 목록 반환
		return ResponseEntity.ok(historyRepository.findByApprovalList_NumOrderByHisRegDateDesc(approvalNum));
	}
	
	@PatchMapping("approvalList/approve")
	public Map<String, Object> approve() {
		Map<String, Object> result = new HashMap<>();

		ApprovalList saved = approvalRepository.save(null);
		
		result.put("status", "success");
		result.put("result", saved);		
		
		return result;
	}
}
