from django.db import models


class Announcement(models.Model):
    class Audience(models.TextChoices):
        EVERYONE = 'everyone', 'Everyone'
        RESIDENTS = 'residents', 'Residents'
        STAFF = 'staff', 'Staff'

    title = models.CharField(max_length=160)
    summary = models.TextField()
    audience = models.CharField(max_length=20, choices=Audience.choices, default=Audience.EVERYONE)
    published = models.BooleanField(default=False)
    published_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-updated_at']

    def __str__(self):
        return self.title
