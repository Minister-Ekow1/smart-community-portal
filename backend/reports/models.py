import uuid
from django.conf import settings
from django.db import models


class Report(models.Model):
    class Kind(models.TextChoices):
        WASTE = 'waste', 'Waste'; COMPLAINT = 'complaint', 'Complaint'; SUGGESTION = 'suggestion', 'Suggestion'; EMERGENCY = 'emergency', 'Emergency'
    class Priority(models.TextChoices):
        LOW = 'low', 'Low'; MEDIUM = 'medium', 'Medium'; HIGH = 'high', 'High'; URGENT = 'urgent', 'Urgent'
    class Status(models.TextChoices):
        PENDING = 'pending', 'Pending'; ASSIGNED = 'assigned', 'Assigned'; IN_PROGRESS = 'in_progress', 'In Progress'; ESCALATED = 'escalated', 'Escalated'; RESOLVED = 'resolved', 'Resolved'; CLOSED = 'closed', 'Closed'

    reference = models.CharField(max_length=20, unique=True, editable=False)
    kind = models.CharField(max_length=20, choices=Kind.choices)
    title = models.CharField(max_length=160)
    description = models.TextField()
    reporter_name = models.CharField(max_length=120)
    reporter_email = models.EmailField(blank=True)
    reporter_phone = models.CharField(max_length=40, blank=True)
    location = models.CharField(max_length=255)
    ward = models.CharField(max_length=120, blank=True)
    priority = models.CharField(max_length=20, choices=Priority.choices, default=Priority.MEDIUM)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)
    assigned_department = models.ForeignKey('departments.Department', null=True, blank=True, on_delete=models.SET_NULL, related_name='reports')
    assigned_team = models.CharField(max_length=120, blank=True)
    assigned_staff = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name='assigned_reports')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    resolved_at = models.DateTimeField(null=True, blank=True)

    def save(self, *args, **kwargs):
        if not self.reference:
            self.reference = f'SC-{uuid.uuid4().hex[:8].upper()}'
        super().save(*args, **kwargs)


class ReportActivity(models.Model):
    report = models.ForeignKey(Report, on_delete=models.CASCADE, related_name='activities')
    user = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL)
    action = models.CharField(max_length=120)
    description = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
