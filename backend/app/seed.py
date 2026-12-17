from pathlib import Path
from motor.motor_asyncio import AsyncIOMotorDatabase
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.pdfgen import canvas

from app.config import settings
from app.database import utc_now
from app.security import hash_password
from app.utils.files import ensure_upload_dirs


def _create_default_svgs() -> None:
    defaults_dir = settings.UPLOAD_DIR / "defaults"
    defaults_dir.mkdir(parents=True, exist_ok=True)

    profile_svg = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 540" fill="none">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="480" y2="540" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#121827"/>
      <stop offset="55%" stop-color="#181F35"/>
      <stop offset="100%" stop-color="#0D1220"/>
    </linearGradient>
    <linearGradient id="accent" x1="80" y1="60" x2="400" y2="480" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#8B5CF6"/>
      <stop offset="100%" stop-color="#38BDF8"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="42%" r="50%">
      <stop offset="0%" stop-color="#8B5CF6" stop-opacity="0.32"/>
      <stop offset="65%" stop-color="#38BDF8" stop-opacity="0.10"/>
      <stop offset="100%" stop-color="#080B12" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="480" height="540" rx="32" fill="url(#bg)"/>
  <rect width="480" height="540" rx="32" fill="url(#glow)"/>
  <g opacity="0.14" stroke="#94A3B8" stroke-width="1">
    <path d="M0 90H480M0 180H480M0 270H480M0 360H480M0 450H480"/>
    <path d="M96 0V540M192 0V540M288 0V540M384 0V540"/>
  </g>
  <circle cx="240" cy="215" r="108" fill="#0B101B" stroke="url(#accent)" stroke-width="2.5"/>
  <circle cx="240" cy="188" r="36" fill="url(#accent)" fill-opacity="0.22" stroke="url(#accent)" stroke-width="2"/>
  <path d="M174 282C184 246 210 232 240 232C270 232 296 246 306 282" stroke="url(#accent)" stroke-width="2.5" stroke-linecap="round"/>
  <rect x="84" y="362" width="312" height="92" rx="18" fill="#0B101B" fill-opacity="0.88" stroke="rgba(255,255,255,0.12)"/>
  <text x="240" y="402" text-anchor="middle" fill="#F8FAFC" font-family="Inter, Segoe UI, sans-serif" font-size="22" font-weight="700" letter-spacing="2">THOWFEEK.N</text>
  <text x="240" y="430" text-anchor="middle" fill="#94A3B8" font-family="Inter, Segoe UI, sans-serif" font-size="12" letter-spacing="1.2">UPLOAD PROFILE PHOTO VIA ADMIN PANEL</text>
