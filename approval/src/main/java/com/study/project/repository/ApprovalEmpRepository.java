package com.study.project.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.study.project.entity.ApprovalEmp;

public interface ApprovalEmpRepository extends JpaRepository<ApprovalEmp, String>{
	Optional<ApprovalEmp> findByUserIdAndUserPw(String userId, String userPw);

	Optional<ApprovalEmp> findByUserId(String userId);
}
