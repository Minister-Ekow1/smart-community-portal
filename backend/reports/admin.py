from django.contrib import admin
from .models import Report, ReportActivity


class ReportActivityInline(admin.TabularInline):
    model = ReportActivity
    extra = 0
    readonly_fields = ('created_at',)


@admin.register(Report)
class ReportAdmin(admin.ModelAdmin):
    list_display = ('reference', 'title', 'kind', 'priority', 'status', 'assigned_department', 'updated_at')
    list_filter = ('kind', 'priority', 'status')
    search_fields = ('reference', 'title', 'location', 'reporter_name')
    inlines = [ReportActivityInline]
