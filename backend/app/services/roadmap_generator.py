from typing import Dict, Any, List, Optional
import json
import logging
from pathlib import Path
from app.core.llm import llm_service

logger = logging.getLogger("jobfit.roadmap")

# Curated Certification Database
CERTIFICATION_DB = {
    "aws": {"name": "AWS Certified Solutions Architect Associate", "provider": "Amazon Web Services", "duration": "3-4 months", "link": "https://aws.amazon.com/certification/"},
    "azure": {"name": "AZ-900 Microsoft Azure Fundamentals", "provider": "Microsoft", "duration": "2-3 months", "link": "https://learn.microsoft.com/en-us/certifications/azure-fundamentals/"},
    "gcp": {"name": "Google Cloud Professional Cloud Architect", "provider": "Google Cloud", "duration": "4-5 months", "link": "https://cloud.google.com/certification"},
    "kubernetes": {"name": "Certified Kubernetes Administrator (CKA)", "provider": "Linux Foundation / CNCF", "duration": "3-4 months", "link": "https://www.cncf.io/certification/cka/"},
    "docker": {"name": "Docker Certified Associate (DCA)", "provider": "Mirantis / Docker", "duration": "2-3 months", "link": "https://training.mirantis.com/certification/dca-certification-exam/"},
    "machine learning": {"name": "Google Professional Machine Learning Engineer", "provider": "Google Cloud", "duration": "4-6 months", "link": "https://cloud.google.com/certification/machine-learning-engineer"},
    "deep learning": {"name": "Deep Learning Specialization", "provider": "DeepLearning.AI / Coursera", "duration": "3-4 months", "link": "https://www.coursera.org/specializations/deep-learning"},
    "data science": {"name": "IBM Data Science Professional Certificate", "provider": "IBM / Coursera", "duration": "4-5 months", "link": "https://www.coursera.org/professional-certificates/ibm-data-science"},
    "data engineer": {"name": "Databricks Certified Data Engineer Associate", "provider": "Databricks", "duration": "3-4 months", "link": "https://www.databricks.com/learn/certification"},
    "cybersecurity": {"name": "CompTIA Security+ (SY0-701)", "provider": "CompTIA", "duration": "3-4 months", "link": "https://www.comptia.org/certifications/security"},
    "ethical hacking": {"name": "Certified Ethical Hacker (CEH)", "provider": "EC-Council", "duration": "4-5 months", "link": "https://www.eccouncil.org/programs/certified-ethical-hacker-ceh/"},
    "devops": {"name": "AWS Certified DevOps Engineer - Professional", "provider": "Amazon Web Services", "duration": "4-6 months", "link": "https://aws.amazon.com/certification/certified-devops-engineer-professional/"},
    "frontend": {"name": "Meta Front-End Developer Professional Certificate", "provider": "Meta / Coursera", "duration": "4-5 months", "link": "https://www.coursera.org/professional-certificates/meta-front-end-developer"},
    "backend": {"name": "Meta Back-End Developer Professional Certificate", "provider": "Meta / Coursera", "duration": "4-5 months", "link": "https://www.coursera.org/professional-certificates/meta-back-end-developer"},
    "full stack": {"name": "Full Stack Web Development with React Specialization", "provider": "Coursera / HKUST", "duration": "4-5 months", "link": "https://www.coursera.org/specializations/full-stack-react"},
    "product": {"name": "Product Management Certificate", "provider": "Product School", "duration": "2-3 months", "link": "https://productschool.com/product-management-certification"},
    "project management": {"name": "Google Project Management Professional Certificate", "provider": "Google / Coursera", "duration": "3-5 months", "link": "https://grow.google/certificates/project-management/"},
    "scrum": {"name": "Certified ScrumMaster (CSM)", "provider": "Scrum Alliance", "duration": "1-2 months", "link": "https://www.scrumalliance.org/get-certified/scrum-master-track/certified-scrummaster"},
    "system design": {"name": "Software Design and Architecture Specialization", "provider": "University of Alberta / Coursera", "duration": "3-4 months", "link": "https://www.coursera.org/specializations/software-design-architecture"},
    "default": {"name": "AWS Certified Cloud Practitioner", "provider": "Amazon Web Services", "duration": "2 months", "link": "https://aws.amazon.com/certification/certified-cloud-practitioner/"},
}

