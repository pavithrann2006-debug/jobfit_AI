import re
import logging
from typing import Dict, Any, List, Optional, Tuple

logger = logging.getLogger("jobfit.resume_parser")

SKILLS_LIBRARY = [
    # Programming Languages
    "Python", "JavaScript", "TypeScript", "Java", "C++", "C#", "Go", "Rust", "Swift",
    "Kotlin", "Ruby", "PHP", "Scala", "R", "MATLAB", "Perl", "Dart", "Lua",
    # Web & Frameworks
    "React", "Next.js", "Vue.js", "Angular", "Node.js", "Express", "FastAPI", "Django",
    "Flask", "Spring Boot", "Laravel", "Rails", "Svelte", "Nuxt.js", "Remix",
    # Databases
    "PostgreSQL", "MySQL", "SQLite", "MongoDB", "Redis", "Elasticsearch", "Cassandra",
    "DynamoDB", "Oracle", "SQL Server", "InfluxDB", "Neo4j", "Pinecone",
    # Cloud & DevOps
    "AWS", "Azure", "GCP", "Docker", "Kubernetes", "Terraform", "Ansible",
    "CI/CD", "Jenkins", "GitHub Actions", "CircleCI", "ArgoCD", "Helm",
    "Linux", "Nginx", "Apache", "Prometheus", "Grafana",
    # AI/ML
    "Machine Learning", "Deep Learning", "TensorFlow", "PyTorch", "Keras", "Scikit-learn",
    "NLP", "Computer Vision", "LLM", "RAG", "Hugging Face", "OpenCV",
    "pandas", "NumPy", "Matplotlib", "Seaborn",
    # Data Engineering
    "Spark", "Kafka", "Airflow", "dbt", "Snowflake", "BigQuery", "Databricks",
    "ETL", "Data Pipeline", "Power BI", "Tableau",
    # Soft/Generic
    "REST API", "GraphQL", "gRPC", "Microservices", "System Design", "Agile", "Scrum",
    "Git", "GitHub", "JIRA", "Confluence", "Figma", "Unit Testing", "TDD", "BDD",
]


def extract_name(text: str) -> Optional[str]:
    lines = text.strip().split("\n")
    for line in lines[:5]:
        clean = line.strip()
        if clean and len(clean) < 60 and clean.replace(" ", "").isalpha():
            return clean
    return None


def extract_contact(text: str) -> Dict[str, Optional[str]]:
    email_match = re.search(r'[\w\.-]+@[\w\.-]+\.\w+', text)
    phone_match = re.search(r'(\+?\d[\d\s\-\(\)]{7,15})', text)
    linkedin_match = re.search(r'linkedin\.com/in/[\w\-]+', text, re.IGNORECASE)
    github_match = re.search(r'github\.com/[\w\-]+', text, re.IGNORECASE)
    return {
        "email": email_match.group() if email_match else None,
        "phone": phone_match.group().strip() if phone_match else None,
        "linkedin": linkedin_match.group() if linkedin_match else None,
        "github": github_match.group() if github_match else None,
    }


def extract_skills(text: str) -> List[str]:
    text_lower = text.lower()
    found_skills = []
    for skill in SKILLS_LIBRARY:
        pattern = r'\b' + re.escape(skill.lower()) + r'\b'
        if re.search(pattern, text_lower):
            found_skills.append(skill)
    return list(set(found_skills))


def extract_education(text: str) -> List[Dict[str, str]]:
    education = []
    degree_patterns = [
        r'(B\.?[Ee]\.?|B\.?Tech\.?|Bachelor[\'s]*\s+(?:of\s+)?(?:Science|Engineering|Technology|Arts|Commerce))',
        r'(M\.?[Ee]\.?|M\.?Tech\.?|Master[\'s]*\s+(?:of\s+)?(?:Science|Engineering|Technology|Arts|Business Administration))',
        r'(PhD|Ph\.D|Doctor)',
        r'(Diploma|Certificate|Associate)',
    ]
    degree_pattern = '|'.join(degree_patterns)
    college_pattern = r'(University|College|Institute|School|Academy)'
    year_pattern = r'\b(19|20)\d{2}\b'

    lines = text.split('\n')
    for i, line in enumerate(lines):
        if re.search(degree_pattern, line, re.IGNORECASE):
            context = ' '.join(lines[max(0, i-1):i+3])
            degree_match = re.search(degree_pattern, line, re.IGNORECASE)
            college_match = re.search(college_pattern + r'.{0,80}', context, re.IGNORECASE)
            years = re.findall(year_pattern, context)
            education.append({
                "degree": degree_match.group().strip() if degree_match else "Degree",
                "institution": college_match.group().strip() if college_match else "Institution",
                "years": f"{years[0]}-{years[1]}" if len(years) >= 2 else (years[0] if years else ""),
                "gpa": _extract_gpa(context),
            })
    return education


def _extract_gpa(text: str) -> str:
    gpa_match = re.search(r'GPA[\s:]*(\d\.\d+)', text, re.IGNORECASE)
    if gpa_match:
        return gpa_match.group(1)
    cgpa_match = re.search(r'CGPA[\s:]*(\d\.\d+)', text, re.IGNORECASE)
    if cgpa_match:
        return cgpa_match.group(1)
    return ""


