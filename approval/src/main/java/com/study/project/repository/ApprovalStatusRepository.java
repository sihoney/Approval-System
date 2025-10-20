package com.study.project.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.study.project.entity.ApprovalStatus;

public interface ApprovalStatusRepository extends JpaRepository<ApprovalStatus, String>{

}