# Domain Curriculum Blueprints for Smart Fallback (Full 24-week progression per domain)
DOMAIN_CURRICULUM = {
    "data_science": {
        "skills": [
            "Python Core & Scientific Computing Environment",
            "SQL Masterclass & Complex Aggregations",
            "Exploratory Data Analysis with Pandas & NumPy",
            "Data Visualization & Storytelling (Matplotlib / Seaborn)",
            "Probability, Statistics & Hypothesis Testing",
            "Data Cleaning & Automated Preprocessing Pipelines",
            "Supervised Machine Learning: Regression Models",
            "Supervised Machine Learning: Classification & Ensembles",
            "Feature Engineering, Selection & Dimensionality Reduction",
            "Model Evaluation, Cross-Validation & Hyperparameter Tuning",
            "Unsupervised Learning: Clustering & Anomaly Detection",
            "Time Series Analysis & Forecasting (ARIMA / Prophet)",
            "Introduction to Deep Learning with PyTorch",
            "Computer Vision & Convolutional Neural Networks (CNNs)",
            "Natural Language Processing & Text Embeddings",
            "Transformer Architectures & LLM Basics",
            "Retrieval-Augmented Generation (RAG) for Tabular & Text Data",
            "Big Data Processing with Apache Spark & PySpark",
            "Data Warehousing & Query Optimization (Snowflake / BigQuery)",
            "Model Serving & API Deployment with FastAPI & Docker",
            "Cloud ML Platforms (AWS SageMaker / GCP Vertex AI)",
            "MLOps, Experiment Tracking (MLflow) & Automated Pipelines",
            "Data Science Capstone: End-to-End Enterprise Solution",
            "Portfolio Polish, System Design & Technical Mock Interviews",
        ],
        "certs": ["data science", "machine learning", "deep learning", "gcp"],
        "projects": [
            {"name": "End-to-End Customer Churn Prediction System", "tech": ["Python", "Scikit-Learn", "FastAPI", "Docker", "Streamlit"], "difficulty": "Intermediate", "duration": "3 weeks", "description": "Productionized classification pipeline predicting churn with live inference dashboard and SHAP interpretability."},
            {"name": "LLM-Powered Financial Document QA Agent", "tech": ["LangChain", "OpenAI", "ChromaDB", "FastAPI"], "difficulty": "Advanced", "duration": "4 weeks", "description": "RAG-based search engine with semantic embeddings and multi-document synthesis."},
            {"name": "Real-time Sales Forecasting Engine", "tech": ["Prophet", "LightGBM", "pandas", "Plotly"], "difficulty": "Beginner", "duration": "2 weeks", "description": "Interactive time-series dashboard tracking demand fluctuations and anomaly detection."},
        ]
    },
    "ai_ml": {
        "skills": [
            "Mathematical Foundations: Linear Algebra & Multivariate Calculus",
            "Python Performance Optimization & Vectorized Computations",
            "PyTorch Fundamentals, Tensors & Autograd",
            "Deep Neural Networks & Backpropagation from Scratch",
            "Optimization Algorithms, Loss Functions & Regularization",
            "Convolutional Architectures (ResNet, EfficientNet) & Vision Transformers",
            "Object Detection & Segmentation (YOLO, Mask R-CNN)",
            "Sequence Modeling, RNNs & Attention Mechanisms",
            "Transformer Architecture Deep Dive & Tokenization",
            "Self-Supervised Learning & Contrastive Pretraining",
            "Large Language Models (LLMs) & Prompt Engineering",
            "Instruction Fine-Tuning & Parameter-Efficient Fine-Tuning (LoRA / QLoRA)",
            "Vector Databases (Milvus / Pinecone / ChromaDB) & Semantic Search",
            "Advanced RAG: Hybrid Search, Re-ranking & Context Compression",
            "Multi-Modal Models (CLIP, Vision-Language Models)",
            "Model Quantization, Pruning & Inference Acceleration (ONNX, TensorRT)",
            "AI Agent Frameworks & Tool Use (LangGraph, CrewAI)",
            "Distributed Training Across Multiple GPUs (DeepSpeed / FSDP)",
            "MLOps: Model Registry, Data Versioning (DVC) & CI/CD",
            "Continuous Monitoring, Drift Detection & AI Guardrails",
            "AI Safety, Red-Teaming & Responsible AI Practices",
            "Cloud AI Infrastructure Deployment (AWS SageMaker / GCP Vertex)",
            "Production-Grade AI Capstone System Architecture",
            "AI Portfolio Publication, Whitepaper Review & System Design Interviews",
        ],
        "certs": ["machine learning", "deep learning", "gcp", "aws"],
        "projects": [
            {"name": "Multi-Modal AI Search & Recommendation Engine", "tech": ["PyTorch", "CLIP", "FastAPI", "Qdrant", "React"], "difficulty": "Advanced", "duration": "4 weeks", "description": "Cross-modal similarity engine searching images and text simultaneously with sub-100ms latency."},
            {"name": "Domain-Specific LLM Assistant with RAG", "tech": ["LangChain", "FastAPI", "Milvus", "Docker"], "difficulty": "Intermediate", "duration": "3 weeks", "description": "Enterprise-ready AI assistant indexing custom knowledge bases with citation generation."},
            {"name": "Automated Defect Detection Vision Pipeline", "tech": ["YOLOv8", "OpenCV", "Flask", "Docker"], "difficulty": "Intermediate", "duration": "2 weeks", "description": "Real-time object detection model deployed in containerized environment with performance monitoring."},
        ]
    },
    "cybersecurity": {
        "skills": [
            "Network Fundamentals, TCP/IP, DNS & Subnetting",
            "Packet Capture & Deep Protocol Analysis with Wireshark",
            "Linux System Administration & Hardening for SecOps",
            "Windows Security, Active Directory & Group Policies",
            "Vulnerability Assessment & Network Scanning (Nmap, Nessus)",
            "Identity & Access Management (IAM) & Zero Trust Principles",
            "Web Application Security & OWASP Top 10 Vulnerabilities",
            "Cross-Site Scripting (XSS), CSRF & SQL Injection Defense",
            "Penetration Testing Methodology & Metasploit Framework",
            "Cryptography, Public Key Infrastructure (PKI) & TLS/SSL",
            "Security Information & Event Management (SIEM - Splunk / ELK)",
            "Endpoint Detection & Response (EDR) & Threat Hunting",
            "Cloud Security Architecture (AWS Security Hub, IAM, VPC Security)",
            "Container & Kubernetes Security (Trivy, Falco, RBAC)",
            "Incident Response Lifecycle, Playbooks & Evidence Collection",
            "Digital Forensics & Memory Analysis (Volatility / Autopsy)",
            "Malware Analysis Basics & Reverse Engineering Fundamentals",
            "DevSecOps: SAST, DAST & Automated Pipeline Scanning",
            "Threat Intelligence & MITRE ATT&CK Framework Mapping",
            "Compliance Frameworks (SOC 2, ISO 27001, NIST CSF, GDPR)",
            "Security Automation with Python & Bash Scripting",
            "Red Team vs. Blue Team War Games & Simulation Drills",
            "Enterprise Security Architecture Capstone & Audit Defense",
            "Security Portfolio Showcase, Bug Bounty & Practical Interview Prep",
        ],
        "certs": ["cybersecurity", "ethical hacking", "aws", "azure"],
        "projects": [
            {"name": "Automated Vulnerability Scanner & Report Generator", "tech": ["Python", "Nmap", "FastAPI", "SQLite"], "difficulty": "Intermediate", "duration": "3 weeks", "description": "Automated security tool checking common CVEs, open ports, and generating remediation summaries."},
            {"name": "SOC Log Monitoring & Alerting Pipeline with ELK", "tech": ["Elasticsearch", "Logstash", "Kibana", "Suricata"], "difficulty": "Advanced", "duration": "4 weeks", "description": "Centralized SIEM platform simulating brute force detection and firewall alerting."},
            {"name": "Web Application Security Audit Testbed", "tech": ["Docker", "OWASP Juice Shop", "Burp Suite"], "difficulty": "Beginner", "duration": "2 weeks", "description": "Documented penetration test against vulnerable web services with remediation proof."},
        ]
    },
    "devops": {
        "skills": [
            "Linux Kernel & Advanced Shell Scripting (Bash)",
            "Git Mastery: Advanced Branching, Rebase & Trunk-Based Development",
            "Containerization Fundamentals with Docker & Multi-Stage Builds",
            "Docker Compose & Local Multi-Service Development",
            "Container Orchestration: Kubernetes Core Concepts & Pod Lifecycle",
            "Kubernetes Networking, Services, Ingress & TLS Management",
            "ConfigMaps, Secrets, Storage & Persistent Volumes in K8s",
            "Helm Package Manager & Kustomize Deployment Templates",
            "Infrastructure as Code (IaC) with Terraform Fundamentals",
            "Advanced Terraform Modules, State Management & Terragrunt",
            "Continuous Integration (CI) with GitHub Actions & GitLab CI",
            "Automated Testing, Code Quality Gates & Artifact Registries",
            "Continuous Delivery (CD) & Progressive Rollouts (Blue/Green, Canary)",
            "GitOps Workflows with ArgoCD / Flux",
            "Cloud Infrastructure (AWS VPC, EC2, IAM, EKS / GCP GKE)",
            "Configuration Management with Ansible Automation",
            "Monitoring & Metrics Collection with Prometheus & Exporters",
            "Custom Dashboarding & Alerting with Grafana & Alertmanager",
            "Centralized Log Aggregation (Fluentd, Loki, ELK Stack)",
            "Distributed Tracing & APM (OpenTelemetry, Jaeger)",
            "Site Reliability Engineering (SRE), Error Budgets & SLA/SLO/SLI",
            "Chaos Engineering, Disaster Recovery & High Availability Testing",
            "Enterprise Multi-Cloud Infrastructure Capstone Deployment",
            "DevOps Portfolio Presentation, Architecture Review & Technical Interviews",
        ],
        "certs": ["kubernetes", "devops", "aws", "docker"],
        "projects": [
            {"name": "Zero-Downtime Microservices GitOps Pipeline", "tech": ["Kubernetes", "ArgoCD", "Helm", "GitHub Actions", "AWS EKS"], "difficulty": "Advanced", "duration": "4 weeks", "description": "End-to-end continuous deployment with automated canary releases and rollback triggers."},
            {"name": "Production Multi-Region Cloud Infrastructure with Terraform", "tech": ["Terraform", "AWS VPC", "ECS", "RDS", "ALB"], "difficulty": "Advanced", "duration": "3 weeks", "description": "Modular IaC setup provisioning secure multi-AZ VPC, bastion hosts, and autoscaling application clusters."},
            {"name": "Full Observability Stack with Prometheus & Grafana", "tech": ["Prometheus", "Grafana", "Docker Compose", "AlertManager"], "difficulty": "Intermediate", "duration": "2 weeks", "description": "Real-time metrics scraping and custom Slack notification alerting for microservices health."},
        ]
    },
    "frontend": {
        "skills": [
            "Modern JavaScript (ES6+), Event Loop & Asynchronous Control",
            "TypeScript Typing System, Generics & Advanced Utility Types",
            "Modern HTML5 Semantics, Responsive Design & CSS Grid/Flexbox",
            "Tailwind CSS, Design Tokens & Component Styling Architecture",
            "React Core: Hooks, Component Lifecycle & Custom Hooks",
            "Advanced State Management (Redux Toolkit, Zustand, Jotai)",
            "Client-Side Routing & Multi-Page Layout Architectures",
            "Server-Side Rendering (SSR) & Static Site Generation with Next.js",
            "Next.js App Router, Server Actions & Streaming Components",
            "REST & GraphQL API Integration, React Query & SWR Caching",
            "Forms, Validation & User Input Security (React Hook Form, Zod)",
            "UI Component Libraries & Design Systems (Radix, shadcn/ui)",
            "Web Performance Optimization & Core Web Vitals (LCP, FID, CLS)",
            "Animations & Micro-interactions (Framer Motion, CSS Transitions)",
            "Web Accessibility (WCAG 2.1 AA Compliance) & Screen Readers",
            "Unit & Component Testing with Vitest, Jest & React Testing Library",
            "End-to-End (E2E) Browser Testing with Playwright & Cypress",
            "Authentication, OAuth Flows, JWT Storage & Protected Routes",
            "Real-Time Applications with WebSockets & Server-Sent Events",
            "Progressive Web Apps (PWA), Service Workers & Offline Caching",
            "Micro-Frontends, Module Federation & Monorepo Tooling (Turborepo)",
            "Internationalization (i18n), Localization & SEO Optimization",
            "Production SaaS Frontend Capstone Application",
            "Frontend Portfolio Polish, Lighthouse 100 Score & Coding Interviews",
        ],
        "certs": ["frontend", "react", "full stack"],
        "projects": [
            {"name": "Collaborative SaaS Dashboard with Real-Time Updates", "tech": ["Next.js", "TypeScript", "Tailwind CSS", "Zustand", "WebSockets"], "difficulty": "Advanced", "duration": "3 weeks", "description": "High-performance enterprise analytics dashboard featuring dark mode, charts, and live multi-user sync."},
            {"name": "Interactive E-Commerce Store with Checkout & Filters", "tech": ["React", "Stripe API", "Redux Toolkit", "Tailwind CSS"], "difficulty": "Intermediate", "duration": "2 weeks", "description": "Modern online store featuring faceted search, shopping cart persistence, and secure payment processing."},
            {"name": "Developer Portfolio & Technical Blog with CMS", "tech": ["React", "MDX", "Tailwind CSS", "Framer Motion"], "difficulty": "Beginner", "duration": "1 week", "description": "Responsive personal brand site with 99+ Lighthouse performance scores and dynamic animations."},
        ]
    },
    "backend": {
        "skills": [
            "Modern Backend Language Core (Python FastAPI / Node.js Express / Go)",
            "RESTful API Design Standards, HTTP Verbs & Status Code Conventions",
            "Relational Database Modeling & Normalization (PostgreSQL)",
            "Advanced SQL Queries, Indexes, Execution Plans & Performance Tuning",
            "ORMs, Data Mappings & Database Migration Tooling (SQLAlchemy / Prisma / Alembic)",
            "Authentication, Password Hashing, JWT Tokens & OAuth2 / OpenID Connect",
            "Role-Based Access Control (RBAC) & Multi-Tenant Security",
            "Input Validation, Serialization & Schema Definition (Pydantic / Zod)",
            "NoSQL Databases & Document Stores (MongoDB, DynamoDB)",
            "High-Speed In-Memory Caching & Session Stores (Redis)",
            "Asynchronous Background Tasks & Job Queues (Celery / BullMQ)",
            "Message Brokers & Event-Driven Architecture (RabbitMQ / Apache Kafka)",
            "Containerization with Docker & Multi-Container Docker Compose",
            "Microservices Architecture Patterns & Inter-Service Communication (gRPC)",
            "API Rate Limiting, Throttling & DDoS Mitigation Strategies",
            "Automated Backend Testing (Pytest / Jest, Mocking, TDD)",
            "API Documentation & Spec Generation (OpenAPI, Swagger, Postman)",
            "Logging, Metrics & Health Checks (Structured Logging, Prometheus)",
            "Cloud Storage Integration & File Processing Pipelines (AWS S3)",
            "Database Replication, Connection Pooling & High Availability",
            "System Design Principles: Scalability, Load Balancing & Partitioning",
            "CI/CD Backend Pipelines & Cloud Deployment (Render, AWS ECS, Fly.io)",
            "Enterprise Backend Capstone: Distributed High-Throughput Service",
            "System Design Mock Interviews, API Architecture Review & Portfolio",
        ],
        "certs": ["backend", "aws", "system design", "docker"],
        "projects": [
            {"name": "High-Throughput Distributed Rate Limiter & Caching Layer", "tech": ["FastAPI", "Redis", "PostgreSQL", "Docker"], "difficulty": "Advanced", "duration": "3 weeks", "description": "Scalable API gateway featuring sliding window rate limiting, token buckets, and distributed Redis cache."},
            {"name": "Asynchronous Job Queue & Notification Service", "tech": ["Python", "Celery", "RabbitMQ", "SendGrid", "Docker"], "difficulty": "Intermediate", "duration": "2 weeks", "description": "Background worker handling scheduled batch emails, file conversions, and webhook callbacks."},
            {"name": "Secure Multi-Tenant REST API with RBAC", "tech": ["FastAPI", "SQLAlchemy", "JWT", "PostgreSQL"], "difficulty": "Beginner", "duration": "2 weeks", "description": "Production-ready backend with user roles, password hashing, and granular database permissions."},
        ]
    },
    "product_management": {
        "skills": [
            "Product Fundamentals, Product Lifecycle & Role of the Modern PM",
            "User Research Methodologies, Customer Interviews & Persona Building",
            "Market Analysis, Competitive Intelligence & TAM/SAM/SOM Calculation",
            "Product Requirements Document (PRD) Writing & Epics Breakdown",
            "User Story Mapping, Acceptance Criteria & Backlog Grooming",
            "Agile, Scrum & Kanban Frameworks in Product Teams",
            "Sprint Planning, Velocity Estimation & Retrospectives",
            "Wireframing, UX Principles & Rapid Prototyping with Figma",
            "Product Metrics Frameworks (AARRR, HEART, North Star Metric)",
            "Product Analytics Instrumentation (Mixpanel, Amplitude, PostHog)",
            "Hypothesis-Driven Development & A/B Testing Experimentation",
            "Prioritization Frameworks (RICE, Kano, MoSCoW, Value vs. Effort)",
            "Go-To-Market (GTM) Strategy & Product Launch Planning",
            "Pricing Models, Monetization Strategy & Unit Economics (LTV/CAC)",
            "Technical Literacy for PMs: APIs, Databases & Architecture Basics",
            "Stakeholder Management, Executive Communication & Alignment",
            "Roadmapping Tools & Strategic Roadmapping (Productboard, Jira)",
            "Customer Feedback Loops, Net Promoter Score (NPS) & Retention Analysis",
            "Product-Led Growth (PLG) Strategies & Onboarding Optimization",
            "Cross-Functional Collaboration: Working with Engineering, Design & Sales",
            "Risk Assessment, Compliance & Ethical Product Management",
            "Platform Products vs. Consumer Products: Strategy Deep-Dive",
            "Comprehensive Capstone: End-to-End Product Launch Case Study",
            "Product Case Interviews, Portfolio Pitch Deck & Execution Drills",
        ],
        "certs": ["product", "scrum", "project management"],
        "projects": [
            {"name": "Comprehensive Product Requirements Document (PRD) & Figma Prototype", "tech": ["Figma", "Notion", "Mixpanel", "Jira"], "difficulty": "Intermediate", "duration": "3 weeks", "description": "End-to-end product concept for a fintech feature including user journey maps, wireframes, and KPIs."},
            {"name": "Growth Experimentation Plan & Retention Teardown", "tech": ["Amplitude", "Google Analytics", "Looker Studio"], "difficulty": "Intermediate", "duration": "2 weeks", "description": "Quantitative analysis of onboarding friction with 3 prioritized A/B test hypotheses and metric scorecards."},
            {"name": "Competitive Teardown & Go-To-Market Pitch Deck", "tech": ["Market Research", "Financial Modeling", "Slide Deck"], "difficulty": "Beginner", "duration": "1 week", "description": "Strategic product positioning analysis identifying market gaps and pricing recommendations."},
        ]
    },
    "generic_software": {
        "skills": [
            "Programming Fundamentals, Clean Code & Coding Standards",
            "Data Structures: Arrays, Linked Lists, Hash Tables, Stacks & Queues",
            "Algorithms: Sorting, Searching, Recursion & Big-O Notation",
            "Object-Oriented Programming (OOP) & Design Patterns",
            "Git Workflows, Branching Strategies & Code Reviews",
            "Relational Databases, Normalization & SQL Queries",
            "REST API Development & Client-Server Architecture",
            "Frontend Fundamentals: HTML, Modern CSS & DOM Manipulation",
            "Full-Stack Integration: Connecting Frontend to Backend Services",
            "Authentication, JWT & Security Fundamentals",
            "Unit Testing, Integration Testing & Test-Driven Development (TDD)",
            "Containerization Basics with Docker",
            "CI/CD Pipelines & Automated Builds (GitHub Actions)",
            "Cloud Deployment Fundamentals (AWS / Render / Vercel)",
            "Caching, Redis & Application Performance Optimization",
            "Asynchronous Programming & Concurrency Patterns",
            "System Design Fundamentals: Load Balancing, Horizontal Scaling",
            "Database Optimization: Indexing, Transactions & ACID Properties",
            "Message Queues & Background Processing",
            "API Security, CORS, Rate Limiting & Input Sanitization",
            "Microservices vs. Monoliths Architecture Principles",
            "Observability, Structured Logging & Error Tracking",
            "Full-Stack Production Capstone Project",
            "Technical Interview Preparation: Data Structures & System Design",
        ],
        "certs": ["aws", "system design", "docker", "full stack"],
        "projects": [
            {"name": "Full-Stack Enterprise Task & Resource Management System", "tech": ["React", "FastAPI", "PostgreSQL", "Docker", "JWT"], "difficulty": "Intermediate", "duration": "3 weeks", "description": "Responsive web app featuring role-based dashboards, data visualization, and exportable reports."},
            {"name": "Scalable Microservices E-Commerce API", "tech": ["Docker", "FastAPI", "Redis", "PostgreSQL"], "difficulty": "Advanced", "duration": "4 weeks", "description": "Decoupled backend handling product catalog, inventory tracking, order processing, and payment webhooks."},
            {"name": "Developer Productivity CLI & Automation Tool", "tech": ["Python / Go", "Click", "GitHub API"], "difficulty": "Beginner", "duration": "1 week", "description": "Command-line utility automating git workflows, ticket generation, and repository statistics."},
        ]
    }
}


