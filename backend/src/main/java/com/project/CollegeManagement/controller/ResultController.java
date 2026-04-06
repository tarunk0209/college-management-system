package com.project.CollegeManagement.controller;

import com.project.CollegeManagement.entity.Result;
import com.project.CollegeManagement.entity.User;
import com.project.CollegeManagement.repository.IResultRepository;
import com.project.CollegeManagement.service.IUserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/college")
public class ResultController {

    @Autowired
    private IResultRepository resultRepository;

    @Autowired
    private IUserService userService;

    // Admin: post result for a student
    @PostMapping("/result/add/{studentId}")
    @PreAuthorize("hasAuthority('Admin')")
    public ResponseEntity<?> addResult(@PathVariable Long studentId, @RequestBody Result result) {
        Map<String, Object> res = new HashMap<>();
        try {
            User student = userService.getUserById(studentId);
            if (student == null) {
                res.put("success", false);
                res.put("msg", "Student not found");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(res);
            }
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            User admin = (User) auth.getPrincipal();
            result.setStudent(student);
            result.setPublishedBy(admin);
            result.setPublishedDate(LocalDate.now());
            // Auto-calculate status
            if (result.getMarksObtained() != null && result.getTotalMarks() != null) {
                double percentage = (result.getMarksObtained() * 100.0) / result.getTotalMarks();
                result.setStatus(percentage >= 40 ? "Pass" : "Fail");
                if (result.getGrade() == null || result.getGrade().isEmpty()) {
                    if (percentage >= 90) result.setGrade("O");
                    else if (percentage >= 80) result.setGrade("A+");
                    else if (percentage >= 70) result.setGrade("A");
                    else if (percentage >= 60) result.setGrade("B+");
                    else if (percentage >= 50) result.setGrade("B");
                    else if (percentage >= 40) result.setGrade("C");
                    else result.setGrade("F");
                }
            }
            resultRepository.save(result);
            res.put("success", true);
            res.put("msg", "Result published successfully");
            return ResponseEntity.status(HttpStatus.CREATED).body(res);
        } catch (Exception e) {
            res.put("success", false);
            res.put("msg", "Failed to add result: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(res);
        }
    }

    // Admin: get all results
    @GetMapping("/result/all")
    @PreAuthorize("hasAuthority('Admin')")
    public ResponseEntity<?> getAllResults() {
        Map<String, Object> res = new HashMap<>();
        try {
            List<Result> results = resultRepository.findAll();
            res.put("success", true);
            res.put("results", results);
            return ResponseEntity.ok(res);
        } catch (Exception e) {
            res.put("success", false);
            res.put("msg", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(res);
        }
    }

    // Admin: get results by student
    @GetMapping("/result/student/{studentId}")
    @PreAuthorize("hasAuthority('Admin')")
    public ResponseEntity<?> getResultsByStudent(@PathVariable Long studentId) {
        Map<String, Object> res = new HashMap<>();
        try {
            List<Result> results = resultRepository.findByStudentId(studentId);
            res.put("success", true);
            res.put("results", results);
            return ResponseEntity.ok(res);
        } catch (Exception e) {
            res.put("success", false);
            res.put("msg", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(res);
        }
    }

    // Student: get own results
    @GetMapping("/result/my")
    public ResponseEntity<?> getMyResults() {
        Map<String, Object> res = new HashMap<>();
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            User student = (User) auth.getPrincipal();
            List<Result> results = resultRepository.findByStudentId(student.getId());
            res.put("success", true);
            res.put("results", results);
            return ResponseEntity.ok(res);
        } catch (Exception e) {
            res.put("success", false);
            res.put("msg", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(res);
        }
    }

    // Admin: delete result
    @DeleteMapping("/result/delete/{id}")
    @PreAuthorize("hasAuthority('Admin')")
    public ResponseEntity<?> deleteResult(@PathVariable Long id) {
        Map<String, Object> res = new HashMap<>();
        try {
            resultRepository.deleteById(id);
            res.put("success", true);
            res.put("msg", "Result deleted");
            return ResponseEntity.ok(res);
        } catch (Exception e) {
            res.put("success", false);
            res.put("msg", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(res);
        }
    }
}
