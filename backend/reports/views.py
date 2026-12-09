from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import status
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.viewsets import ModelViewSet
from accounts.models import User
from departments.models import Department
from .models import Report, ReportActivity
from .permissions import IsPortalStaff
from .serializers import AdminReportSerializer, PublicReportSerializer, ReportDetailSerializer


class ReportViewSet(ModelViewSet):
    queryset = Report.objects.select_related('assigned_department', 'assigned_staff').prefetch_related('activities__user').all()
    lookup_field = 'pk'

    def get_permissions(self):
        return [AllowAny()] if self.action == 'create' else [IsPortalStaff()]

    def get_serializer_class(self):
        if self.action == 'create':
            return PublicReportSerializer
        if self.action == 'retrieve':
            return ReportDetailSerializer
        return AdminReportSerializer

    def get_queryset(self):
        queryset = super().get_queryset()
        params = self.request.query_params
        for field in ('status', 'priority', 'kind', 'ward'):
            if params.get(field):
                queryset = queryset.filter(**{field: params[field]})
        if search := params.get('search'):
            from django.db.models import Q
            queryset = queryset.filter(Q(title__icontains=search) | Q(reference__icontains=search) | Q(location__icontains=search))
        ordering = params.get('ordering', '-updated_at')
        if ordering.lstrip('-') in {'created_at', 'updated_at', 'priority'}:
            queryset = queryset.order_by(ordering)
        return queryset

    def _activity(self, report, action, description):
        ReportActivity.objects.create(report=report, user=self.request.user, action=action, description=description)

    @action(detail=True, methods=['post'])
    def assign(self, request, pk=None):
        report = self.get_object()
        department_name = request.data.get('department', '').strip()
        if department_name:
            report.assigned_department, _ = Department.objects.get_or_create(name=department_name)
        report.assigned_team = request.data.get('team', '').strip()
        staff_name = request.data.get('staff', '').strip()
        report.assigned_staff = User.objects.filter(email=staff_name).first() if staff_name else None
        report.status = Report.Status.ASSIGNED
        report.save()
        self._activity(report, 'Assignment updated', f"Assigned to {report.assigned_department or 'an unassigned department'}.")
        return Response(ReportDetailSerializer(report, context={'request': request}).data)

    @action(detail=True, methods=['post'], url_path='status')
    def update_status(self, request, pk=None):
        report = self.get_object()
        new_status = request.data.get('status')
        if new_status not in Report.Status.values:
            return Response({'detail': 'Invalid report status.'}, status=status.HTTP_400_BAD_REQUEST)
        report.status = new_status
        if new_status == Report.Status.RESOLVED:
            report.resolved_at = timezone.now()
        report.save()
        self._activity(report, f'Status changed to {report.get_status_display()}', request.data.get('note') or 'Status updated by municipal staff.')
        return Response(ReportDetailSerializer(report, context={'request': request}).data)

    @action(detail=True, methods=['post'])
    def escalate(self, request, pk=None):
        request.data._mutable = True if hasattr(request.data, '_mutable') else False
        request.data['status'] = Report.Status.ESCALATED
        return self.update_status(request, pk)

    @action(detail=True, methods=['post'])
    def resolve(self, request, pk=None):
        request.data._mutable = True if hasattr(request.data, '_mutable') else False
        request.data['status'] = Report.Status.RESOLVED
        return self.update_status(request, pk)
