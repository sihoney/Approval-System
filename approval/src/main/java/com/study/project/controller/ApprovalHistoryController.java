package com.study.project.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.study.project.entity.ApprovalHistory;
import com.study.project.repository.ApprovalHistoryRepository;

@RestController
public class ApprovalHistoryController {

	private final ApprovalHistoryRepository historyRepository;
	
	public ApprovalHistoryController(ApprovalHistoryRepository historyRepository) {
		this.historyRepository = historyRepository;
	}
	
	@GetMapping("/historyAll")
	public ResponseEntity<List<ApprovalHistory>> getHistoryAll() {
		List<ApprovalHistory> all = historyRepository.findAll();
		
//		프록시 객체를 제외하고 반환
//		List<ApprovalHistoryDTO> dtoList = historyList.stream()
//			    .map(h -> new ApprovalHistoryDTO(
//			        h.getId(),
//			        h.getApproverId(),
//			        h.getStatus(),
//			        h.getApprovalList().getTitle()
//			    ))
//			    .toList();
//			return dtoList;
		
		return ResponseEntity.ok(all);
	}
	
	@GetMapping("/history")
	public ResponseEntity<List<ApprovalHistory>> getHistory(
			@RequestParam Integer approvalNum) {
		System.out.println("approvalNum: " + approvalNum);
		
		return ResponseEntity.ok(historyRepository.findByApprovalList_NumOrderByHisRegDateDesc(approvalNum));
	}
}
