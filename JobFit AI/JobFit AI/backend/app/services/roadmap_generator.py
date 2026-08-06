from typing import Dict, Any, List

# Curated Skill → Certification Mapping
SKILL_CERT_MAP = {
    "AWS": {"name": "AWS Solutions Architect Associate", "provider": "Amazon Web Services", "duration": "3-4 months", "link": "https://aws.amazon.com/certification/"},
    "Azure": {"name": "AZ-900 Azure Fundamentals", "provider": "Microsoft", "duration": "2-3 months", "link": "https://learn.microsoft.com/en-us/certifications/azure-fundamentals/"},
    "GCP": {"name": "Google Cloud Professional Data Engineer", "provider": "Google Cloud", "duration": "4-5 months", "link": "https://cloud.google.com/certification"},
    "Kubernetes": {"name": "Certified Kubernetes Administrator (CKA)", "provider": "CNCF", "duration": "3-4 months", "link": "https://www.cncf.io/certification/cka/"},
    "Docker": {"name": "Docker Certified Associate", "provider": "Docker", "duration": "2-3 months", "link": "https://training.mirantis.com/certification/dca-certification-exam/"},
    "Machine Learning": {"name": "Google Professional ML Engineer", "provider": "Google Cloud", "duration": "4-6 months", "link": "https://cloud.google.com/certification/machine-learning-engineer"},
    "Python": {"name": "PCEP Certified Python Entry-Level Programmer", "provider": "Python Institute", "duration": "1-2 months", "link": "https://pythoninstitute.org/"},
    "Data Pipeline": {"name": "Databricks Certified Data Engineer Associate", "provider": "Databricks", "duration": "3-4 months", "link": "https://www.databricks.com/learn/certification"},
    "Spark": {"name": "Databricks Certified Associate Developer for Apache Spark", "provider": "Databricks", "duration": "2-3 months", "link": "https://www.databricks.com/learn/certification"},
    "Scrum": {"name": "Certified Scrum Master (CSM)", "provider": "Scrum Alliance", "duration": "1 month", "link": "https://www.scrumalliance.org/get-certified/scrum-master-track/certified-scrummaster"},
    "System Design": {"name": "Software Design and Architecture Specialization", "provider": "Coursera/University of Alberta", "duration": "4-5 months", "link": "https://www.coursera.org/specializations/software-design-architecture"},
    "Deep Learning": {"name": "Deep Learning Specialization", "provider": "Coursera/DeepLearning.AI", "duration": "5-6 months", "link": "https://www.coursera.org/specializations/deep-learning"},
    "React": {"name": "React.js Developer Certificate", "provider": "freeCodeCamp / Meta", "duration": "2-3 months", "link": "https://www.freecodecamp.org/"},
    "default": {"name": "Google Project Management Certificate", "provider": "Google/Coursera", "duration": "6 months", "link": "https://grow.google/certificates/project-management/"}
}

# Skill → Learning Resources
SKILL_RESOURCES = {
    "Python": ["Python.org Tutorial", "CS50P Harvard (free)", "Automate the Boring Stuff"],
    "React": ["react.dev official docs", "The Odin Project", "Scrimba React course"],
    "Machine Learning": ["fast.ai Practical Deep Learning", "Andrew Ng ML Course (Coursera)", "Kaggle Learn"],
    "AWS": ["AWS Skill Builder (free)", "A Cloud Guru", "Stephane Maarek courses"],
    "Docker": ["Docker Labs (docs.docker.com)", "Play with Docker", "Docker Mastery Udemy"],
    "default": ["Coursera (coursera.org)", "Udemy", "YouTube (freeCodeCamp channel)"],
}

