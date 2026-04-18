package com.project.CollegeManagement.service.impl;

import com.project.CollegeManagement.entity.User;
import com.project.CollegeManagement.repository.*;
import com.project.CollegeManagement.service.IUserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;

import java.util.List;
import java.util.Optional;

@Service
public class UserService implements IUserService
{
    @Autowired
    private IUserRepository repository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private IAttendanceRepository attendanceRepository;

    @Autowired
    private IBacklogRepository backlogRepository;

    @Autowired
    private IAssignmentSubmissionRepository assignmentSubmissionRepository;

    @Autowired
    private ILeaveRepository leaveRepository;

    @Autowired
    private IFeedbackRepository feedbackRepository;

    @Autowired
    private INotificationRepository notificationRepository;

    @Autowired
    private IResultRepository resultRepository;

    @Autowired
    private IAssignmentRepository assignmentRepository;

    @Autowired
    private ITimetableRepository timetableRepository;

    @Autowired
    private IAcademyRepository academyRepository;

    @PersistenceContext
    private EntityManager entityManager;

    @Override
    public void insertAdminUser()
    {
        if (repository.findByEmail("admin@example.com").isEmpty()) {
            User adminUser = User.builder()
                    .name("Admin")
                    .email("admin@example.com")
                    .password(passwordEncoder.encode("Admin@123!"))
                    .role("Admin")
                    .mobileNumber("9087213456")
                    .address("Admin Address")
                    .image("user.jpg")
                    .department("Head")
                    .build();
            repository.save(adminUser);
        }
    }

    @Override
    public void updateUser(User user) {
        repository.save(user);
    }

    @Override
    @Transactional
    public void deleteUserById(Long id) {
        // Delete all linked records first to avoid FK constraint violations
        try { entityManager.createNativeQuery("DELETE FROM timetable_students WHERE student_id = :id").setParameter("id", id).executeUpdate(); } catch (Exception ignored) {}
        try { attendanceRepository.deleteAll(attendanceRepository.findByStudentId(id)); } catch (Exception ignored) {}
        try { backlogRepository.deleteAll(backlogRepository.findByStudentId(id)); } catch (Exception ignored) {}
        try { leaveRepository.deleteAll(leaveRepository.findByStudentId(id)); } catch (Exception ignored) {}
        try { notificationRepository.deleteAll(notificationRepository.findByUserId(id)); } catch (Exception ignored) {}
        try { assignmentSubmissionRepository.deleteAll(assignmentSubmissionRepository.findByStudentId(id)); } catch (Exception ignored) {}
        try { feedbackRepository.deleteAll(feedbackRepository.findByStudentId(id)); } catch (Exception ignored) {}
        try { resultRepository.deleteAll(resultRepository.findByStudentId(id)); } catch (Exception ignored) {}
        try { assignmentRepository.deleteAll(assignmentRepository.findByTeacherId(id)); } catch (Exception ignored) {}
        try { timetableRepository.deleteAll(timetableRepository.findByTeacherId(id)); } catch (Exception ignored) {}
        try { academyRepository.deleteAll(academyRepository.findByInstructorId(id)); } catch (Exception ignored) {}
        repository.deleteById(id);
    }

    @Override
    public List<User> getAllUsers() {
        return repository.findAll();
    }

    @Override
    public User getUserById(Long userId) {
        return repository.findById(userId).orElse(null);
    }

    @Override
    public Optional<User> findByEmail(String email) {
        return repository.findByEmail(email);
    }

    @Override
    public List<User> getStudentsByIds(List<Long> studentIds) {
        return repository.findAllById(studentIds);
    }
}
