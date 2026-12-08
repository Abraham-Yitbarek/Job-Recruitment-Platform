
from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from django.utils import timezone
from django.utils.text import slugify

from apps.companies.models import Company, CompanyMembership
from apps.jobs.models import Job, JobCategory


class Command(BaseCommand):
    help = "Create the five original HireHub sample job listings."

    @transaction.atomic
    def handle(self, *args, **options):
        User = get_user_model()

        try:
            creator = User.objects.get(
                email="abrahamyitbarek67@gmail.com"
            )
        except User.DoesNotExist:
            raise CommandError(
                "The selected creator account does not exist."
            )

        now = timezone.now()

        sample_data = [
            {
                "title": "Senior Software Engineer",
                "company": "EthioTech Solutions",
                "industry": "Information Technology",
                "category": "Technology",
                "employment_type": Job.EmploymentType.FULL_TIME,
                "location_type": Job.LocationType.HYBRID,
                "experience_level": Job.ExperienceLevel.SENIOR,
                "min_experience_years": 5,
                "max_experience_years": 8,
                "city": "Addis Ababa",
                "show_salary": False,
                "description": (
                    "EthioTech Solutions is looking for an experienced "
                    "Senior Software Engineer to design, develop, and "
                    "maintain reliable software applications. The successful "
                    "candidate will work with a talented engineering team "
                    "to build scalable digital solutions."
                ),
                "responsibilities": (
                    "Design and develop scalable software applications.\n"
                    "Review code and maintain software quality.\n"
                    "Collaborate with designers and other engineers.\n"
                    "Identify and resolve technical issues.\n"
                    "Contribute to technical architecture decisions."
                ),
                "requirements": (
                    "At least 5 years of software development experience.\n"
                    "Strong knowledge of Python, JavaScript, or similar "
                    "programming languages.\n"
                    "Experience with databases and REST APIs.\n"
                    "Strong problem-solving and communication skills."
                ),
            },
            {
                "title": "UI/UX Product Designer",
                "company": "Creative Digital Agency",
                "industry": "Design and Digital Services",
                "category": "Design",
                "employment_type": Job.EmploymentType.FULL_TIME,
                "location_type": Job.LocationType.REMOTE,
                "experience_level": Job.ExperienceLevel.MID,
                "min_experience_years": 2,
                "max_experience_years": 5,
                "city": "Addis Ababa",
                "show_salary": False,
                "description": (
                    "Creative Digital Agency is seeking a creative UI/UX "
                    "Product Designer to create intuitive and attractive "
                    "digital experiences. You will collaborate with product "
                    "managers and developers to turn ideas into user-friendly "
                    "products."
                ),
                "responsibilities": (
                    "Create wireframes, prototypes, and user interfaces.\n"
                    "Conduct user research and usability testing.\n"
                    "Develop and maintain design systems.\n"
                    "Collaborate with developers and product teams."
                ),
                "requirements": (
                    "At least 2 years of UI/UX design experience.\n"
                    "Experience with Figma or similar design tools.\n"
                    "Understanding of responsive design principles.\n"
                    "A portfolio demonstrating design projects."
                ),
            },
            {
                "title": "Financial Analyst",
                "company": "East Africa Finance",
                "industry": "Financial Services",
                "category": "Finance",
                "employment_type": Job.EmploymentType.FULL_TIME,
                "location_type": Job.LocationType.ONSITE,
                "experience_level": Job.ExperienceLevel.MID,
                "min_experience_years": 2,
                "max_experience_years": 5,
                "city": "Addis Ababa",
                "show_salary": True,
                "salary_min": 25000,
                "salary_max": 40000,
                "salary_period": Job.SalaryPeriod.MONTHLY,
                "description": (
                    "East Africa Finance is looking for a detail-oriented "
                    "Financial Analyst to support financial planning, "
                    "reporting, and business decision-making."
                ),
                "responsibilities": (
                    "Prepare financial reports and forecasts.\n"
                    "Analyze financial performance and trends.\n"
                    "Support budgeting and financial planning.\n"
                    "Identify opportunities to improve financial efficiency."
                ),
                "requirements": (
                    "Degree in Finance, Accounting, Economics, or a related "
                    "field.\n"
                    "At least 2 years of relevant experience.\n"
                    "Strong analytical and numerical skills.\n"
                    "Good knowledge of spreadsheets and financial reporting."
                ),
            },
            {
                "title": "Digital Marketing Specialist",
                "company": "Growth Media Ethiopia",
                "industry": "Marketing and Advertising",
                "category": "Marketing",
                "employment_type": Job.EmploymentType.CONTRACT,
                "location_type": Job.LocationType.REMOTE,
                "experience_level": Job.ExperienceLevel.JUNIOR,
                "min_experience_years": 1,
                "max_experience_years": 3,
                "city": "",
                "show_salary": False,
                "description": (
                    "Growth Media Ethiopia is seeking a Digital Marketing "
                    "Specialist to support online marketing campaigns, "
                    "improve brand visibility, and grow audience engagement."
                ),
                "responsibilities": (
                    "Plan and manage digital marketing campaigns.\n"
                    "Create and schedule social media content.\n"
                    "Monitor campaign performance and prepare reports.\n"
                    "Support search engine optimization activities."
                ),
                "requirements": (
                    "At least 1 year of digital marketing experience.\n"
                    "Knowledge of social media platforms and digital "
                    "advertising.\n"
                    "Good writing and communication skills.\n"
                    "Understanding of digital marketing analytics."
                ),
            },
            {
                "title": "Human Resources Manager",
                "company": "Horizon Business Group",
                "industry": "Business Services",
                "category": "Human Resources",
                "employment_type": Job.EmploymentType.FULL_TIME,
                "location_type": Job.LocationType.ONSITE,
                "experience_level": Job.ExperienceLevel.SENIOR,
                "min_experience_years": 5,
                "max_experience_years": 10,
                "city": "Addis Ababa",
                "show_salary": False,
                "description": (
                    "Horizon Business Group is looking for an experienced "
                    "Human Resources Manager to lead people operations, "
                    "support organizational development, and maintain "
                    "effective HR practices."
                ),
                "responsibilities": (
                    "Manage recruitment and employee onboarding.\n"
                    "Develop and implement HR policies.\n"
                    "Support employee performance management.\n"
                    "Handle employee relations and HR administration.\n"
                    "Coordinate training and development initiatives."
                ),
                "requirements": (
                    "Degree in Human Resources, Business Administration, "
                    "or a related field.\n"
                    "At least 5 years of HR experience.\n"
                    "Strong leadership and communication skills.\n"
                    "Knowledge of employment practices and HR procedures."
                ),
            },
        ]

        created_companies = 0
        created_categories = 0
        created_jobs = 0
        updated_jobs = 0

        for item in sample_data:
            company_slug = slugify(item["company"])
            category_slug = slugify(item["category"])
            job_slug = slugify(item["title"])

            category, category_created = JobCategory.objects.get_or_create(
                slug=category_slug,
                defaults={
                    "name": item["category"],
                    "description": f"Jobs in {item['category']}.",
                    "is_active": True,
                },
            )

            if category_created:
                created_categories += 1

            company, company_created = Company.objects.get_or_create(
                slug=company_slug,
                defaults={
                    "name": item["company"],
                    "industry": item["industry"],
                    "country": "Ethiopia",
                    "city": "Addis Ababa",
                    "verification_status": (
                        Company.VerificationStatus.VERIFIED
                    ),
                    "verified_at": now,
                },
            )

            if company_created:
                created_companies += 1

            # Ensure these sample companies are publicly verified.
            company.verification_status = (
                Company.VerificationStatus.VERIFIED
            )

            if not company.verified_at:
                company.verified_at = now

            company.save(
                update_fields=["verification_status", "verified_at"]
            )

            CompanyMembership.objects.get_or_create(
                company=company,
                user=creator,
                defaults={
                    "role": CompanyMembership.Role.OWNER,
                    "status": CompanyMembership.Status.ACTIVE,
                    "joined_at": now,
                },
            )

            job_defaults = {
                "company": company,
                "category": category,
                "created_by": creator,
                "title": item["title"],
                "description": item["description"],
                "responsibilities": item["responsibilities"],
                "requirements": item["requirements"],
                "location_type": item["location_type"],
                "country": "Ethiopia",
                "region": "Addis Ababa",
                "city": item["city"],
                "employment_type": item["employment_type"],
                "experience_level": item["experience_level"],
                "min_experience_years": item["min_experience_years"],
                "max_experience_years": item["max_experience_years"],
                "show_salary": item["show_salary"],
                "salary_currency": "ETB",
                "salary_min": item.get("salary_min"),
                "salary_max": item.get("salary_max"),
                "salary_period": item.get("salary_period", ""),
                "status": Job.Status.PUBLISHED,
                "published_at": now,
                "vacancies": 1,
            }

            job, job_created = Job.objects.update_or_create(
                company=company,
                slug=job_slug,
                defaults=job_defaults,
            )

            if job_created:
                created_jobs += 1
            else:
                updated_jobs += 1

            self.stdout.write(
                self.style.SUCCESS(
                    f"Processed: {job.title} - {company.name}"
                )
            )

        self.stdout.write("")
        self.stdout.write(
            self.style.SUCCESS("Sample job seeding completed!")
        )
        self.stdout.write(f"New companies: {created_companies}")
        self.stdout.write(f"New categories: {created_categories}")
        self.stdout.write(f"New jobs: {created_jobs}")
        self.stdout.write(f"Updated jobs: {updated_jobs}")
        self.stdout.write(
            "All five sample jobs are published under verified companies."
        )