package com.incture.controller;

import com.incture.dto.ProfileUpdate;
import com.incture.entity.User;
import com.incture.repository.UserRepository;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/user")
public class UserController {

    private final UserRepository userRepository;

    public UserController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @GetMapping("/me")
    public User getCurrentUser(@AuthenticationPrincipal(expression = "username") String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found with email: " + email));
    }

    @PutMapping("/me")
    public String updateCurrentUser(@AuthenticationPrincipal(expression = "username") String email,
                                    @jakarta.validation.Valid @RequestBody ProfileUpdate updated) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found with email: " + email));

        user.setName(updated.name());
        user.setAge(updated.age());
        user.setHeight(updated.height());
        user.setWeight(updated.weight());

        userRepository.save(user);
        return "User updated successfully!";
    }
}