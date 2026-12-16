package com.bhanvendra.portfolio.service;

import com.bhanvendra.portfolio.dto.ProjectResponse;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class ProjectService {
    public List<ProjectResponse> findAll() {
        return List.of(
                new ProjectResponse("Load Tester", "Create and generate API test cases.", "Python, Django, React, MySQL", "https://github.com/bhanvendra/Load_Tester"),
                new ProjectResponse("Mock Insurer", "Stands in for insurer APIs during testing.", "Java, Spring Boot", "https://github.com/bhanvendra/mock-insurer"));
    }
}
