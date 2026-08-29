import re
import math
import json
import os
from typing import List, Dict, Any, Tuple
from collections import Counter

# Load role requirements configuration
CONFIG_PATH = os.path.join(os.path.dirname(__file__), "../config/role_requirements.json")
with open(CONFIG_PATH, "r", encoding="utf-8") as f:
    ROLE_CONFIG = json.load(f)


def tokenize(text: str) -> List[str]:
    text = re.sub(r'[^a-zA-Z0-9\s\+#]', ' ', text.lower())
    return [w for w in text.split() if len(w) > 2]


def compute_tfidf_score(resume_tokens: List[str], jd_tokens: List[str]) -> float:
    """Simple TF-IDF cosine similarity."""
    if not resume_tokens or not jd_tokens:
        return 0.0
    vocabulary = set(resume_tokens) | set(jd_tokens)

    def tf(tokens: List[str], term: str) -> float:
        count = Counter(tokens)
        return count[term] / len(tokens) if tokens else 0

    def tfidf_vec(tokens: List[str]) -> Dict[str, float]:
        return {term: tf(tokens, term) for term in vocabulary}

    res_vec = tfidf_vec(resume_tokens)
    jd_vec = tfidf_vec(jd_tokens)

    dot = sum(res_vec[t] * jd_vec[t] for t in vocabulary)
    mag_r = math.sqrt(sum(v**2 for v in res_vec.values()))
    mag_j = math.sqrt(sum(v**2 for v in jd_vec.values()))
    if mag_r == 0 or mag_j == 0:
        return 0.0
    return min(1.0, dot / (mag_r * mag_j))


def extract_jd_skills(jd_text: str) -> List[str]:
    from app.services.resume_parser import SKILLS_LIBRARY
    text_lower = jd_text.lower()
    found = []
    for skill in SKILLS_LIBRARY:
        pattern = r'\b' + re.escape(skill.lower()) + r'\b'
        if re.search(pattern, text_lower):
            found.append(skill)
    return found


def extract_jd_requirements(jd_text: str) -> Dict[str, Any]:
    experience_match = re.search(r'(\d+)\+?\s+years?\s+(?:of\s+)?experience', jd_text, re.IGNORECASE)
    degree_match = re.search(r"(bachelor|master|phd|b\.?[se]|m\.?[se]|b\.tech|m\.tech)", jd_text, re.IGNORECASE)
    # Detect role title in JD (e.g., "Role: Software Engineer" or use the job title line)
    role_match = re.search(r"Role[:\s]+([^\n]+)", jd_text, re.IGNORECASE)
    if role_match:
        role_title = role_match.group(1).strip()
    else:
        # Fallback: use first line of JD as role title
        role_title = jd_text.strip().split('\n')[0].strip()
    role_attrs = ROLE_CONFIG.get(role_title)
    return {
        "required_experience_years": int(experience_match.group(1)) if experience_match else None,
        "required_degree": degree_match.group(0).title() if degree_match else None,
        "skills": extract_jd_skills(jd_text),
        "role_title": role_title,
        "role_attributes": role_attrs,
    }


def compute_match_score(
    resume_parsed: Dict[str, Any],
    jd_text: str,
    resume_text: str
) -> Dict[str, Any]:
    """Compute a comprehensive match score between a resume and a job description.

    This version incorporates role‑specific attribute matching defined in
    ``role_requirements.json`` and adds an ``attribute_match`` component to the
    final breakdown.
    """
    jd_reqs = extract_jd_requirements(jd_text)
    jd_skills = set(s.lower() for s in jd_reqs["skills"])
    resume_skills = set(s.lower() for s in resume_parsed.get("skills", []))

    # ----------------------
    # 1️⃣ Skill overlap
    # ----------------------
    matching_skills = [s for s in jd_reqs["skills"] if s.lower() in resume_skills]
    missing_skills = [s for s in jd_reqs["skills"] if s.lower() not in resume_skills]
    skill_match_pct = (len(matching_skills) / len(jd_reqs["skills"]) * 100) if jd_reqs["skills"] else 50.0

    # ----------------------
    # 2️⃣ Text similarity (TF‑IDF)
    # ----------------------
    res_tokens = tokenize(resume_text)
    jd_tokens = tokenize(jd_text)
    text_similarity_pct = compute_tfidf_score(res_tokens, jd_tokens) * 100

    # ----------------------
    # 3️⃣ Experience match
    # ----------------------
    exp_match = 75.0
    if jd_reqs["required_experience_years"]:
        years_found = re.findall(r"(\d+)\+?\s+years?", resume_text, re.IGNORECASE)
        if years_found:
            candidate_years = max(int(y) for y in years_found)
            exp_match = min(100.0, (candidate_years / jd_reqs["required_experience_years"]) * 100)

    # ----------------------
    # 4️⃣ Education match
    # ----------------------
    degree_match = 80.0
    if jd_reqs["required_degree"]:
        degree_keywords = ["bachelor", "master", "phd", "b.tech", "m.tech", "b.e", "m.e"]
        if any(k in resume_text.lower() for k in degree_keywords):
            degree_match = 100.0

    # ----------------------
    # 5️⃣ Role‑specific attribute matching
    # ----------------------
    role_attrs = jd_reqs.get("role_attributes") or {}
    attribute_scores: Dict[str, float] = {}
    attribute_scores["location"] = match_location(resume_parsed, role_attrs)
    attribute_scores["seniority"] = match_seniority(resume_parsed, role_attrs)
    attribute_scores["salary"] = match_salary(resume_parsed, role_attrs)
    attribute_scores["certifications"] = match_certifications(resume_parsed, role_attrs)
    attribute_scores["industry"] = match_industry(resume_parsed, role_attrs)
    attribute_scores["employment_type"] = match_employment_type(resume_parsed, role_attrs)
    attribute_scores["tech_stack"] = match_tech_stack(resume_parsed, role_attrs)
    attribute_scores["soft_skills"] = match_soft_skills(resume_parsed, role_attrs)
    attribute_scores["remote_option"] = match_remote_option(resume_parsed, role_attrs)
    attr_score_total = (
        sum(attribute_scores.values()) / len(attribute_scores) if attribute_scores else 100.0
    )

    # ----------------------
    # 6️⃣ Final weighted score (including attribute component)
    # ----------------------
    final_pct = (
        skill_match_pct * 0.425 +
        text_similarity_pct * 0.2375 +
        exp_match * 0.19 +
        degree_match * 0.095 +
        attr_score_total * 0.05
    )

    return {
        "match_percentage": round(min(99.9, final_pct), 1),
        "matching_skills": matching_skills,
        "missing_skills": missing_skills,
        "breakdown": {
            "skill_match": {"score": round(skill_match_pct, 1), "weight": "42.5%"},
            "text_similarity": {"score": round(text_similarity_pct, 1), "weight": "23.75%"},
            "experience_match": {"score": round(exp_match, 1), "weight": "19%"},
            "education_match": {"score": round(degree_match, 1), "weight": "9.5%"},
            "attribute_match": {"score": round(attr_score_total, 1), "weight": "5%"},
            "required_skills_count": len(jd_reqs["skills"]),
            "matching_count": len(matching_skills),
            "missing_count": len(missing_skills),
            "attribute_breakdown": attribute_scores,
        },
        "jd_requirements": jd_reqs,
    }

