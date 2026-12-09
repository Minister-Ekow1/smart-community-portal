from rest_framework import serializers
from .models import Report, ReportActivity


class ReportActivitySerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.display_name', read_only=True, allow_null=True)

    class Meta:
        model = ReportActivity
        fields = ('id', 'action', 'description', 'created_at', 'user_name')


class PublicReportSerializer(serializers.ModelSerializer):
    name = serializers.CharField(write_only=True)
    email = serializers.EmailField(write_only=True, required=False, allow_blank=True)
    phone = serializers.CharField(write_only=True, required=False, allow_blank=True)
    priority = serializers.CharField(required=False, default=Report.Priority.MEDIUM)
    title = serializers.CharField(required=False, allow_blank=True, max_length=160)

    class Meta:
        model = Report
        fields = ('kind', 'name', 'email', 'phone', 'location', 'description', 'priority', 'title')

    def create(self, validated_data):
        validated_data['reporter_name'] = validated_data.pop('name')
        validated_data['reporter_email'] = validated_data.pop('email', '')
        validated_data['reporter_phone'] = validated_data.pop('phone', '')
        validated_data['title'] = validated_data.get('title') or f"{validated_data['kind'].replace('_', ' ').title()} report"
        report = Report.objects.create(**validated_data)
        ReportActivity.objects.create(report=report, action='Report submitted', description='Submitted through the public portal.')
        return report

    def validate_priority(self, value):
        normalized = value.lower()
        if normalized not in Report.Priority.values:
            raise serializers.ValidationError('Choose low, medium, high, or urgent.')
        return normalized

    def to_representation(self, instance):
        return {'reference': instance.reference, 'created_at': instance.created_at}


class AdminReportSerializer(serializers.ModelSerializer):
    assigned_department = serializers.CharField(source='assigned_department.name', read_only=True, allow_null=True)
    assigned_staff = serializers.EmailField(source='assigned_staff.email', read_only=True, allow_null=True)

    class Meta:
        model = Report
        fields = ('id', 'reference', 'title', 'kind', 'location', 'ward', 'priority', 'status', 'assigned_department', 'assigned_team', 'assigned_staff', 'created_at', 'updated_at')


class ReportDetailSerializer(AdminReportSerializer):
    activities = ReportActivitySerializer(many=True, read_only=True)

    class Meta(AdminReportSerializer.Meta):
        fields = AdminReportSerializer.Meta.fields + ('description', 'reporter_name', 'reporter_email', 'reporter_phone', 'resolved_at', 'activities')
