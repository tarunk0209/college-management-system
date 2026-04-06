package com.project.CollegeManagement.repository;

import com.project.CollegeManagement.entity.LeaveApplication;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ILeaveRepository extends JpaRepository<LeaveApplication,Long>
{
    List<LeaveApplication> findByStudentId(Long studentId);
}
