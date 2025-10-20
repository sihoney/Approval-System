package com.study.project.controller;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import com.study.project.entity.ApprovalEmp;
import com.study.project.repository.ApprovalEmpRepository;

@RestController
public class TestController {

	private final ApprovalEmpRepository empRepository;
	
	public TestController(ApprovalEmpRepository empRepository) {
		this.empRepository = empRepository;
	}	
	
	@GetMapping("/test")
	public List<ApprovalEmp> test() {
		
		List<ApprovalEmp> list = empRepository.findAll();
		
		return list;
	}
	
    @GetMapping("/public/hello")
    public String publicHello() {
        return "Public page - no login needed!";
    }

    @GetMapping("/secure/hello")
    public String secureHello() {
        return "Secure page - you are logged in!";
    }
}