def _get_domain_for_role(role: str) -> str:
    r = role.lower()
    if any(k in r for k in ["data scientist", "data analyst", "bi analyst", "analytics", "business intelligence", "data engineer"]):
        return "data_science"
    if any(k in r for k in ["machine learning", "deep learning", "ai ", "ai engineer", "nlp", "computer vision", "llm", "genai", "prompt"]):
        return "ai_ml"
    if any(k in r for k in ["security", "cyber", "penetration", "soc", "ethical", "infosec", "threat"]):
        return "cybersecurity"
    if any(k in r for k in ["devops", "sre", "cloud engineer", "infrastructure", "platform engineer", "kubernetes", "site reliability"]):
        return "devops"
    if any(k in r for k in ["frontend", "front-end", "react", "ui developer", "web designer", "vue", "angular"]):
        return "frontend"
    if any(k in r for k in ["backend", "back-end", "api", "node", "django", "fastapi", "golang", "java", "spring"]):
        return "backend"
    if any(k in r for k in ["product manager", "project manager", "scrum master", "technical pm", "business analyst"]):
        return "product_management"
    return "generic_software"


def _build_phase_schedule(total_weeks: int) -> List[str]:
    phases = []
    for w in range(1, total_weeks + 1):
        if w <= max(1, round(total_weeks * 0.25)):
            phases.append("Foundation")
        elif w <= max(2, round(total_weeks * 0.60)):
            phases.append("Core Development")
        elif w <= max(3, round(total_weeks * 0.85)):
            phases.append("Advanced Topics")
        else:
            phases.append("Projects & Polish")
    return phases