</svg>"""
    (defaults_dir / "profile-placeholder.svg").write_text(profile_svg, encoding="utf-8")

    market_svg = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" fill="none">
  <defs>
    <linearGradient id="g1" x1="0" y1="0" x2="800" y2="500" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0D1322"/>
      <stop offset="100%" stop-color="#171E36"/>
    </linearGradient>
    <linearGradient id="a1" x1="120" y1="90" x2="680" y2="410" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#38BDF8"/>
      <stop offset="100%" stop-color="#8B5CF6"/>
    </linearGradient>
  </defs>
  <rect width="800" height="500" fill="url(#g1)"/>
  <circle cx="620" cy="120" r="180" fill="#38BDF8" fill-opacity="0.08"/>
  <circle cx="190" cy="400" r="200" fill="#8B5CF6" fill-opacity="0.10"/>
  <rect x="290" y="65" width="220" height="370" rx="28" fill="#0A0F1C" stroke="url(#a1)" stroke-width="2.5"/>
  <rect x="312" y="102" width="176" height="44" rx="12" fill="#131B2E" stroke="rgba(255,255,255,0.08)"/>
  <circle cx="336" cy="124" r="9" fill="#38BDF8"/>
  <rect x="354" y="118" width="110" height="12" rx="6" fill="#94A3B8" fill-opacity="0.45"/>
  <rect x="312" y="164" width="176" height="84" rx="14" fill="#162038" stroke="#38BDF8" stroke-opacity="0.35"/>
  <rect x="328" y="182" width="84" height="12" rx="6" fill="#F8FAFC" fill-opacity="0.85"/>
  <rect x="328" y="204" width="136" height="9" rx="4.5" fill="#94A3B8" fill-opacity="0.5"/>
  <rect x="328" y="222" width="66" height="14" rx="7" fill="#8B5CF6" fill-opacity="0.7"/>
  <rect x="312" y="264" width="176" height="84" rx="14" fill="#131B2E" stroke="rgba(255,255,255,0.08)"/>
  <rect x="328" y="282" width="96" height="12" rx="6" fill="#F8FAFC" fill-opacity="0.8"/>
  <rect x="328" y="304" width="128" height="9" rx="4.5" fill="#94A3B8" fill-opacity="0.5"/>
  <rect x="328" y="322" width="76" height="14" rx="7" fill="#38BDF8" fill-opacity="0.65"/>
  <text x="400" y="396" text-anchor="middle" fill="#F8FAFC" font-family="Inter, Segoe UI, sans-serif" font-size="14" font-weight="700" letter-spacing="2">MARKET VIEW</text>
</svg>"""
    (defaults_dir / "project-market-view.svg").write_text(market_svg, encoding="utf-8")

    nexa_svg = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" fill="none">
  <defs>
    <linearGradient id="g2" x1="0" y1="0" x2="800" y2="500" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0B0F1E"/>
      <stop offset="100%" stop-color="#191330"/>
    </linearGradient>
    <linearGradient id="a2" x1="250" y1="120" x2="550" y2="380" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#8B5CF6"/>
      <stop offset="100%" stop-color="#38BDF8"/>
    </linearGradient>
  </defs>
  <rect width="800" height="500" fill="url(#g2)"/>
  <circle cx="400" cy="235" r="145" stroke="url(#a2)" stroke-opacity="0.22" stroke-width="1.5"/>
  <circle cx="400" cy="235" r="108" stroke="url(#a2)" stroke-opacity="0.45" stroke-width="2"/>
  <circle cx="400" cy="235" r="72" fill="url(#a2)" fill-opacity="0.14" stroke="url(#a2)" stroke-width="2.5"/>
  <path d="M352 235H368L378 205L394 265L408 195L422 255L432 235H448" stroke="#F8FAFC" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="400" y="425" text-anchor="middle" fill="#F8FAFC" font-family="Inter, Segoe UI, sans-serif" font-size="18" font-weight="700" letter-spacing="3">NEXA AI</text>
  <text x="400" y="450" text-anchor="middle" fill="#94A3B8" font-family="Inter, Segoe UI, sans-serif" font-size="12" letter-spacing="1.5">VOICE &amp; TEXT INTELLIGENT ASSISTANT</text>
