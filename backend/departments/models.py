from django.db import models


class Department(models.Model):
    name = models.CharField(max_length=120, unique=True)
    description = models.TextField(blank=True)
    contact_information = models.CharField(max_length=255, blank=True)

    def __str__(self):
        return self.name
