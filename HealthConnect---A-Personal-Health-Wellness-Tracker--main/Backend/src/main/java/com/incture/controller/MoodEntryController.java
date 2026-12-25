package com.incture.controller;

import com.incture.dto.MoodEntryRequest;
import com.incture.entity.MoodEntry;
import com.incture.entity.User;
import com.incture.repository.UserRepository;
import com.incture.service.MoodEntryService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/mood")
public class MoodEntryController {

    private final MoodEntryService moodEntryService;
    private final UserRepository userRepository;

    public MoodEntryController(MoodEntryService moodEntryService, UserRepository userRepository) {
        this.moodEntryService = moodEntryService;
        this.userRepository = userRepository;
    }

    private User getCurrentUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    @PostMapping
    public MoodEntry addMoodEntry(@AuthenticationPrincipal(expression = "username") String email,
                                   @jakarta.validation.Valid @RequestBody MoodEntryRequest request) {
        User user = getCurrentUser(email);
        return moodEntryService.addMoodEntry(user, request);
    }

    @GetMapping
    public List<MoodEntry> getAllMoodEntries(@AuthenticationPrincipal(expression = "username") String email) {
        User user = getCurrentUser(email);
        return moodEntryService.getAllMoodEntries(user);
    }

    @GetMapping("/byDate")
    public List<MoodEntry> getMoodEntriesByDate(@AuthenticationPrincipal(expression = "username") String email,
                                                 @RequestParam("date") String date) {
        User user = getCurrentUser(email);
        LocalDate localDate = LocalDate.parse(date);
        return moodEntryService.getMoodEntriesByDate(user, localDate);
    }

    @GetMapping("/{id}")
    public MoodEntry getMoodEntryById(@AuthenticationPrincipal(expression = "username") String email, @PathVariable Long id) {
        User user = getCurrentUser(email);
        MoodEntry entry = moodEntryService.getMoodEntryById(id)
                .orElseThrow(() -> new RuntimeException("Mood Entry not found"));

        if (!entry.getUser().getId().equals(user.getId())) {
            throw new org.springframework.security.access.AccessDeniedException("Access denied");
        }
        return entry;
    }

    @PutMapping("/{id}")
    public MoodEntry updateMoodEntry(@AuthenticationPrincipal(expression = "username") String email,
                                     @PathVariable Long id,
                                     @jakarta.validation.Valid @RequestBody MoodEntryRequest request) {
        User user = getCurrentUser(email);
        return moodEntryService.updateMoodEntry(id, user, request);
    }

    @DeleteMapping("/{id}")
    public String deleteMoodEntry(@AuthenticationPrincipal(expression = "username") String email, @PathVariable Long id) {
        User user = getCurrentUser(email);
        moodEntryService.deleteMoodEntry(id, user);
        return "Mood Entry deleted successfully";
    }
}
