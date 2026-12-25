package com.incture.service;

import com.incture.dto.MoodEntryRequest;
import com.incture.entity.MoodEntry;
import com.incture.entity.User;
import com.incture.repository.MoodEntryRepository;
import com.incture.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
@org.springframework.transaction.annotation.Transactional
public class MoodEntryService {

    private final MoodEntryRepository repository;
    private final UserRepository userRepository; // Added to handle Level/EXP updates

    public MoodEntryService(MoodEntryRepository repository, UserRepository userRepository) {
        this.repository = repository;
        this.userRepository = userRepository;
    }

    public MoodEntry addMoodEntry(User user, MoodEntryRequest request) {
        MoodEntry entry = new MoodEntry();
        entry.setUser(user);
        entry.setEntryDate(request.getEntryDate());
        entry.setMoodRating(request.getMoodRating());
        entry.setNotes(request.getNotes());
        
        MoodEntry savedEntry = repository.save(entry);

        // ✅ SYSTEM TRIGGER: Grant EXP for Mental Sync
        grantMentalSyncExp(user, request.getMoodRating());

        return savedEntry;
    }

    public List<MoodEntry> getAllMoodEntries(User user) {
        return repository.findByUser(user);
    }

    public List<MoodEntry> getMoodEntriesByDate(User user, LocalDate date) {
        return repository.findByUserAndEntryDate(user, date);
    }

    public Optional<MoodEntry> getMoodEntryById(Long id) {
        return repository.findById(id);
    }

    public MoodEntry updateMoodEntry(Long id, User user, MoodEntryRequest request) {
        MoodEntry entry = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("RECORD_NOT_FOUND: Mood log missing."));

        if (!entry.getUser().getId().equals(user.getId())) {
            throw new org.springframework.security.access.AccessDeniedException("Access denied");
        }

        entry.setEntryDate(request.getEntryDate());
        entry.setMoodRating(request.getMoodRating());
        entry.setNotes(request.getNotes());
        return repository.save(entry);
    }

    public void deleteMoodEntry(Long id, User user) {
        MoodEntry entry = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("RECORD_NOT_FOUND"));

        if (!entry.getUser().getId().equals(user.getId())) {
            throw new org.springframework.security.access.AccessDeniedException("Access denied");
        }

        repository.delete(entry);
    }

    /**
     * SYSTEM ENGINE: Mental Stability Experience Logic
     * High mood ratings grant more stability (EXP).
     */
    private void grantMentalSyncExp(User user, int rating) {
        // Formula: Rating * 10 (Max 50 EXP)
        // Logging mood is essential for 'Sense' stat growth
        int gainedExp = rating * 10;
        
        int currentExp = user.getExp();
        int currentLevel = user.getLevel();
        int nextLevelThreshold = currentLevel * 500; // EXP requirement scales

        int updatedExp = currentExp + gainedExp;

        // Check for Level Up
        if (updatedExp >= nextLevelThreshold) {
            user.setLevel(currentLevel + 1);
            user.setExp(updatedExp - nextLevelThreshold); // Carry over overflow
        } else {
            user.setExp(updatedExp);
        }

        userRepository.save(user);
    }
}