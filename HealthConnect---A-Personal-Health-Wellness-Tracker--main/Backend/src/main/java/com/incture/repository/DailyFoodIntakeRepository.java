package com.incture.repository;

import com.incture.entity.DailyFoodIntake;
import com.incture.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface DailyFoodIntakeRepository extends JpaRepository<DailyFoodIntake, Long> {

    // Get all food records of a user
    List<DailyFoodIntake> findByUser(User user);

    // Get food record for a specific date
    List<DailyFoodIntake> findByUserAndIntakeDate(User user, LocalDate intakeDate);
}