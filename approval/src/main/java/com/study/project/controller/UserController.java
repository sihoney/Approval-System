package com.study.project.controller;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import com.study.project.dto.LoginRequest;
import com.study.project.entity.ApprovalEmp;
import com.study.project.repository.ApprovalEmpRepository;

@RestController
public class UserController {

	private final ApprovalEmpRepository empRepository;
	
	public UserController(ApprovalEmpRepository empRepository) {
		this.empRepository = empRepository;
	}
	
	@PostMapping("/login")
	public Map<String, Object> login(@RequestBody LoginRequest request) {
		Map<String, Object> result = new HashMap<>();

		Optional<ApprovalEmp> empOpt = empRepository.findByUserIdAndUserPw(
				request.getUsername(), 
				request.getPassword()
		);
		
		if(empOpt.isPresent()) {
			result.put("status", "success");
			result.put("user", empOpt.get());
		} else {
			result.put("status", "fail");
			result.put("message", "아이디 또는 비밀번호 불일치");
		}
		
		return result;
	}
}
