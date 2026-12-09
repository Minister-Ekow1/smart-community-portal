from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsPortalStaff(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and (request.user.is_superuser or request.user.role in {'administrator', 'staff', 'viewer'}))

    def has_object_permission(self, request, view, obj):
        if request.method in SAFE_METHODS:
            return self.has_permission(request, view)
        return request.user.is_superuser or request.user.role in {'administrator', 'staff'}
