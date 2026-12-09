from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    class Role(models.TextChoices):
        ADMINISTRATOR = 'administrator', 'Administrator'
        STAFF = 'staff', 'Staff'
        VIEWER = 'viewer', 'Viewer'

    email = models.EmailField(unique=True)
    role = models.CharField(max_length=20, choices=Role.choices, default=Role.VIEWER)
    department = models.ForeignKey('departments.Department', null=True, blank=True, on_delete=models.SET_NULL, related_name='members')
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username']

    @property
    def display_name(self):
        return self.get_full_name() or self.username

    def save(self, *args, **kwargs):
        if self.is_superuser:
            self.role = self.Role.ADMINISTRATOR
        self.is_staff = self.is_superuser or self.role in {self.Role.ADMINISTRATOR, self.Role.STAFF}
        super().save(*args, **kwargs)
