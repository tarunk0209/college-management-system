package com.project.CollegeManagement.repository;

import com.project.CollegeManagement.entity.Academy;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface IAcademyRepository extends JpaRepository<Academy,Long>
{
    List<Academy> findByInstructorId(Long instructorId);
}
