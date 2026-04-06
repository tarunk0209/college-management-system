package com.project.CollegeManagement.repository;

import com.project.CollegeManagement.entity.Result;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface IResultRepository extends JpaRepository<Result, Long> {
    List<Result> findByStudentId(Long studentId);
    List<Result> findByStudentIdAndSemester(Long studentId, String semester);
    List<Result> findBySemesterAndAcademicYear(String semester, String academicYear);
}
