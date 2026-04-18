package com.project.CollegeManagement.repository;

import com.project.CollegeManagement.entity.HostelRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface IHostelRequestRepository extends JpaRepository<HostelRequest, Long> {
    List<HostelRequest> findByStudentId(Long studentId);
    List<HostelRequest> findByStatus(String status);
    List<HostelRequest> findByStudentIdAndStatus(Long studentId, String status);
}
