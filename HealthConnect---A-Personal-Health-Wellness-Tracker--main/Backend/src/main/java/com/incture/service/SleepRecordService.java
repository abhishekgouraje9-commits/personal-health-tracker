package com.incture.service;

import com.incture.dto.SleepRecordRequest;
import com.incture.entity.SleepRecord;
import com.incture.entity.User;
import com.incture.repository.SleepRecordRepository;
import com.incture.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

@Service
@org.springframework.transaction.annotation.Transactional
public class SleepRecordService {

    private final SleepRecordRepository repository;
    private final UserRepository userRepository; // Needed to save Level/EXP updates

    public SleepRecordService(SleepRecordRepository repository, UserRepository userRepository) {
        this.repository = repository;
        this.userRepository = userRepository;
    }

    public SleepRecord create(User user, SleepRecordRequest request) {
        SleepRecord record = new SleepRecord();
        record.setUser(user);
        record.setSleepDate(request.getSleepDate());
        record.setSleepStartTime(request.getSleepStartTime());
        record.setSleepEndTime(request.getSleepEndTime());
        record.setQualityRating(request.getQualityRating());
        record.setNotes(request.getNotes());

        double sleepHours = calculateSleepHours(request.getSleepStartTime(), request.getSleepEndTime());
        record.setSleepHours(sleepHours);

        SleepRecord savedRecord = repository.save(record);

        // ✅ SYSTEM TRIGGER: Grant EXP for successful recovery
        grantRecoveryExp(user, sleepHours, request.getQualityRating());

        return savedRecord;
    }

    public List<SleepRecord> getAll(User user) {
        return repository.findByUser(user);
    }

    public List<SleepRecord> getByDate(User user, LocalDate date) {
        return repository.findByUserAndSleepDate(user, date);
    }

    public Optional<SleepRecord> getById(Long id) {
        return repository.findById(id);
    }

    public SleepRecord update(Long id, User user, SleepRecordRequest request) {
        SleepRecord record = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Record not found"));

        if (!record.getUser().getId().equals(user.getId())) {
            throw new org.springframework.security.access.AccessDeniedException("Access denied");
        }

        record.setSleepDate(request.getSleepDate());
        record.setSleepStartTime(request.getSleepStartTime());
        record.setSleepEndTime(request.getSleepEndTime());
        record.setQualityRating(request.getQualityRating());
        record.setNotes(request.getNotes());

        double sleepHours = calculateSleepHours(request.getSleepStartTime(), request.getSleepEndTime());
        record.setSleepHours(sleepHours);

        return repository.save(record);
    }

    public void delete(Long id, User user) {
        SleepRecord record = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Record not found"));

        if (!record.getUser().getId().equals(user.getId())) {
            throw new org.springframework.security.access.AccessDeniedException("Access denied");
        }

        repository.delete(record);
    }

    /**
     * SYSTEM ENGINE: Grant EXP and handle Level Ups
     */
    private void grantRecoveryExp(User user, double hours, int quality) {
        // Recovery EXP Formula: Hours (base) + Quality (bonus)
        // Example: 8 hours sleep + Quality 5 = 80 + 75 = 155 EXP
        int gainedExp = (int) ((hours * 10) + (quality * 15));
        
        int currentExp = user.getExp();
        int currentLevel = user.getLevel();
        int nextLevelThreshold = currentLevel * 500; // Requirement grows with level

        int updatedExp = currentExp + gainedExp;

        if (updatedExp >= nextLevelThreshold) {
            user.setLevel(currentLevel + 1);
            user.setExp(updatedExp - nextLevelThreshold); // Overflow EXP
            // System Notification logic could go here
        } else {
            user.setExp(updatedExp);
        }

        userRepository.save(user);
    }

    private double calculateSleepHours(LocalTime start, LocalTime end) {
        if (start == null || end == null) {
            throw new IllegalArgumentException("Time parameters missing.");
        }

        Duration duration;
        if (end.equals(start)) {
            return 0.0;
        } else if (end.isBefore(start)) {
            // Handles cross-midnight sleep
            duration = Duration.between(start, LocalTime.MAX)
                    .plus(Duration.between(LocalTime.MIN, end))
                    .plusSeconds(1); 
        } else {
            duration = Duration.between(start, end);
        }

        double hours = duration.toMinutes() / 60.0;
        return Math.round(hours * 100.0) / 100.0;
    }
}