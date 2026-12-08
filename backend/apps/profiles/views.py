
from rest_framework import generics, permissions

from .models import (
    Education,
    Experience,
    JobSeekerProfile,
    Language,
    Skill,
    UserLanguage,
    UserSkill,
)
from .serializers import (
    EducationSerializer,
    ExperienceSerializer,
    JobSeekerProfileSerializer,
    LanguageSerializer,
    SkillSerializer,
    UserLanguageSerializer,
    UserSkillSerializer,
)


class JobSeekerProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = JobSeekerProfileSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        profile, _ = JobSeekerProfile.objects.get_or_create(
            user=self.request.user
        )
        return profile


# --------------------------------------------------
# EDUCATION
# --------------------------------------------------

class EducationListCreateView(generics.ListCreateAPIView):
    serializer_class = EducationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Education.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class EducationDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = EducationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Education.objects.filter(user=self.request.user)


# --------------------------------------------------
# EXPERIENCE
# --------------------------------------------------

class ExperienceListCreateView(generics.ListCreateAPIView):
    serializer_class = ExperienceSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Experience.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class ExperienceDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = ExperienceSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Experience.objects.filter(user=self.request.user)


# --------------------------------------------------
# SKILL CATALOGUE
# --------------------------------------------------

class SkillCatalogListView(generics.ListAPIView):
    serializer_class = SkillSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Skill.objects.filter(is_active=True).order_by("name")


# --------------------------------------------------
# USER SKILLS
# --------------------------------------------------

class UserSkillListCreateView(generics.ListCreateAPIView):
    serializer_class = UserSkillSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return UserSkill.objects.filter(
            user=self.request.user
        ).select_related("skill")

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class UserSkillDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = UserSkillSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return UserSkill.objects.filter(user=self.request.user)


# --------------------------------------------------
# LANGUAGE CATALOGUE
# --------------------------------------------------

class LanguageCatalogListView(generics.ListAPIView):
    serializer_class = LanguageSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Language.objects.all().order_by("name")


# --------------------------------------------------
# USER LANGUAGES
# --------------------------------------------------

class UserLanguageListCreateView(generics.ListCreateAPIView):
    serializer_class = UserLanguageSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return UserLanguage.objects.filter(
            user=self.request.user
        ).select_related("language")

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    def get_queryset(self):
        return UserLanguage.objects.filter(
            user=self.request.user
        ).select_related("language")


class UserLanguageDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = UserLanguageSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return UserLanguage.objects.filter(user=self.request.user)