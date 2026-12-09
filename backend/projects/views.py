from rest_framework.permissions import AllowAny
from rest_framework.viewsets import ModelViewSet
from accounts.permissions import IsAdministrator
from .models import Project
from .serializers import ProjectSerializer


class ProjectViewSet(ModelViewSet):
    queryset = Project.objects.all()
    serializer_class = ProjectSerializer
    pagination_class = None

    def get_permissions(self):
        return [AllowAny()] if self.action in {'list', 'retrieve'} else [IsAdministrator()]
