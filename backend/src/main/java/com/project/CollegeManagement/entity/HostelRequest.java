package com.project.CollegeManagement.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Table(name = "hostel_request")
public class HostelRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "student_id", nullable = false)
    private User student;

    private String roomType;       // Single, Double, Triple
    private String reason;
    private String status;         // PENDING, APPROVED, REJECTED

    private LocalDateTime appliedAt;
    private LocalDateTime reviewedAt;

    private String remarks;        // Admin remarks on approval/rejection

    @ManyToOne
    @JoinColumn(name = "reviewed_by")
    private User reviewedBy;       // Admin who approved/rejected
}