</svg>"""
    (defaults_dir / "project-nexa-ai.svg").write_text(nexa_svg, encoding="utf-8")

    ctf_svg = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" fill="none">
  <defs>
    <linearGradient id="g3" x1="0" y1="0" x2="800" y2="500" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#090D16"/>
      <stop offset="100%" stop-color="#111C2D"/>
    </linearGradient>
    <linearGradient id="a3" x1="160" y1="100" x2="640" y2="400" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#38BDF8"/>
      <stop offset="100%" stop-color="#8B5CF6"/>
    </linearGradient>
  </defs>
  <rect width="800" height="500" fill="url(#g3)"/>
  <rect x="130" y="75" width="540" height="350" rx="20" fill="#0B111E" stroke="url(#a3)" stroke-width="2"/>
  <circle cx="164" cy="105" r="6" fill="#EF4444" fill-opacity="0.8"/>
  <circle cx="186" cy="105" r="6" fill="#F59E0B" fill-opacity="0.8"/>
  <circle cx="208" cy="105" r="6" fill="#10B981" fill-opacity="0.8"/>
  <path d="M130 132H670" stroke="rgba(255,255,255,0.08)"/>
  <text x="165" y="175" fill="#38BDF8" font-family="JetBrains Mono, Consolas, monospace" font-size="15">$ ./ctf-investigate --target challenge</text>
  <text x="165" y="210" fill="#94A3B8" font-family="JetBrains Mono, Consolas, monospace" font-size="14">[+] Analyzing protocol &amp; binary artifacts...</text>
  <text x="165" y="242" fill="#94A3B8" font-family="JetBrains Mono, Consolas, monospace" font-size="14">[+] Verifying logic &amp; security posture...</text>
  <text x="165" y="274" fill="#8B5CF6" font-family="JetBrains Mono, Consolas, monospace" font-size="14">[&gt;] Status: Continuous Learning &amp; Practice</text>
  <path d="M495 315L545 292L595 315V352C595 382 572 405 545 415C518 405 495 382 495 352V315Z" fill="#8B5CF6" fill-opacity="0.14" stroke="url(#a3)" stroke-width="2"/>
  <text x="165" y="388" fill="#F8FAFC" font-family="Inter, Segoe UI, sans-serif" font-size="18" font-weight="700" letter-spacing="2">CAPTURE THE FLAG (CTF)</text>
</svg>"""
    (defaults_dir / "project-ctf.svg").write_text(ctf_svg, encoding="utf-8")


def _create_default_resume_pdf() -> Path:
    pdf_path = settings.UPLOAD_DIR / "defaults" / "Thowfeek_N_Resume.pdf"
    c = canvas.Canvas(str(pdf_path), pagesize=A4)
    width, height = A4
    margin_x = 20 * mm
    y = height - 22 * mm

    c.setFont("Helvetica-Bold", 20)
    c.drawString(margin_x, y, "THOWFEEK.N")
    y -= 7 * mm

    c.setFont("Helvetica", 10.5)
    c.drawString(
        margin_x,
        y,
        "B.Tech Computer Science and Engineering (IoT) | Tamil Nadu, India | nthowfeekanas@gmail.com",
    )
    y -= 5 * mm
    c.setLineWidth(0.75)
    c.line(margin_x, y, width - margin_x, y)
    y -= 9 * mm

    def write_section(title: str, lines: list[str]) -> None:
        nonlocal y
        c.setFont("Helvetica-Bold", 12)
        c.drawString(margin_x, y, title)
        y -= 5.5 * mm
        c.setFont("Helvetica", 10)
        for line in lines:
            c.drawString(margin_x, y, line)
            y -= 5 * mm
        y -= 4 * mm

    write_section(
        "CAREER OBJECTIVE",
        [
            "To become a skilled technology professional and entrepreneur by continuously improving my",
            "technical knowledge, building innovative applications, exploring cybersecurity, and",
            "developing solutions that solve real-world problems.",
        ],
    )

    write_section(
        "EDUCATION",
        [
            "B.Tech - Computer Science and Engineering (IoT) | Currently Pursuing",
            "Dhanalakshmi Srinivasan University, Perambalur, Tamil Nadu",
        ],
    )

    write_section(
        "TECHNICAL SKILLS",
        [
            "Programming: Java, Python, JavaScript",
            "Frontend: HTML, CSS, React | Android: Android Studio, Java, Kotlin",
            "Backend & Databases: Python, API Integration, Firebase, Supabase, MongoDB",
            "Tools & Other: VS Code, Git, GitHub, Full-Stack Development, Debugging",
        ],
    )

    write_section(
        "PROJECTS",
        [
            "MARKET VIEW (Completed) - Local market information Android application to explore",
            "  nearby shops, product prices, and current offers. [Java, Android Studio, Firebase, Supabase]",
            "NEXA AI (In Development) - AI-powered personal voice assistant designed to interact",
            "  with users through voice and text. [React, Python, MongoDB, AI API]",
            "CAPTURE THE FLAG (CTF) (Learning / Ongoing) - Cybersecurity learning activities",
            "  focused on problem-solving, security challenges, and technical investigation.",
        ],
    )

    write_section(
        "ACTIVITIES & INTERESTS",
        [
            "Activities: IDE Bootcamp, MSME Hackathon, Smart India Hackathon (SIH), CTF Challenges,",
            "  Practical Project Development, Startup & Entrepreneurship Exploration (Trex Group of Company).",
            "Interests: Full-Stack Web Development, Android Development, AI, Cybersecurity & CTF, IoT.",
        ],
    )

    c.save()
    return pdf_path


