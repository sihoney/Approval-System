package com.study.project.service;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import com.study.project.entity.ApprovalEmp;
import com.study.project.entity.ApprovalList;
import com.study.project.repository.ApprovalListRepository;

@Service
public class ApprovalService {

    private final ApprovalListRepository approvalRepository;

    public ApprovalService(ApprovalListRepository approvalRepository) {
        this.approvalRepository = approvalRepository;
    }

    public Page<ApprovalList> getDocumentsByPosition(ApprovalEmp currentUser, Pageable pageable) {
        String positionCode = currentUser.getPosition().getPositionCd();
        String writerId = currentUser.getUserId();

        return switch (positionCode) {
            case "pm" -> approvalRepository.findDocumentsForPM(writerId, pageable);

            case "pl" -> approvalRepository.findDocumentsForPL(writerId, pageable);

            case "aa", "pg" -> approvalRepository.findAllByWriterUserId(writerId, pageable);

            default -> throw new IllegalArgumentException("유효하지 않은 직급 코드입니다: " + positionCode);
        };
    }
}

