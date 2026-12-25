package com.incture.service;

import com.incture.dto.DailyProgressRequest;
import com.incture.dto.WeeklyProgressResponse;
import com.incture.entity.DailyProgress;
import com.incture.entity.User;
import com.incture.repository.DailyProgressRepository;
import com.incture.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
@org.springframework.transaction.annotation.Transactional
public class DailyProgressService {

    @Autowired
    private DailyProgressRepository repository; // Ensure this name matches throughout the file

    @Autowired
    private UserRepository userRepository;

    /**
     * FIX: This method is required by your Controller's GET @RequestMapping("/progress")
     */
    public List<DailyProgress> getProgress(String email, LocalDate start, LocalDate end) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("SYSTEM_ERROR: Hunter not found."));

        return repository.findByUserAndDateBetween(user, start, end);
    }

    public void saveOrUpdateProgress(String email, DailyProgressRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Check if an entry already exists for this date to prevent duplicate quests
        Optional<DailyProgress> existing = repository.findByUserAndDate(user, request.getDate());

        DailyProgress progress = existing.orElse(new DailyProgress());
        
        progress.setUser(user);
        progress.setDate(request.getDate());
        progress.setStepsTaken(request.getStepsTaken());
        progress.setTargetSteps(request.getTargetSteps());
        progress.setCaloriesBurned(request.getCaloriesBurned());
        progress.setOutOfCaloriesBurned(request.getOutOfCaloriesBurned());
        progress.setSpendWorkoutTime(request.getSpendWorkoutTime());
        progress.setOutOfWorkoutTime(request.getOutOfWorkoutTime());

        repository.save(progress);
        
        // SYSTEM LOGIC: Calculate EXP based on completion percentages
        calculateExpGain(user, progress);
    }

    public DailyProgress getProgressForDate(String email, LocalDate date) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return repository.findByUserAndDate(user, date)
                .orElseGet(() -> {
                    // Return a "Zero-State" object so the Frontend HUD still renders
                    DailyProgress empty = new DailyProgress();
                    empty.setDate(date);
                    empty.setTargetSteps(10000); 
                    empty.setOutOfCaloriesBurned(2000);
                    empty.setOutOfWorkoutTime(60);
                    empty.setStepsTaken(0);
                    empty.setCaloriesBurned(0);
                    empty.setSpendWorkoutTime(0);
                    return empty;
                });
    }

    public WeeklyProgressResponse getWeeklyProgressSummary(String email, LocalDate start, LocalDate end) {
        User user = userRepository.findByEmail(email).orElseThrow(() ->
                new RuntimeException("User not found with email: " + email));

        List<DailyProgress> weekData = repository.findByUserAndDateBetween(user, start, end);

        int totalCalories = 0, totalSteps = 0, totalWorkout = 0;
        for (DailyProgress d : weekData) {
            totalCalories += d.getCaloriesBurned();
            totalSteps += d.getStepsTaken();
            totalWorkout += d.getSpendWorkoutTime();
        }

        WeeklyProgressResponse response = new WeeklyProgressResponse();
        response.setCaloriesBurned(totalCalories);
        response.setStepsTaken(totalSteps);
        response.setSpendWorkoutTimeMinutes(totalWorkout);

        return response;
    }

    /**
     * Leveling Engine: Calculates EXP and levels up the user.
     * Maps habit completion to System Growth.
     */
    private void calculateExpGain(User user, DailyProgress progress) {
        // Calculate progress ratios
        double stepRatio = (double) progress.getStepsTaken() / progress.getTargetSteps();
        double calRatio = (double) progress.getCaloriesBurned() / progress.getOutOfCaloriesBurned();
        double workRatio = (double) progress.getSpendWorkoutTime() / progress.getOutOfWorkoutTime();

        // 500 EXP max per day: 100 for Steps, 150 for Calories, 250 for Workout
        int gainedExp = (int) ((stepRatio * 100) + (calRatio * 150) + (workRatio * 250));
        
        // Cap the gain per submission to avoid exploits
        gainedExp = Math.min(gainedExp, 500);

        // Update User State (Assuming fields 'exp' and 'level' exist in User entity)
        int newExp = user.getExp() + gainedExp;
        int currentLevel = user.getLevel();
        int expThreshold = currentLevel * 1000; // Requirement increases with level

        if (newExp >= expThreshold) {
            user.setLevel(currentLevel + 1);
            user.setExp(newExp - expThreshold); // Carry over leftover EXP
        } else {
            user.setExp(newExp);
        }

        userRepository.save(user);
    }
}