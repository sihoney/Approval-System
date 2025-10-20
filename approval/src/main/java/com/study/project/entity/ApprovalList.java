package com.study.project.entity;

import java.time.LocalDate;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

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

/*
 * @ManyToOne
 * - 역할: 연관관계의 방향과 종류를 정의(N: 1 관계)
 * - 필수 여부: 필수
 * - 위치: 필드 선언부
 * 
 * @JoinColumn
 * - 역할: 실제 DB에서 '외래키(FK) 컬럼 이름' 지정
 * - 필수 여부: X 선택(기본 이름 규칙 존재)
 * - 위치: @ManyToOne 아래
 * 
 * >> '관계 방향'에 따른 위치 <<
 * - @ManyToOne
 * 		- 어노테이션 위치: N 쪽(자식 테이블)
 * 		- 반대편: 1쪽은 @OneToMany
 * 
 * - @OneToOne
 * 		- 어노테이션 위치: 주인쪽(FK 가지는 쪽)
 * 		- 반대편: 비주인은 mappedBy
 * 
 * - @ManyToMany
 * 		- 어노테이션 위치: 중간 조인테이블로 매핑
 * 		- 반대편: mappedBy 가능
 */

//@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@ToString
@Builder
@Entity
@Table(name = "approval_list")
public class ApprovalList {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY) // num이 AUTO_INCREMENT일 경우
    @Column(name = "num", nullable = false)
    private Integer num;

    /*
     * >> referencedColumnName
     * - JPA는 기본적으로 항상 "대상 엔티티의 PK"를 외래키로 인식
     * - 따라서 다른 컬럼(user_id)을 참조해야 할 때는 반드시 수동으로 알려줘야 합니다
     */
    @ManyToOne
    @JoinColumn(name = "writer_id", referencedColumnName="user_id", nullable = false)
    private ApprovalEmp writer;

    @Column(name = "title", length = 200, nullable = false)
    private String title;

    @Column(name = "content", length = 2000, nullable = false)
    private String content;

    @Column(name = "reg_date", nullable = false)
    private LocalDate regDate;

    @Column(name = "appr_date")
    private LocalDate apprDate;

    @ManyToOne
    @JoinColumn(name = "approver_id", referencedColumnName="user_id")
    private ApprovalEmp approver;

    @ManyToOne
    @JoinColumn(name = "status_code", nullable = false)
    private ApprovalStatus approvalStatus;
}
