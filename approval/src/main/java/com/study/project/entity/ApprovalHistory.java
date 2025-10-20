package com.study.project.entity;

import java.time.LocalDate;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

@Entity
@Table(name = "approval_history")
@Getter
@Setter
@ToString
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ApprovalHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "his_num")
    private Integer hisNum; // 기본키, auto_increment

//    @ManyToOne(fetch = FetchType.LAZY)
    @ManyToOne
    @JoinColumn(name = "approval_num") // approval_list 테이블 참조 (FK)
    private ApprovalList approvalList;

    @Column(name = "his_reg_date")
    private LocalDate hisRegDate; // 등록일

//    @ManyToOne(fetch = FetchType.LAZY)
    @ManyToOne
    @JoinColumn(name = "position_cd") // positions 테이블 참조 (FK)
    private Position position;

//    @ManyToOne(fetch = FetchType.LAZY)
    @ManyToOne
    @JoinColumn(name = "status_code") // approval_status 테이블 참조 (FK)
    private ApprovalStatus approvalStatus;
    
    @ManyToOne
    @JoinColumn(name = "proc_id", referencedColumnName = "user_id") // approval_emp 테이블 참조 (FK)
    private ApprovalEmp processor; // 처리자 ID
}
