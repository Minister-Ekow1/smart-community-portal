from rest_framework.permissions import AllowAny
from rest_framework.viewsets import ModelViewSet
from accounts.permissions import IsAdministrator
from .models import Event
from .serializers import EventSerializer


class EventViewSet(ModelViewSet):
    queryset = Event.objects.all()
    serializer_class = EventSerializer
    pagination_class = None

    def get_permissions(self):
        return [AllowAny()] if self.action in {'list', 'retrieve'} else [IsAdministrator()]
