package com.incture.dto;

import jakarta.validation.constraints.*;

public class RegisterRequest {

    @NotBlank @Size(max=100)
    private String name;
    @NotBlank @Email @Size(max=254)
    private String email;
    @NotBlank @Size(min=8,max=72)
    private String password;
    @Min(1) @Max(125)
    private int age;
    @Positive @Max(120)
    private double height;
    @Positive @Max(1000)
    private double weight;

    // ✅ Added gender
    @NotBlank @Size(max=32)
    private String gender;

    public RegisterRequest() {}

    public RegisterRequest(String name, String email, String password,
                           int age, double height, double weight, String gender) {
        this.name = name;
        this.email = email;
        this.password = password;
        this.age = age;
        this.height = height;
        this.weight = weight;
        this.gender = gender;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public int getAge() {
        return age;
    }

    public void setAge(int age) {
        this.age = age;
    }

    public double getHeight() {
        return height;
    }

    public void setHeight(double height) {
        this.height = height;
    }

    public double getWeight() {
        return weight;
    }

    public void setWeight(double weight) {
        this.weight = weight;
    }

    // ✅ Getter & Setter for gender
    public String getGender() {
        return gender;
    }

    public void setGender(String gender) {
        this.gender = gender;
    }
}