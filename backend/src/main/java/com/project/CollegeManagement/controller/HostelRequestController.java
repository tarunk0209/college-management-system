package com.project.CollegeManagement.controller;

import com.project.CollegeManagement.entity.HostelRequest;
import com.project.CollegeManagement.entity.User;
import com.project.CollegeManagement.repository.IHostelRequestRepository;
import com.project.CollegeManagement.service.INotificationService;
import com.project.CollegeManagement.service.IUserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/college/hostel")
public class HostelRequestController {

    @Autowired
    private IHostelRequestRepository hostelRequestRepository;

    @Autowired
    private IUserService userService;

    @Autowired
    private INotificationService notificationService;

    // Student: submit hostel request
    @PostMapping("/request")
    @PreAuthorize("hasAuthority('Student')")
    public ResponseEntity<?> submitRequest(@RequestBody Map<String, String> body) {
        Map<String, Object> res = new HashMap<>();
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            User student = (User) auth.getPrincipal();

            // Check if already has a pending request
            List<HostelRequest> existing = hostelRequestRepository.findByStudentIdAndStatus(student.getId(), "PENDING");
            if (!existing.isEmpty()) {
                res.put("success", false);
                res.put("msg", "You already have a pending hostel request.");
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(res);
            }

            HostelRequest request = HostelRequest.builder()
                    .student(student)
                    .roomType(body.getOrDefault("roomType", "Double"))
                    .reason(body.getOrDefault("reason", ""))
                    .status("PENDING")
                    .appliedAt(LocalDateTime.now())
                    .build();

            hostelRequestRepository.save(request);

            // Notify all admins
            List<User> admins = userService.getAllUsers().stream()
                    .filter(u -> "Admin".equals(u.getRole()))
                    .toList();
            for (User admin : admins) {
                notificationService.sendNotificationToUserId(admin.getId(),
                        "New Hostel Request",
                        student.getName() + " has applied for hostel accommodation (" + request.getRoomType() + " room).");
            }

            res.put("success", true);
            res.put("msg", "Hostel request submitted successfully. Admin will review it.");
            return ResponseEntity.status(HttpStatus.CREATED).body(res);
        } catch (Exception e) {
            res.put("success", false);
            res.put("msg", "Failed to submit request: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(res);
        }
    }

    // Student: get own requests
    @GetMapping("/my-requests")
    @PreAuthorize("hasAuthority('Student')")
    public ResponseEntity<?> getMyRequests() {
        Map<String, Object> res = new HashMap<>();
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            User student = (User) auth.getPrincipal();
            List<HostelRequest> requests = hostelRequestRepository.findByStudentId(student.getId());
            res.put("success", true);
            res.put("requests", requests);
            return ResponseEntity.ok(res);
        } catch (Exception e) {
            res.put("success", false);
            res.put("msg", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(res);
        }
    }

    // Admin: get all requests
    @GetMapping("/all-requests")
    @PreAuthorize("hasAuthority('Admin')")
    public ResponseEntity<?> getAllRequests() {
        Map<String, Object> res = new HashMap<>();
        try {
            List<HostelRequest> requests = hostelRequestRepository.findAll();
            res.put("success", true);
            res.put("requests", requests);
            return ResponseEntity.ok(res);
        } catch (Exception e) {
            res.put("success", false);
            res.put("msg", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(res);
        }
    }

    // Admin: get pending requests
    @GetMapping("/pending")
    @PreAuthorize("hasAuthority('Admin')")
    public ResponseEntity<?> getPendingRequests() {
        Map<String, Object> res = new HashMap<>();
        try {
            List<HostelRequest> requests = hostelRequestRepository.findByStatus("PENDING");
            res.put("success", true);
            res.put("requests", requests);
            return ResponseEntity.ok(res);
        } catch (Exception e) {
            res.put("success", false);
            res.put("msg", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(res);
        }
    }

    // Admin: approve or reject request
    @PutMapping("/review/{requestId}")
    @PreAuthorize("hasAuthority('Admin')")
    public ResponseEntity<?> reviewRequest(
            @PathVariable Long requestId,
            @RequestBody Map<String, String> body) {
        Map<String, Object> res = new HashMap<>();
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            User admin = (User) auth.getPrincipal();

            HostelRequest request = hostelRequestRepository.findById(requestId).orElse(null);
            if (request == null) {
                res.put("success", false);
                res.put("msg", "Request not found");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(res);
            }

            String action = body.getOrDefault("action", "").toUpperCase(); // APPROVED or REJECTED
            if (!action.equals("APPROVED") && !action.equals("REJECTED")) {
                res.put("success", false);
                res.put("msg", "Action must be APPROVED or REJECTED");
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(res);
            }

            request.setStatus(action);
            request.setRemarks(body.getOrDefault("remarks", ""));
            request.setReviewedAt(LocalDateTime.now());
            request.setReviewedBy(admin);
            hostelRequestRepository.save(request);

            // Notify student
            String notifMsg = action.equals("APPROVED")
                    ? "Your hostel request has been APPROVED! " + request.getRemarks()
                    : "Your hostel request has been REJECTED. Reason: " + request.getRemarks();
            notificationService.sendNotificationToUserId(request.getStudent().getId(), "Hostel Request " + action, notifMsg);

            res.put("success", true);
            res.put("msg", "Request " + action.toLowerCase() + " successfully");
            return ResponseEntity.ok(res);
        } catch (Exception e) {
            res.put("success", false);
            res.put("msg", "Failed to review request: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(res);
        }
    }
}
