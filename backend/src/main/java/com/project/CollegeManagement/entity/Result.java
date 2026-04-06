package com.project.CollegeManagement.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Result {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String subjectName;
    private String subjectCode;
    private Integer marksObtained;
    private Integer totalMarks;
    private String grade;
    private String semester;
    private String academicYear;
    private String status; // Pass / Fail
    private LocalDate publishedDate;

    @ManyToOne
    @JoinColumn(name = "student_id")
    private User student;

    @ManyToOne
    @JoinColumn(name = "published_by")
    private User publishedBy;
}