# Role-based project ideas
ROLE_PROJECT_MAP = {
    "software engineer": [
        {"name": "Microservices E-Commerce Platform", "tech": ["Docker", "Kubernetes", "FastAPI", "PostgreSQL"], "difficulty": "Advanced", "duration": "4 weeks"},
        {"name": "Real-Time Chat Application", "tech": ["WebSockets", "Node.js", "React", "Redis"], "difficulty": "Intermediate", "duration": "2 weeks"},
        {"name": "Task Management REST API", "tech": ["FastAPI", "SQLAlchemy", "JWT", "PostgreSQL"], "difficulty": "Beginner", "duration": "1 week"},
    ],
    "data scientist": [
        {"name": "Customer Churn Prediction Dashboard", "tech": ["Python", "Scikit-learn", "Streamlit", "pandas"], "difficulty": "Intermediate", "duration": "3 weeks"},
        {"name": "NLP Sentiment Analysis Tool", "tech": ["HuggingFace", "PyTorch", "Gradio"], "difficulty": "Advanced", "duration": "4 weeks"},
        {"name": "Sales Forecasting with Time Series", "tech": ["Prophet", "pandas", "Matplotlib"], "difficulty": "Beginner", "duration": "2 weeks"},
    ],
    "frontend developer": [
        {"name": "Portfolio Website with 3D Animations", "tech": ["React", "Three.js", "GSAP", "Tailwind CSS"], "difficulty": "Advanced", "duration": "3 weeks"},
        {"name": "Weather App with OpenWeather API", "tech": ["React", "Axios", "Recharts"], "difficulty": "Beginner", "duration": "1 week"},
        {"name": "E-Commerce UI with Cart & Checkout", "tech": ["Next.js", "Stripe", "Tailwind CSS", "Zustand"], "difficulty": "Intermediate", "duration": "2 weeks"},
    ],
    "devops engineer": [
        {"name": "CI/CD Pipeline for Microservices", "tech": ["GitHub Actions", "Docker", "Kubernetes", "ArgoCD"], "difficulty": "Advanced", "duration": "4 weeks"},
        {"name": "Infrastructure as Code (IaC) Setup", "tech": ["Terraform", "AWS", "Ansible", "Prometheus"], "difficulty": "Advanced", "duration": "3 weeks"},
        {"name": "Monitoring Stack with Grafana & Prometheus", "tech": ["Prometheus", "Grafana", "Docker Compose"], "difficulty": "Intermediate", "duration": "2 weeks"},
    ],
    "default": [
        {"name": "Full-Stack CRUD Application", "tech": ["React", "FastAPI", "PostgreSQL", "Docker"], "difficulty": "Intermediate", "duration": "2 weeks"},
        {"name": "Personal Portfolio Website", "tech": ["HTML", "CSS", "JavaScript"], "difficulty": "Beginner", "duration": "1 week"},
        {"name": "RESTful API with Authentication", "tech": ["FastAPI", "JWT", "SQLAlchemy"], "difficulty": "Beginner", "duration": "1 week"},
    ]
}


def generate_learning_roadmap(
    missing_skills: List[str],
    target_role: str = "Software Engineer",
    weeks: int = 12
) -> Dict[str, Any]:
    """Generate a week-by-week learning roadmap for the given skill gaps."""
    skills_per_week = max(1, len(missing_skills) // max(weeks, 1))
    if not missing_skills:
        missing_skills = ["System Design", "REST API", "Docker"]

    weekly_plan = []
    for week_num in range(1, min(weeks + 1, 13)):
        start_idx = (week_num - 1) * 2
        week_skills = missing_skills[start_idx:start_idx + 2]
        if not week_skills:
            week_skills = missing_skills[:2]

        resources = []
        for skill in week_skills:
            resources.extend(SKILL_RESOURCES.get(skill, SKILL_RESOURCES["default"])[:1])

        weekly_plan.append({
            "week": week_num,
            "phase": _get_phase(week_num, weeks),
            "focus": ", ".join(week_skills),
            "goals": [
                f"Complete foundational {week_skills[0]} tutorial",
                f"Build a small hands-on project using {week_skills[0]}",
                f"Study best practices for {week_skills[-1]}",
            ],
            "resources": resources[:3],
            "estimated_hours": 8 + (week_num % 3) * 2,
        })

    # Certifications
    certifications = []
    seen_certs = set()
    for skill in missing_skills[:5]:
        cert = SKILL_CERT_MAP.get(skill, SKILL_CERT_MAP.get("default"))
        if cert["name"] not in seen_certs:
            seen_certs.add(cert["name"])
            certifications.append({"skill": skill, **cert})

    # Projects
    role_lower = target_role.lower()
    project_key = next((k for k in ROLE_PROJECT_MAP if k in role_lower), "default")
    projects = ROLE_PROJECT_MAP[project_key]

    return {
        "target_role": target_role,
        "total_weeks": weeks,
        "skill_gaps_addressed": missing_skills[:10],
        "weekly_plan": weekly_plan,
        "certifications": certifications,
        "recommended_projects": projects,
        "estimated_completion": f"{weeks} weeks ({weeks // 4} months)",
    }


def _get_phase(week: int, total: int) -> str:
    if week <= total * 0.25:
        return "Foundation"
    elif week <= total * 0.6:
        return "Core Development"
    elif week <= total * 0.85:
        return "Advanced Topics"
    else:
        return "Projects & Polish"
