package com.study.project.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.study.project.entity.ApprovalHistory;

public interface ApprovalHistoryRepository extends JpaRepository<ApprovalHistory, Integer>{
	List<ApprovalHistory> findByApprovalList_NumOrderByHisRegDateDesc(Integer num);
}
