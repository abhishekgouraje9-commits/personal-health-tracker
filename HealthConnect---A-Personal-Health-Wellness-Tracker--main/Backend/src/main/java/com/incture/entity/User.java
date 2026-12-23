package com.incture.entity;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.util.List;

@JsonIgnoreProperties({"password","dailyActivities","sleepRecords","moodEntries","waterIntakes","dailyProgresses"})
@Entity
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String password;

    private int age;
    private double height;
    private double weight;
    private String gender;

    // === LEVELING SYSTEM FIELDS ===
    private int level = 1; // Default starting level
    private int exp = 0;   // Default starting experience

    // === One-to-Many Relationships ===

    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<DailyActivity> dailyActivities;

    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<SleepRecord> sleepRecords;

    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<MoodEntry> moodEntries;

    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<WaterIntake> waterIntakes;

    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<DailyProgress> dailyProgresses;

    // === Constructors ===

    public User() {}

    public User(String name, String email, String password, int age, double height, double weight, String gender) {
        this.name = name;
        this.email = email;
        this.password = password;
        this.age = age;
        this.height = height;
        this.weight = weight;
        this.gender = gender;
        this.level = 1; // Explicitly ensure starting at Lvl 1
        this.exp = 0;   // Explicitly ensure starting at 0 Exp
    }

    // === Getters and Setters ===

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public int getAge() { return age; }
    public void setAge(int age) { this.age = age; }

    public double getHeight() { return height; }
    public void setHeight(double height) { this.height = height; }

    public double getWeight() { return weight; }
    public void setWeight(double weight) { this.weight = weight; }

    public String getGender() { return gender; }
    public void setGender(String gender) { this.gender = gender; }

    // ✅ Leveling Getters & Setters
    public int getLevel() { return level; }
    public void setLevel(int level) { this.level = level; }

    public int getExp() { return exp; }
    public void setExp(int exp) { this.exp = exp; }

    public List<DailyActivity> getDailyActivities() { return dailyActivities; }
    public void setDailyActivities(List<DailyActivity> dailyActivities) {
        this.dailyActivities = dailyActivities;
    }

    public List<SleepRecord> getSleepRecords() { return sleepRecords; }
    public void setSleepRecords(List<SleepRecord> sleepRecords) {
        this.sleepRecords = sleepRecords;
    }

    public List<MoodEntry> getMoodEntries() { return moodEntries; }
    public void setMoodEntries(List<MoodEntry> moodEntries) {
        this.moodEntries = moodEntries;
    }

    public List<WaterIntake> getWaterIntakes() { return waterIntakes; }
    public void setWaterIntakes(List<WaterIntake> waterIntakes) {
        this.waterIntakes = waterIntakes;
    }

    public List<DailyProgress> getDailyProgresses() { return dailyProgresses; }
    public void setDailyProgresses(List<DailyProgress> dailyProgresses) {
        this.dailyProgresses = dailyProgresses;
    }

    @Override
    public String toString() {
        return "User{" +
               "id=" + id +
               ", name='" + name + '\'' +
               ", email='" + email + '\'' +
               ", level=" + level +
               ", exp=" + exp +
               ", age=" + age +
               ", gender='" + gender + '\'' +
               '}';
    }
}