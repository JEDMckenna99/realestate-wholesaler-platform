from rest_framework import generics, permissions
from rest_framework.response import Response
from .models import NotificationPreference, EmailNotification
from .serializers import NotificationPreferenceSerializer, EmailNotificationSerializer

class NotificationPreferenceView(generics.RetrieveUpdateAPIView):
    serializer_class = NotificationPreferenceSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_object(self):
        preference, created = NotificationPreference.objects.get_or_create(
            user=self.request.user
        )
        return preference

class NotificationHistoryView(generics.ListAPIView):
    serializer_class = EmailNotificationSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        return EmailNotification.objects.filter(
            recipient=self.request.user
        ).order_by('-created_at')