def extract_experience(text: str) -> List[Dict[str, str]]:
    experiences = []
    section_pattern = re.compile(
        r'(EXPERIENCE|WORK EXPERIENCE|EMPLOYMENT|PROFESSIONAL EXPERIENCE)(.*?)'
        r'(EDUCATION|SKILLS|PROJECTS|CERTIFICATIONS|AWARDS|$)',
        re.IGNORECASE | re.DOTALL
    )
    match = section_pattern.search(text)
    if not match:
        return []

    exp_section = match.group(2)
    job_pattern = re.compile(
        r'(?P<title>[A-Z][a-zA-Z\s/]+(?:Engineer|Developer|Manager|Analyst|Designer|Lead|Director|Intern|Consultant))'
        r'[\s\S]{0,100}?(?P<company>[A-Z][a-zA-Z\s,\.]+(?:Inc\.|Ltd\.|LLC|Company|Corp|Technologies|Labs|Solutions)?)',
        re.MULTILINE
    )
    for match in job_pattern.finditer(exp_section):
        experiences.append({
            "title": match.group("title").strip(),
            "company": match.group("company").strip()[:60],
            "duration": "",
            "bullets": []
        })
        if len(experiences) >= 5:
            break
    return experiences


def extract_projects(text: str) -> List[Dict[str, str]]:
    projects = []
    section_pattern = re.compile(
        r'(PROJECTS?|PERSONAL PROJECTS?|ACADEMIC PROJECTS?)(.*?)'
        r'(EXPERIENCE|EDUCATION|SKILLS|CERTIFICATIONS|$)',
        re.IGNORECASE | re.DOTALL
    )
    match = section_pattern.search(text)
    if not match:
        return []

    proj_section = match.group(2)
    lines = [l.strip() for l in proj_section.split('\n') if l.strip()]
    for i, line in enumerate(lines[:8]):
        if len(line) > 20 and not line.startswith('-') and not line.startswith('•'):
            desc_lines = []
            for j in range(i+1, min(i+4, len(lines))):
                if lines[j].startswith(('-', '•', '*')):
                    desc_lines.append(lines[j].lstrip('-•* '))
            projects.append({
                "name": line[:100],
                "description": " ".join(desc_lines) or "No description available",
                "tech_stack": [],
            })
    return projects[:5]


def calculate_ats_score(text: str, parsed: Dict[str, Any]) -> Tuple[float, float, Dict[str, Any]]:
    """Returns (ats_score, formatting_score, ats_breakdown)"""
    breakdown = {}

    # Section completeness (40 points)
    section_score = 0
    sections = {
        "contact_info": bool(parsed.get("email") or parsed.get("phone")),
        "skills_section": len(parsed.get("skills", [])) >= 5,
        "experience_section": len(parsed.get("experience", [])) > 0,
        "education_section": len(parsed.get("education", [])) > 0,
        "projects_section": len(parsed.get("projects", [])) > 0,
    }
    for s, v in sections.items():
        if v:
            section_score += 8
    breakdown["sections"] = {"score": section_score, "max": 40, "detail": sections}

    # Keyword density (30 points)
    word_count = len(text.split())
    skill_count = len(parsed.get("skills", []))
    kw_score = min(30, skill_count * 2)
    breakdown["keyword_density"] = {"score": kw_score, "max": 30, "skills_found": skill_count}

    # Formatting quality (20 points)
    bullet_count = len(re.findall(r'[•\-\*]\s+\w', text))
    has_dates = bool(re.findall(r'\b(20\d\d|19\d\d)\b', text))
    has_quantifiers = bool(re.findall(r'\d+[%+xk]', text, re.IGNORECASE))
    format_score = 0
    if bullet_count >= 3: format_score += 8
    if has_dates: format_score += 6
    if has_quantifiers: format_score += 6
    breakdown["formatting"] = {"score": format_score, "max": 20, "bullets": bullet_count, "quantifiers": has_quantifiers}

    # Length (10 points)
    length_score = 0
    if 300 <= word_count <= 800:
        length_score = 10
    elif 200 <= word_count <= 1000:
        length_score = 7
    elif word_count >= 100:
        length_score = 4
    breakdown["word_count"] = {"score": length_score, "max": 10, "count": word_count}

    total_ats = section_score + kw_score
    total_format = format_score + length_score
    overall = total_ats + total_format

    return round(min(100, total_ats + (kw_score * 0.2)), 1), round(min(100, format_score + length_score * 2), 1), breakdown


def parse_resume_text(raw_text: str) -> Dict[str, Any]:
    """Full parsing pipeline for a given resume text."""
    contact = extract_contact(raw_text)
    name = extract_name(raw_text)
    skills = extract_skills(raw_text)
    education = extract_education(raw_text)
    experience = extract_experience(raw_text)
    projects = extract_projects(raw_text)

    parsed = {
        "name": name,
        "email": contact.get("email"),
        "phone": contact.get("phone"),
        "linkedin": contact.get("linkedin"),
        "github": contact.get("github"),
        "skills": skills,
        "education": education,
        "experience": experience,
        "projects": projects,
    }

    ats_score, format_score, breakdown = calculate_ats_score(raw_text, parsed)
    overall = round((ats_score * 0.5 + format_score * 0.3 + min(100, len(skills) * 3) * 0.2), 1)

    return {
        **parsed,
        "ats_score": ats_score,
        "formatting_score": format_score,
        "overall_score": overall,
        "ats_breakdown": breakdown,
    }


def extract_text_from_pdf(file_bytes: bytes) -> str:
    try:
        import fitz  # PyMuPDF
        doc = fitz.open(stream=file_bytes, filetype="pdf")
        text = ""
        for page in doc:
            text += page.get_text()
        return text
    except Exception as e:
        logger.error(f"PDF parsing failed: {e}")
        return ""


def extract_text_from_docx(file_bytes: bytes) -> str:
    try:
        import docx
        import io
        doc = docx.Document(io.BytesIO(file_bytes))
        return "\n".join([para.text for para in doc.paragraphs])
    except Exception as e:
        logger.error(f"DOCX parsing failed: {e}")
        return ""
