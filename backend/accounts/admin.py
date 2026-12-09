from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User


@admin.register(User)
class PortalUserAdmin(UserAdmin):
    fieldsets = UserAdmin.fieldsets + (('Municipal profile', {'fields': ('role', 'department')}),)
    add_fieldsets = UserAdmin.add_fieldsets + (('Municipal profile', {'fields': ('email', 'role', 'department')}),)
    list_display = ('email', 'username', 'role', 'department', 'is_active', 'is_staff')
    list_filter = ('role', 'department', 'is_active', 'is_staff')