# ---------- Role-specific attribute matching helpers ----------

def match_location(resume_parsed: Dict[str, Any], role_attrs: Dict[str, Any]) -> float:
    """Score location match (0 or 100)."""
    desired = role_attrs.get("location")
    if not desired:
        return 100.0
    resume_loc = resume_parsed.get("location")
    return 100.0 if resume_loc and resume_loc.lower() == str(desired).lower() else 0.0

def match_seniority(resume_parsed: Dict[str, Any], role_attrs: Dict[str, Any]) -> float:
    desired = role_attrs.get("seniority")
    if not desired:
        return 100.0
    resume_sen = resume_parsed.get("seniority")
    return 100.0 if resume_sen and resume_sen.lower() == str(desired).lower() else 0.0

def match_salary(resume_parsed: Dict[str, Any], role_attrs: Dict[str, Any]) -> float:
    desired = role_attrs.get("salary_range")
    if not desired:
        return 100.0
    # expected as "min-max" or [min, max]
    resume_sal = resume_parsed.get("salary")
    if not resume_sal:
        return 0.0
    try:
        salary = float(resume_sal)
    except ValueError:
        return 0.0
    if isinstance(desired, list) and len(desired) == 2:
        low, high = map(float, desired)
        return 100.0 if low <= salary <= high else 0.0
    if isinstance(desired, str) and "-" in desired:
        low, high = map(float, desired.split("-"))
        return 100.0 if low <= salary <= high else 0.0
    return 0.0

def match_certifications(resume_parsed: Dict[str, Any], role_attrs: Dict[str, Any]) -> float:
    desired = set(map(str.lower, role_attrs.get("certifications", [])))
    if not desired:
        return 100.0
    resume_certs = set(map(str.lower, resume_parsed.get("certifications", [])))
    if not resume_certs:
        return 0.0
    match_ratio = len(desired & resume_certs) / len(desired)
    return match_ratio * 100

def match_industry(resume_parsed: Dict[str, Any], role_attrs: Dict[str, Any]) -> float:
    desired = role_attrs.get("industry")
    if not desired:
        return 100.0
    resume_ind = resume_parsed.get("industry")
    return 100.0 if resume_ind and resume_ind.lower() == str(desired).lower() else 0.0

def match_employment_type(resume_parsed: Dict[str, Any], role_attrs: Dict[str, Any]) -> float:
    desired = role_attrs.get("employment_type")
    if not desired:
        return 100.0
    resume_emp = resume_parsed.get("employment_type")
    return 100.0 if resume_emp and resume_emp.lower() == str(desired).lower() else 0.0

def match_tech_stack(resume_parsed: Dict[str, Any], role_attrs: Dict[str, Any]) -> float:
    desired = set(map(str.lower, role_attrs.get("tech_stack", [])))
    if not desired:
        return 100.0
    resume_stack = set(map(str.lower, resume_parsed.get("tech_stack", [])))
    if not resume_stack:
        return 0.0
    match_ratio = len(desired & resume_stack) / len(desired)
    return match_ratio * 100

def match_soft_skills(resume_parsed: Dict[str, Any], role_attrs: Dict[str, Any]) -> float:
    desired = set(map(str.lower, role_attrs.get("soft_skills", [])))
    if not desired:
        return 100.0
    resume_skills = set(map(str.lower, resume_parsed.get("soft_skills", [])))
    if not resume_skills:
        return 0.0
    match_ratio = len(desired & resume_skills) / len(desired)
    return match_ratio * 100

def match_remote_option(resume_parsed: Dict[str, Any], role_attrs: Dict[str, Any]) -> float:
    desired = role_attrs.get("remote_option")
    if desired is None:
        return 100.0
    resume_remote = resume_parsed.get("remote_option")
    return 100.0 if resume_remote == desired else 0.0

# End of helpers
