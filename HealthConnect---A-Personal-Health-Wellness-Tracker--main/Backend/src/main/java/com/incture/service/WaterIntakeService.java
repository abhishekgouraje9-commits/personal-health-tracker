package com.incture.service;

import com.incture.dto.WaterIntakeRequest;
import com.incture.entity.WaterIntake;
import com.incture.entity.User;
import com.incture.repository.WaterIntakeRepository;
import com.incture.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
@org.springframework.transaction.annotation.Transactional
public class WaterIntakeService {

    private final WaterIntakeRepository repository;
    private final UserRepository userRepository;

    public WaterIntakeService(WaterIntakeRepository repository, UserRepository userRepository) {
        this.repository = repository;
        this.userRepository = userRepository;
    }

    public WaterIntake addWaterIntake(User user, WaterIntakeRequest request) {
        WaterIntake intake = new WaterIntake();
        intake.setIntakeDate(request.getIntakeDate());
        intake.setAmountInLiters(request.getAmountInLiters());
        intake.setUser(user);
        
        WaterIntake savedIntake = repository.save(intake);

        // ✅ SYSTEM TRIGGER: Grant EXP for Hydration Quest
        grantHydrationExp(user, request.getAmountInLiters());

        return savedIntake;
    }

    public List<WaterIntake> getAll(User user) {
        return repository.findByUser(user);
    }

    public List<WaterIntake> getByDate(User user, LocalDate date) {
        return repository.findByUserAndIntakeDate(user, date);
    }

    public Optional<WaterIntake> getById(Long id) {
        return repository.findById(id);
    }

    public WaterIntake updateWaterIntake(Long id, User user, WaterIntakeRequest request) {
        WaterIntake intake = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("RECORD_NOT_FOUND: Water intake log missing."));

        if (!intake.getUser().getId().equals(user.getId())) {
            throw new org.springframework.security.access.AccessDeniedException("Access denied");
        }

        intake.setIntakeDate(request.getIntakeDate());
        intake.setAmountInLiters(request.getAmountInLiters());

        return repository.save(intake);
    }

    public void deleteWaterIntake(Long id, User user) {
        WaterIntake intake = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("RECORD_NOT_FOUND"));

        if (!intake.getUser().getId().equals(user.getId())) {
            throw new org.springframework.security.access.AccessDeniedException("Access denied");
        }

        repository.delete(intake);
    }

    /**
     * SYSTEM ENGINE: Mana (Water) Recovery Experience Logic
     */
    private void grantHydrationExp(User user, double liters) {
        // Formula: 25 EXP per Liter. 
        // A standard 2L goal grants 50 EXP.
        int gainedExp = (int) (liters * 25);
        
        int currentExp = user.getExp();
        int currentLevel = user.getLevel();
        int nextLevelThreshold = currentLevel * 500; // EXP required scales with Level

        int updatedExp = currentExp + gainedExp;

        // Check for Level Up
        if (updatedExp >= nextLevelThreshold) {
            user.setLevel(currentLevel + 1);
            user.setExp(updatedExp - nextLevelThreshold); // Carry over leftover EXP
        } else {
            user.setExp(updatedExp);
        }

        userRepository.save(user);
    }
}