async def seed_initial_data(db: AsyncIOMotorDatabase) -> None:
    ensure_upload_dirs()
    _create_default_svgs()
    _create_default_resume_pdf()
    now = utc_now()

    # 1. Seed initial admin user if none exists
    existing_admin = await db.admin_users.find_one({"email": settings.ADMIN_EMAIL})
    if not existing_admin:
        await db.admin_users.insert_one(
            {
                "email": settings.ADMIN_EMAIL,
                "name": "Thowfeek.N",
                "password_hash": hash_password(settings.ADMIN_PASSWORD),
                "is_active": True,
                "created_at": now,
                "updated_at": now,
            }
        )

    # 2. Seed profile
    if await db.profiles.count_documents({}) == 0:
        await db.profiles.insert_one(
            {
                "brand_name": "THOWFEEK.N",
                "full_name": "Thowfeek.N",
                "availability_badge": "AVAILABLE FOR OPPORTUNITIES",
                "hero_greeting": "Hi, I'm Thowfeek.N",
                "titles": [
                    "Full-Stack Developer",
                    "Android Developer",
                    "Cybersecurity Enthusiast",
                    "Entrepreneur",
                ],
                "hero_description": (
                    "I am a passionate Computer Science and Engineering student specializing in "
                    "Internet of Things (IoT). I enjoy building innovative web applications, "
                    "Android applications, exploring cybersecurity, and developing technology-driven "
                    "solutions that solve real-world problems."
                ),
                "tagline": "Building Ideas. Developing Solutions. Creating Impact.",
                "about_heading": "About Me",
                "about_paragraphs": [
                    "I'm Thowfeek.N, a B.Tech Computer Science and Engineering (IoT) student at Dhanalakshmi Srinivasan University, Perambalur.",
                    "I am an aspiring Full-Stack Developer and Android Developer with a strong interest in software development, cybersecurity, and emerging technologies.",
                    "I have hands-on experience working with Java, Python, JavaScript, React, Firebase, and Supabase.",
                    "I enjoy learning new technologies, solving technical problems, and developing applications that address real-world challenges.",
                    "Alongside my technical journey, I am exploring entrepreneurship and building my own vision through Trex Group of Company.",
                    "I believe in continuous learning, innovation, teamwork, and turning ideas into reality.",
                ],
                "highlights": [
                    "B.Tech CSE (IoT) Student at Dhanalakshmi Srinivasan University",
                    "Hands-on with Java, Python, JavaScript, React, Firebase & Supabase",
                    "Exploring entrepreneurship through Trex Group of Company",
                    "Active participant in hackathons, bootcamps & CTF challenges",
                ],
                "technical_interests": [
                    "Full-Stack Development",
                    "Android Engineering",
                    "Cybersecurity & CTF",
                    "Artificial Intelligence",
                    "Internet of Things (IoT)",
                    "Entrepreneurship",
                ],
                "career_objective": (
                    "To become a skilled technology professional and entrepreneur by continuously "
                    "improving my technical knowledge, building innovative applications, exploring "
                    "cybersecurity, and developing solutions that solve real-world problems."
                ),
                "location": "Tamil Nadu, India",
                "email": "nthowfeekanas@gmail.com",
                "venture_name": "Trex Group of Company",
                "stats": [],
                "interests": [
                    {
                        "title": "Full-Stack Web Development",
                        "description": "Architecting scalable web applications from modern React interfaces to Python & database backends.",
                        "icon": "Layers",
                    },
                    {
                        "title": "Android Application Development",
                        "description": "Designing intuitive mobile experiences in Android Studio using Java, Kotlin, and cloud services.",
                        "icon": "Smartphone",
                    },
                    {
                        "title": "Artificial Intelligence",
                        "description": "Building intelligent assistants and AI-powered workflows that enhance user interaction.",
                        "icon": "Bot",
                    },
                    {
                        "title": "Cybersecurity & CTF",
                        "description": "Practicing ethical hacking, security investigation, and Capture The Flag problem-solving.",
                        "icon": "ShieldCheck",
                    },
                    {
                        "title": "Internet of Things",
                        "description": "Connecting software intelligence with smart hardware ecosystems and connected devices.",
                        "icon": "Cpu",
                    },
                    {
                        "title": "Entrepreneurship & Startups",
                        "description": "Growing ideas into impactful ventures through Trex Group of Company.",
                        "icon": "Rocket",
                    },
                    {
                        "title": "Innovation and Technology",
                        "description": "Continuously exploring emerging tools to solve practical real-world challenges.",
                        "icon": "Sparkles",
                    },
                ],
                "profile_image_url": "/uploads/defaults/profile-placeholder.svg",
                "created_at": now,
                "updated_at": now,
            }
        )

    # 3. Seed skills (proficiency intentionally None — editable in admin, hidden when null)
    if await db.skills.count_documents({}) == 0:
        skills_seed = [
            {"name": "Java", "category": "Programming", "icon": "Coffee", "proficiency": None, "description": "Object-oriented programming & Android core.", "order": 1},
            {"name": "Python", "category": "Programming", "icon": "Terminal", "proficiency": None, "description": "Backend development, scripting & AI integration.", "order": 2},
            {"name": "JavaScript", "category": "Programming", "icon": "FileCode2", "proficiency": None, "description": "Modern ES6+ web and interactive app logic.", "order": 3},
            {"name": "HTML", "category": "Frontend", "icon": "Code2", "proficiency": None, "description": "Semantic, accessible web markup.", "order": 4},
            {"name": "CSS", "category": "Frontend", "icon": "Palette", "proficiency": None, "description": "Responsive layouts, animations & modern styling.", "order": 5},
            {"name": "React", "category": "Frontend", "icon": "Atom", "proficiency": None, "description": "Component-driven single-page interfaces.", "order": 6},
            {"name": "Android Studio", "category": "Android", "icon": "Smartphone", "proficiency": None, "description": "Native Android app development & debugging.", "order": 7},
            {"name": "Java (Android)", "category": "Android", "icon": "Coffee", "proficiency": None, "description": "Android SDK application development.", "order": 8},
            {"name": "Kotlin", "category": "Android", "icon": "Cpu", "proficiency": None, "description": "Modern Android language fundamentals.", "order": 9},
            {"name": "Python (Backend)", "category": "Backend", "icon": "Server", "proficiency": None, "description": "REST APIs and backend service logic.", "order": 10},
            {"name": "API Integration", "category": "Backend", "icon": "Webhook", "proficiency": None, "description": "Connecting RESTful & AI APIs cleanly.", "order": 11},
            {"name": "Firebase", "category": "Database", "icon": "Flame", "proficiency": None, "description": "Realtime sync, auth & cloud backend.", "order": 12},
            {"name": "Supabase", "category": "Database", "icon": "Database", "proficiency": None, "description": "Postgres data & backend services.", "order": 13},
            {"name": "MongoDB", "category": "Database", "icon": "HardDrive", "proficiency": None, "description": "Flexible document storage for modern apps.", "order": 14},
            {"name": "VS Code", "category": "Tools", "icon": "Code", "proficiency": None, "description": "Primary code editor & debugging environment.", "order": 15},
            {"name": "Git", "category": "Tools", "icon": "GitBranch", "proficiency": None, "description": "Version control & branching workflows.", "order": 16},
            {"name": "GitHub", "category": "Tools", "icon": "Github", "proficiency": None, "description": "Code hosting & collaborative workflows.", "order": 17},
            {"name": "Full-Stack Development", "category": "Other", "icon": "Layers", "proficiency": None, "description": "End-to-end architecture from UI to DB.", "order": 18},
            {"name": "Debugging", "category": "Other", "icon": "Bug", "proficiency": None, "description": "Systematic troubleshooting & root-cause analysis.", "order": 19},
        ]
        for item in skills_seed:
            item["created_at"] = now
            item["updated_at"] = now
        await db.skills.insert_many(skills_seed)

    # 4. Seed projects (no invented URLs)
    if await db.projects.count_documents({}) == 0:
        projects_seed = [
            {
                "name": "MARKET VIEW",
                "slug": "market-view",
                "status": "Completed",
                "category": "Android Development",
                "description": (
                    "A local market information Android application that helps users explore "
                    "nearby shops, product prices, and current offers."
                ),
                "detailed_description": (
                    "MARKET VIEW is an Android application built to bridge local shoppers and neighborhood "
                    "stores. Users can browse nearby shops, compare product prices, and discover active "
                    "local offers in one unified mobile experience backed by Firebase and Supabase."
                ),
                "technologies": ["Java", "Android Studio", "Firebase", "Supabase"],
                "highlights": [
                    "Local shop discovery and structured product pricing",
                    "Real-time offer updates via cloud database integration",
                    "Built for practical everyday local commerce",
                ],
                "thumbnail_url": "/uploads/defaults/project-market-view.svg",
                "github_url": "",
                "live_url": "",
                "featured": True,
                "order": 1,
                "created_at": now,
                "updated_at": now,
            },
            {
                "name": "NEXA AI",
                "slug": "nexa-ai",
                "status": "In Development",
                "category": "Artificial Intelligence",
                "description": (
                    "An AI-powered personal voice assistant inspired by intelligent assistants, "
                    "designed to interact with users through voice and text."
                ),
                "detailed_description": (
                    "NEXA AI is currently in active development as a multi-modal personal assistant "
                    "combining a responsive React interface, a Python backend, MongoDB persistence, "
                    "and AI API integration for seamless voice and text conversations."
                ),
                "technologies": ["React", "Python", "MongoDB", "AI API"],
                "highlights": [
                    "Dual voice and text conversational interaction",
                    "Python backend integrated with MongoDB and AI APIs",
                    "Active iterative development",
                ],
                "thumbnail_url": "/uploads/defaults/project-nexa-ai.svg",
                "github_url": "",
                "live_url": "",
                "featured": True,
                "order": 2,
                "created_at": now,
                "updated_at": now,
            },
            {
                "name": "CAPTURE THE FLAG (CTF)",
                "slug": "capture-the-flag-ctf",
                "status": "Learning / Ongoing",
                "category": "Cybersecurity",
                "description": (
                    "Cybersecurity learning activities focused on problem-solving, security "
                    "challenges, logical thinking, and technical investigation."
                ),
                "detailed_description": (
                    "Ongoing hands-on exploration of Capture The Flag challenges covering security "
                    "fundamentals, technical investigation, logical analysis, and ethical hacking "
                    "problem-solving methodologies."
                ),
                "technologies": ["Cybersecurity", "Ethical Hacking", "Problem Solving"],
                "highlights": [
                    "Practical security challenge investigation",
                    "Analytical & defensive/offensive security thinking",
                    "Continuous skill growth in cybersecurity",
                ],
                "thumbnail_url": "/uploads/defaults/project-ctf.svg",
                "github_url": "",
                "live_url": "",
                "featured": True,
                "order": 3,
                "created_at": now,
                "updated_at": now,
            },
        ]
        await db.projects.insert_many(projects_seed)

    # 5. Seed activities (no invented dates or awards)
    if await db.activities.count_documents({}) == 0:
        activities_seed = [
            {
                "title": "Participated in IDE Bootcamp activities",
                "category": "Innovation & Design",
                "description": "Engaged in Innovation, Design, and Entrepreneurship bootcamp sessions focused on turning ideas into viable technology solutions.",
                "date_label": "",
                "icon": "Lightbulb",
                "order": 1,
            },
            {
                "title": "Participated in MSME Hackathon",
                "category": "Hackathon",
                "description": "Collaborated on problem statements targeting real-world micro, small, and medium enterprise challenges.",
                "date_label": "",
                "icon": "Code2",
                "order": 2,
            },
            {
                "title": "Participated in Smart India Hackathon (SIH) activities",
                "category": "Hackathon",
                "description": "Worked within team-driven Smart India Hackathon innovation tracks to conceptualize and prototype software solutions.",
                "date_label": "",
                "icon": "Cpu",
                "order": 3,
            },
            {
                "title": "Exploring Capture The Flag cybersecurity challenges",
                "category": "Cybersecurity",
                "description": "Practicing technical investigation, logical analysis, and security problem-solving through ongoing CTF exercises.",
                "date_label": "",
                "icon": "Shield",
                "order": 4,
            },
            {
                "title": "Developing practical projects using modern technologies",
                "category": "Engineering",
                "description": "Building real-world web, Android, and AI-driven projects using Java, Python, React, Firebase, Supabase, and MongoDB.",
                "date_label": "",
                "icon": "Layers",
                "order": 5,
            },
            {
                "title": "Exploring startup development and entrepreneurship",
                "category": "Entrepreneurship",
                "description": "Developing an entrepreneurial mindset and building a long-term technology vision through Trex Group of Company.",
                "date_label": "",
                "icon": "Rocket",
                "order": 6,
            },
        ]
        for item in activities_seed:
            item["created_at"] = now
            item["updated_at"] = now
        await db.activities.insert_many(activities_seed)

    # 6. Seed education
    if await db.education.count_documents({}) == 0:
        await db.education.insert_one(
            {
                "degree": "B.Tech – Computer Science and Engineering (IoT)",
                "institution": "Dhanalakshmi Srinivasan University",
                "specialization": "Internet of Things (IoT)",
                "location": "Perambalur, Tamil Nadu",
                "status": "Currently Pursuing",
                "period": "",
                "description": (
                    "Pursuing undergraduate studies in Computer Science and Engineering with a "
                    "specialization in Internet of Things (IoT), alongside practical software "
                    "engineering, Android development, and cybersecurity exploration."
                ),
                "order": 1,
                "created_at": now,
                "updated_at": now,
            }
        )

    # 7. Seed social links (never invent GitHub/LinkedIn URLs; leave configurable in Admin)
    if await db.social_links.count_documents({}) == 0:
        await db.social_links.insert_many(
            [
                {
                    "platform": "github",
                    "label": "GitHub",
                    "url": "",
                    "icon": "Github",
                    "visible": True,
                    "order": 1,
                    "created_at": now,
                    "updated_at": now,
                },
                {
                    "platform": "linkedin",
                    "label": "LinkedIn",
                    "url": "",
                    "icon": "Linkedin",
                    "visible": True,
                    "order": 2,
                    "created_at": now,
                    "updated_at": now,
                },
                {
                    "platform": "email",
                    "label": "Email",
                    "url": "mailto:nthowfeekanas@gmail.com",
                    "icon": "Mail",
                    "visible": True,
                    "order": 3,
                    "created_at": now,
                    "updated_at": now,
                },
            ]
        )

    # 8. Seed site settings
    if await db.site_settings.count_documents({}) == 0:
        await db.site_settings.insert_one(
            {
                "seo_title": "THOWFEEK.N — Full-Stack Developer, Android Developer & Tech Entrepreneur",
                "seo_description": (
                    "Portfolio of Thowfeek.N — B.Tech CSE (IoT) student, Full-Stack & Android "
                    "Developer, Cybersecurity Enthusiast, and Entrepreneur."
                ),
                "contact_heading": "Let's Build Something Together.",
                "contact_description": (
                    "I'm always interested in connecting with developers, entrepreneurs, "
                    "innovators, and technology enthusiasts."
                ),
                "footer_note": "Building Ideas. Developing Solutions. Creating Impact.",
                "show_stats": False,
                "resume_url": "/uploads/defaults/Thowfeek_N_Resume.pdf",
                "resume_filename": "Thowfeek_N_Resume.pdf",
                "created_at": now,
                "updated_at": now,
            }
        )