def _generate_smart_fallback_roadmap(
    target_role: str,
    weeks: int,
    missing_skills: Optional[List[str]] = None,
    candidate_skills: Optional[List[str]] = None,
) -> Dict[str, Any]:
    """Generates an intelligent, domain-tailored structured roadmap when LLM is offline."""
    domain_key = _get_domain_for_role(target_role)
    domain_data = DOMAIN_CURRICULUM[domain_key]

    # Full domain skills list (24 items)
    base_skills = list(domain_data["skills"])

    # If missing skills provided, inject them strategically into the curriculum
    if missing_skills:
        for idx, s in enumerate(missing_skills[:6]):
            insert_pos = min(len(base_skills), 2 + idx * 3)
            if s not in base_skills:
                base_skills.insert(insert_pos, s)

    # Sample exactly 'weeks' items evenly from the 24-week progression
    if weeks < len(base_skills):
        step = len(base_skills) / weeks
        selected_skills = [base_skills[min(len(base_skills) - 1, int(i * step))] for i in range(weeks)]
    else:
        selected_skills = base_skills[:weeks]

    phases = _build_phase_schedule(weeks)
    weekly_plan = []

    for w in range(1, weeks + 1):
        phase = phases[w - 1]
        primary_skill = selected_skills[w - 1] if w - 1 < len(selected_skills) else f"{target_role} Advanced Mastery Topic {w}"

        if phase == "Foundation":
            difficulty = "Beginner"
            est_hours = 8 + (w % 3)
            goals = [
                f"Master core principles, syntax, and tooling for {primary_skill}",
                f"Set up local development environment and run baseline implementations",
                f"Complete 2 hands-on coding exercises demonstrating practical proficiency",
                f"Review official documentation and architectural standards for {target_role}",
            ]
            resources = [
                f"Official {primary_skill.split(':')[0]} Documentation & Quickstart",
                f"freeCodeCamp / Coursera {primary_skill.split(':')[0]} Guide",
                "Harvard CS50 / MIT OpenCourseWare reference modules",
            ]
        elif phase == "Core Development":
            difficulty = "Intermediate"
            est_hours = 10 + (w % 3)
            goals = [
                f"Build modular services and production patterns using {primary_skill}",
                f"Implement comprehensive error handling, data validation, and unit tests",
                f"Solve 3 real-world technical scenario problems involving {primary_skill}",
                f"Integrate {primary_skill} into a working prototype with persistence/storage",
            ]
            resources = [
                f"Coursera / Udemy {primary_skill.split(':')[0]} Professional Masterclass",
                f"GitHub Awesome curated repositories for {primary_skill.split(':')[0]}",
                "Medium & Substack Engineering Architecture Deep-Dives",
            ]
        elif phase == "Advanced Topics":
            difficulty = "Advanced"
            est_hours = 12 + (w % 3)
            goals = [
                f"Optimize performance, scalability, and memory usage for {primary_skill}",
                f"Implement secure architecture, authentication, and CI/CD validation",
                f"Study production system design patterns and enterprise deployment for {target_role}",
                f"Conduct benchmarking and profile bottlenecks under simulated load",
            ]
            resources = [
                f"System Design Primer & O'Reilly High-Performance Architecture",
                f"Advanced {primary_skill.split(':')[0]} Production Whitepapers & RFCs",
                "Martin Fowler Software Architecture & Cloud Patterns",
            ]
        else: # Projects & Polish
            difficulty = "Advanced"
            est_hours = 14 + (w % 2)
            goals = [
                f"Build and deploy a complete, portfolio-grade capstone project for {target_role}",
                f"Write comprehensive README documentation, architecture diagrams, and test suite",
                f"Publish live demo with continuous deployment (Docker / Cloud hosting)",
                f"Refine resume bullet points and LinkedIn showcase with quantifiable metrics",
            ]
            resources = [
                "GitHub Actions & Cloud Deployment Guides (AWS / Vercel / Render)",
                "Full-Stack Portfolio Showcase & Case Study Best Practices",
                "Technical Interview Preparation & STAR Method Guide",
            ]

        weekly_plan.append({
            "week": w,
            "phase": phase,
            "focus": primary_skill,
            "difficulty": difficulty,
            "estimated_hours": est_hours,
            "goals": goals,
            "resources": resources,
        })

    # Certifications
    certs = []
    for cert_key in domain_data.get("certs", ["default"]):
        cert_info = CERTIFICATION_DB.get(cert_key, CERTIFICATION_DB["default"])
        certs.append({"skill": cert_key.title(), **cert_info})

    # Projects
    projects = domain_data.get("projects", [])

    return {
        "target_role": target_role,
        "total_weeks": weeks,
        "estimated_completion": f"{weeks} weeks ({max(1, weeks // 4)} months)",
        "skill_gaps_addressed": selected_skills[:8],
        "ai_study_strategy": (
            f"Dedicate 70% of weekly time to hands-on implementation and 30% to theory and architecture. "
            f"Commit code to GitHub daily, build incremental features, and deploy live milestones each week to assemble a world-class {target_role} portfolio across this {weeks}-week track."
        ),
        "weekly_plan": weekly_plan,
        "certifications": certs[:4],
        "recommended_projects": projects[:3],
    }


