from rest_framework.permissions import AllowAny
from rest_framework.viewsets import ModelViewSet
from accounts.permissions import IsAdministrator
from .models import Announcement
from .serializers import AnnouncementSerializer


class AnnouncementViewSet(ModelViewSet):
    queryset = Announcement.objects.all()
    serializer_class = AnnouncementSerializer
    pagination_class = None

    def get_permissions(self):
        return [AllowAny()] if self.action in {'list', 'retrieve'} else [IsAdministrator()]
