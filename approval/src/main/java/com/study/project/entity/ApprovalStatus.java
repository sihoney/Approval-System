package com.study.project.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@ToString
@Entity
@Table(name = "approval_status")
public class ApprovalStatus {

    @Id
    @Column(name = "status_code", length = 3, nullable = false)
    private String statusCode;

    @Column(name = "status_name", length = 20, nullable = false)
    private String statusName;
}
