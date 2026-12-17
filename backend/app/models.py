from typing import List, Literal, Optional
from pydantic import BaseModel, EmailStr, Field, field_validator


class StatItem(BaseModel):
    label: str = Field(..., min_length=1, max_length=60)
    value: str = Field(..., min_length=1, max_length=30)
    suffix: Optional[str] = Field(default="", max_length=10)


class InterestItem(BaseModel):
    title: str = Field(..., min_length=1, max_length=80)
    description: Optional[str] = Field(default="", max_length=240)
    icon: str = Field(default="Sparkles", max_length=40)


class ProfileUpdate(BaseModel):
    brand_name: str = Field(..., min_length=1, max_length=60)
    full_name: str = Field(..., min_length=1, max_length=80)
    availability_badge: str = Field(..., min_length=1, max_length=80)
    hero_greeting: str = Field(..., min_length=1, max_length=100)
    titles: List[str] = Field(default_factory=list)
    hero_description: str = Field(..., min_length=1, max_length=800)
    tagline: str = Field(..., min_length=1, max_length=200)
    about_heading: str = Field(default="About Me", min_length=1, max_length=80)
    about_paragraphs: List[str] = Field(default_factory=list)
    highlights: List[str] = Field(default_factory=list)
    technical_interests: List[str] = Field(default_factory=list)
    career_objective: str = Field(..., min_length=1, max_length=800)
    location: str = Field(..., min_length=1, max_length=120)
    email: EmailStr
    venture_name: Optional[str] = Field(default="", max_length=120)
    stats: List[StatItem] = Field(default_factory=list)
    interests: List[InterestItem] = Field(default_factory=list)
    profile_image_url: Optional[str] = Field(default="")


class SkillIn(BaseModel):
    name: str = Field(..., min_length=1, max_length=60)
    category: Literal[
        "Programming",
        "Frontend",
        "Android",
        "Backend",
        "Database",
        "Tools",
        "Other",
    ]
    icon: str = Field(default="Code2", max_length=40)
    proficiency: Optional[int] = Field(default=None, ge=0, le=100)
    description: Optional[str] = Field(default="", max_length=200)
    order: int = Field(default=0, ge=0, le=9999)


class ProjectIn(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    slug: Optional[str] = Field(default=None, max_length=140)
    status: Literal["Completed", "In Development", "Learning / Ongoing"]
    category: str = Field(..., min_length=1, max_length=80)
    description: str = Field(..., min_length=1, max_length=1000)
    detailed_description: Optional[str] = Field(default="", max_length=4000)
    technologies: List[str] = Field(default_factory=list)
    highlights: List[str] = Field(default_factory=list)
    thumbnail_url: Optional[str] = Field(default="")
    github_url: Optional[str] = Field(default="", max_length=300)
    live_url: Optional[str] = Field(default="", max_length=300)
    featured: bool = Field(default=True)
    order: int = Field(default=0, ge=0, le=9999)


class ActivityIn(BaseModel):
    title: str = Field(..., min_length=1, max_length=160)
    category: str = Field(default="Activity", min_length=1, max_length=60)
    description: str = Field(..., min_length=1, max_length=600)
    date_label: Optional[str] = Field(default="", max_length=60)
    icon: str = Field(default="Compass", max_length=40)
    order: int = Field(default=0, ge=0, le=9999)


class EducationIn(BaseModel):
    degree: str = Field(..., min_length=1, max_length=160)
    institution: str = Field(..., min_length=1, max_length=160)
    specialization: Optional[str] = Field(default="", max_length=160)
    location: str = Field(..., min_length=1, max_length=160)
    status: str = Field(..., min_length=1, max_length=80)
    period: Optional[str] = Field(default="", max_length=80)
    description: Optional[str] = Field(default="", max_length=600)
    order: int = Field(default=0, ge=0, le=9999)


class SocialLinkIn(BaseModel):
    platform: str = Field(..., min_length=1, max_length=40)
    label: str = Field(..., min_length=1, max_length=60)
    url: str = Field(default="", max_length=300)
    icon: str = Field(default="Link", max_length=40)
    visible: bool = Field(default=True)
    order: int = Field(default=0, ge=0, le=9999)

    @field_validator("url")
    @classmethod
    def validate_url_or_empty(cls, v: str) -> str:
        val = v.strip()
        if not val:
            return ""
        if not (val.startswith("https://") or val.startswith("http://") or val.startswith("mailto:")):
            raise ValueError("URL must start with https://, http://, or mailto:")
        return val


class SiteSettingsUpdate(BaseModel):
    seo_title: str = Field(..., min_length=1, max_length=120)
    seo_description: str = Field(..., min_length=1, max_length=300)
    contact_heading: str = Field(..., min_length=1, max_length=120)
    contact_description: str = Field(..., min_length=1, max_length=500)
    footer_note: str = Field(..., min_length=1, max_length=200)
    show_stats: bool = Field(default=False)
    resume_url: Optional[str] = Field(default="")
    resume_filename: Optional[str] = Field(default="")


class ContactMessageCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    subject: str = Field(..., min_length=2, max_length=160)
    message: str = Field(..., min_length=10, max_length=3000)


class ContactMessageStatusUpdate(BaseModel):
    status: Literal["unread", "read", "archived"]


class ContactReplyRequest(BaseModel):
    subject: str = Field(..., min_length=2, max_length=200)
    message: str = Field(..., min_length=2, max_length=5000)


class AdminLoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1, max_length=128)


class AdminPasswordChangeRequest(BaseModel):
    current_password: str = Field(..., min_length=1, max_length=128)
    new_password: str = Field(..., min_length=8, max_length=128)
