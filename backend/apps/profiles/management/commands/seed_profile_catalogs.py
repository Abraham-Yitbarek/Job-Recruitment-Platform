
from django.core.management.base import BaseCommand
from django.utils.text import slugify

from apps.profiles.models import Skill, Language


SKILLS = [
    "Python",
    "JavaScript",
    "TypeScript",
    "Java",
    "C++",
    "C#",
    "PHP",
    "Ruby",
    "Go",
    "Rust",
    "Django",
    "React",
    "Node.js",
    "Vue.js",
    "Angular",
    "HTML",
    "CSS",
    "Tailwind CSS",
    "SQL",
    "PostgreSQL",
    "MySQL",
    "MongoDB",
    "Git",
    "Docker",
    "Kubernetes",
    "AWS",
    "Microsoft Azure",
    "Google Cloud",
    "REST API Development",
    "Machine Learning",
    "Data Analysis",
    "Artificial Intelligence",
    "Cybersecurity",
    "UI/UX Design",
    "Graphic Design",
    "Project Management",
    "Business Analysis",
    "Communication",
    "Leadership",
    "Problem Solving",
    "Teamwork",
    "Critical Thinking",
    "Time Management",
    "Digital Marketing",
    "SEO",
    "Content Writing",
    "Accounting",
    "Financial Analysis",
    "Sales",
    "Customer Service",
]

LANGUAGES = [
    "English",
    "Amharic",
    "Afaan Oromo",
    "Tigrinya",
    "Somali",
    "Arabic",
    "French",
    "Spanish",
    "German",
    "Italian",
    "Portuguese",
    "Chinese",
    "Japanese",
    "Korean",
    "Hindi",
    "Swahili",
    "Turkish",
    "Russian",
    "Dutch",
    "Greek",
]


class Command(BaseCommand):
    help = "Populate HireHub skill and language catalogues."

    def create_skill(self, name):
        existing = Skill.objects.filter(name=name).first()

        if existing:
            return False

        base_slug = slugify(name) or "skill"
        unique_slug = base_slug
        counter = 2

        while Skill.objects.filter(slug=unique_slug).exists():
            unique_slug = f"{base_slug}-{counter}"
            counter += 1

        Skill.objects.create(
            name=name,
            slug=unique_slug,
            is_active=True,
        )

        return True

    def handle(self, *args, **options):
        skills_created = 0
        languages_created = 0

        for name in SKILLS:
            if self.create_skill(name):
                skills_created += 1

        for name in LANGUAGES:
            _, created = Language.objects.get_or_create(name=name)

            if created:
                languages_created += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"Catalogue seeding completed. "
                f"New skills: {skills_created}. "
                f"New languages: {languages_created}."
            )
        )