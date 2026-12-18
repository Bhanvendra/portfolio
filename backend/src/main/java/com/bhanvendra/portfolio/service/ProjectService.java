package com.bhanvendra.portfolio.service;

import com.bhanvendra.portfolio.dto.ProjectResponse;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class ProjectService {
    private static final List<ProjectResponse> PROJECTS = List.of(
            new ProjectResponse(
                    "claims-overhaul",
                    "Claims API Latency Overhaul",
                    "Vitraya Technologies · Q3 2025",
                    "systems",
                    "Production Systems",
                    "26s → 940ms",
                    100,
                    3,
                    "Eliminated full-table scans across 4.8M+ claim ledger rows using composite MySQL indexes and Redis @Cacheable layers.",
                    List.of("Java", "Spring Boot", "Redis", "MySQL"),
                    List.of("Spring Controller", "Redis Cache (96.4% Hit)", "Composite Index", "MySQL 8.0"),
                    List.of(
                            "Reduced p95 endpoint response time from 26,140 ms to 940 ms (96% faster).",
                            "Designed composite indexes verified with EXPLAIN ANALYZE.",
                            "Implemented deterministic cache eviction with 300s TTL."),
                    "#demo",
                    "Jump to Trace Demo"),
            new ProjectResponse(
                    "cryotrack-ledger",
                    "CryoTrack Cold-Chain Ledger",
                    "CryoTrack · May 2026 – Present",
                    "systems",
                    "Production Systems",
                    "Current Role",
                    95,
                    6,
                    "Real-time cold-chain shipment tracking with Hyperledger Fabric chaincode for immutable custody and excursion audit trails.",
                    List.of("Java", "Hyperledger Fabric", "JavaScript"),
                    List.of("Telemetry Client", "JWT / OAuth 2.0 Gateway", "Java Service", "Hyperledger Fabric"),
                    List.of(
                            "Authored Hyperledger Fabric chaincode for asset creation, checkpoint logging, and liability transfer.",
                            "Secured partner REST APIs with JWT and OAuth 2.0.",
                            "Built shipment-tracking features in Java and JavaScript."),
                    "#experience",
                    "View in Roadway"),
            new ProjectResponse(
                    "claims-data-pipeline",
                    "Claims Data Pipeline (Kafka → Airflow)",
                    "github.com/Bhanvendra/claims-data-pipeline",
                    "systems",
                    "Production Systems",
                    "DLQ + Marts",
                    92,
                    7,
                    "End-to-end streaming & batch data pipeline for health-insurance claim events: Kafka ingestion, dead-letter validation, SQL marts, and Airflow DAGs.",
                    List.of("Python", "Kafka", "PostgreSQL", "Airflow"),
                    List.of("Kafka (claims.events)", "Idempotent Consumer + DLQ", "Airflow DAG", "PostgreSQL Marts"),
                    List.of(
                            "Keyed Kafka events by claim_id with ON CONFLICT (event_id) DO NOTHING.",
                            "Routed invalid rows to raw.claim_events_dlq and modeled raw → staging → marts.",
                            "Unit-tested with pytest and DuckDB."),
                    "https://github.com/Bhanvendra/claims-data-pipeline",
                    "View on GitHub"),
            new ProjectResponse(
                    "claims-kafka-mesh",
                    "Health Claims Microservices & Kafka",
                    "Vitraya Technologies · Star Health, Niva Bupa & ABHI",
                    "backend",
                    "Backend & APIs",
                    "100+ REST APIs",
                    90,
                    4,
                    "High-volume claims adjudication services with OTP login, JWT, RBAC, SSO (Spring Security), and Kafka event streams.",
                    List.of("Java", "Spring Boot", "Kafka", "MySQL"),
                    List.of("SSO / OTP Auth", "Spring Boot APIs", "Kafka Event Bus", "MySQL Ledger"),
                    List.of(
                            "Built and maintained 100+ REST APIs and Spring Boot microservices with JUnit tests and CI/CD.",
                            "Contributed to Kafka producers, consumers, and topics.",
                            "Implemented OTP login, JWT, RBAC, and SSO for a hospital portal."),
                    "#experience",
                    "View in Roadway"),
            new ProjectResponse(
                    "load-tester-suite",
                    "API Load Tester",
                    "github.com/Bhanvendra/Load_Tester",
                    "tooling",
                    "Benchmarks & Tools",
                    "Python · Django · React",
                    85,
                    2,
                    "Web application to create, configure, and execute reusable test cases for API load testing and latency regression checks.",
                    List.of("Python", "Django", "React"),
                    List.of("React Test Builder", "Django API Runner", "Target Endpoint", "Latency Report"),
                    List.of(
                            "Built a React frontend to author and parameterize API load test suites.",
                            "Implemented Django backend runners to dispatch concurrent traffic.",
                            "Source available at github.com/Bhanvendra/Load_Tester."),
                    "https://github.com/Bhanvendra/Load_Tester",
                    "View on GitHub"),
            new ProjectResponse(
                    "mock-insurer-sandbox",
                    "Mock Insurer Simulator",
                    "github.com/Bhanvendra/mock-insurer",
                    "tooling",
                    "Benchmarks & Tools",
                    "Java · Spring Boot",
                    80,
                    1,
                    "Simulates external insurer APIs for end-to-end health claims workflow testing, contract validation, and fault reproduction.",
                    List.of("Java", "Spring Boot"),
                    List.of("Claims Service", "Mock Insurer API", "Contract Rules", "Webhook Response"),
                    List.of(
                            "Built with Java and Spring Boot to mirror real-world insurer endpoints.",
                            "Enabled isolated integration testing without external payer dependencies.",
                            "Source available at github.com/Bhanvendra/mock-insurer."),
                    "https://github.com/Bhanvendra/mock-insurer",
                    "View on GitHub"),
            new ProjectResponse(
                    "fastapi-observability",
                    "FastAPI LLM Engines & ELK RCA",
                    "Vitraya Technologies · 2025 – 2026",
                    "backend",
                    "Backend & APIs",
                    "100+ Incidents RCA",
                    75,
                    5,
                    "Contributed to APIs and testing of 4 in-house FastAPI/LLM engines, plus root-cause analysis across 100+ production incidents.",
                    List.of("Python", "FastAPI", "ELK / Grafana"),
                    List.of("FastAPI / LLM Engine", "ELK Log Pipeline", "Prometheus Scrape", "Grafana Alerts"),
                    List.of(
                            "Contributed to APIs and testing for four in-house FastAPI/LLM engines.",
                            "Analyzed logs and metrics from 100+ production incidents using ELK, Prometheus, and Grafana.",
                            "Improved service reliability with structured root-cause analysis."),
                    "#experience",
                    "View in Roadway"));

    public List<ProjectResponse> findAll() {
        return PROJECTS;
    }
}
