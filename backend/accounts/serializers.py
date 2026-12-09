from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from .models import User


class UserSerializer(serializers.ModelSerializer):
    name = serializers.CharField(source='display_name', read_only=True)
    department = serializers.CharField(source='department.name', read_only=True, allow_null=True)
    role = serializers.SerializerMethodField()

    def get_role(self, user):
        return User.Role.ADMINISTRATOR if user.is_superuser else user.role

    class Meta:
        model = User
        fields = ('id', 'name', 'email', 'role', 'department')


class CreateUserSerializer(serializers.ModelSerializer):
    name = serializers.CharField(write_only=True, max_length=150)
    password = serializers.CharField(write_only=True, min_length=12, style={'input_type': 'password'})
    department = serializers.CharField(required=False, allow_blank=True, write_only=True)

    class Meta:
        model = User
        fields = ('name', 'email', 'password', 'role', 'department')

    def validate_password(self, value):
        validate_password(value)
        return value

    def create(self, validated_data):
        from departments.models import Department
        name = validated_data.pop('name').strip()
        department_name = validated_data.pop('department', '').strip()
        password = validated_data.pop('password')
        first_name, _, last_name = name.partition(' ')
        department = None
        if department_name:
            department, _ = Department.objects.get_or_create(name=department_name)
        user = User.objects.create_user(
            username=validated_data['email'], email=validated_data['email'], password=password,
            first_name=first_name, last_name=last_name, department=department, **{key: value for key, value in validated_data.items() if key != 'email'},
        )
        return user