async def generate_learning_roadmap(
    target_role: str = "Software Engineer",
    weeks: int = 12,
    missing_skills: Optional[List[str]] = None,
    candidate_skills: Optional[List[str]] = None,
) -> Dict[str, Any]:
    """Dynamically generates a comprehensive, role-specific learning roadmap using AI with smart fallback."""
    # Normalize inputs
    target_role = target_role.strip() or "Software Engineer"
    if weeks not in [4, 8, 12, 16, 24]:
        weeks = 12

    cand_skills_str = ", ".join(candidate_skills) if candidate_skills else "None specified"
    missing_skills_str = ", ".join(missing_skills) if missing_skills else "Auto-derive core industry skill gaps for this role"

    prompt = f"""
You are an elite Principal Technical Architect and Career Coach.
Create an in-depth, rigorous, personalized week-by-week learning roadmap for a candidate aiming to become a:
TARGET ROLE: {target_role}
TIMELINE: {weeks} WEEKS
CURRENT CANDIDATE SKILLS: {cand_skills_str}
IDENTIFIED SKILL GAPS: {missing_skills_str}

REQUIREMENTS:
1. The roadmap MUST be strictly tailored to {target_role}. Every single week must feature concrete technologies, tools, and practices specific to this exact role (e.g. if Data Scientist: pandas, Scikit-Learn, PyTorch, SQL; if DevOps: Docker, K8s, Terraform, ArgoCD; if Product Manager: PRDs, Agile, Figma, User Research; if Cybersecurity: Wireshark, Nmap, OWASP, Splunk).
2. Exactly {weeks} items in "weekly_plan" (week 1 to week {weeks}).
3. For each week include:
   - "week": integer (1..{weeks})
   - "phase": string ("Foundation" for first 25%, "Core Development" for middle 35%, "Advanced Topics" for next 25%, "Projects & Polish" for final 15%)
   - "focus": specific core technology or concept (e.g. "Week 1: Statistical Foundations & Python EDA")
   - "difficulty": "Beginner" | "Intermediate" | "Advanced"
   - "estimated_hours": integer (6 to 16)
   - "goals": array of 3-4 concrete, actionable learning milestones, coding challenges, or practical exercises
   - "resources": array of 2-3 genuine, high-quality documentation sites, courses, or guides
4. "skill_gaps_addressed": array of 6-10 crucial skills/technologies for this role.
5. "ai_study_strategy": 2-sentence executive study blueprint followed by 3 numbered bullet tips for rapid mastery.
6. "certifications": array of 2-4 industry-recognized certifications for {target_role} with "name", "provider", "duration", "link".
7. "recommended_projects": array of 2-3 portfolio-ready capstone projects for {target_role} with "name", "tech" (array of strings), "difficulty", "duration", and "description".

Respond ONLY with valid, raw JSON (no preamble, no markdown formatting outside JSON) matching the schema:
{{
  "target_role": "{target_role}",
  "total_weeks": {weeks},
  "estimated_completion": "{weeks} weeks ({max(1, weeks // 4)} months)",
  "skill_gaps_addressed": ["skill1", "skill2", ...],
  "ai_study_strategy": "...",
  "weekly_plan": [
    {{
      "week": 1,
      "phase": "Foundation",
      "focus": "...",
      "difficulty": "Beginner",
      "estimated_hours": 10,
      "goals": ["...", "..."],
      "resources": ["...", "..."]
    }}
  ],
  "certifications": [
    {{
      "name": "...",
      "provider": "...",
      "duration": "...",
      "link": "..."
    }}
  ],
  "recommended_projects": [
    {{
      "name": "...",
      "tech": ["...", "..."],
      "difficulty": "Intermediate",
      "duration": "3 weeks",
      "description": "..."
    }}
  ]
}}
"""

    try:
        raw_response = await llm_service.generate_text(
            prompt,
            system_instruction="You are an expert career curriculum architect and technical mentor. Always return valid JSON only."
        )

        clean = raw_response.strip()
        if "```" in clean:
            # Extract content inside markdown fences
            parts = clean.split("```")
            for part in parts:
                p = part.strip()
                if p.startswith("json"):
                    p = p[4:].strip()
                if p.startswith("{") and p.endswith("}"):
                    clean = p
                    break

        # Locate first '{' and last '}'
        start_idx = clean.find("{")
        end_idx = clean.rfind("}")
        if start_idx != -1 and end_idx != -1:
            clean = clean[start_idx:end_idx + 1]

        data = json.loads(clean)
        if "weekly_plan" in data and isinstance(data["weekly_plan"], list) and len(data["weekly_plan"]) > 0:
            # Ensure target_role and total_weeks are present
            data["target_role"] = target_role
            data["total_weeks"] = weeks
            data["estimated_completion"] = f"{weeks} weeks ({max(1, weeks // 4)} months)"

            # If the model returned fewer weeks than requested (e.g. 12 instead of 24), supplement with unique domain curriculum
            current_plan = data["weekly_plan"]
            if len(current_plan) < weeks:
                fallback_full = _generate_smart_fallback_roadmap(target_role, weeks, missing_skills, candidate_skills)
                fallback_plan = fallback_full.get("weekly_plan", [])
                expanded_plan = list(current_plan)
                for w in range(len(current_plan) + 1, weeks + 1):
                    fallback_item = fallback_plan[w - 1] if w - 1 < len(fallback_plan) else {
                        "week": w,
                        "phase": _build_phase_schedule(weeks)[w - 1],
                        "focus": f"{target_role} Advanced Mastery & Specialization (Week {w})",
                        "difficulty": "Advanced",
                        "estimated_hours": 12,
                        "goals": [f"Deep dive into advanced {target_role} architecture and deployment patterns", "Build and benchmark production components", "Prepare technical case studies"],
                        "resources": ["Official Documentation", "System Design Primer"]
                    }
                    fallback_item["week"] = w
                    expanded_plan.append(fallback_item)
                data["weekly_plan"] = expanded_plan
            elif len(current_plan) > weeks:
                data["weekly_plan"] = current_plan[:weeks]

            logger.info(f"✅ AI-generated roadmap successfully created for '{target_role}' ({weeks} weeks)")
            return data

    except Exception as e:
        logger.warning(f"⚠️ AI roadmap generation failed or returned invalid JSON ({e}). Falling back to smart domain generator.")

    # Fallback if AI call failed
    return _generate_smart_fallback_roadmap(
        target_role=target_role,
        weeks=weeks,
        missing_skills=missing_skills,
        candidate_skills=candidate_skills,
    )
