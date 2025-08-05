from django.urls import path
from . import views

urlpatterns = [
    # Public listing views
    path('', views.ListingListView.as_view(), name='listing_list'),
    path('<int:pk>/', views.ListingDetailView.as_view(), name='listing_detail'),
    path('search-filters/', views.search_filters, name='search_filters'),
    
    # Listing management
    path('create/', views.ListingCreateView.as_view(), name='listing_create'),
    path('<int:pk>/update/', views.ListingUpdateView.as_view(), name='listing_update'),
    path('<int:pk>/delete/', views.ListingDeleteView.as_view(), name='listing_delete'),
    path('my-listings/', views.MyListingsView.as_view(), name='my_listings'),
    
    # Admin approval
    path('pending/', views.PendingListingsView.as_view(), name='pending_listings'),
    path('<int:pk>/approve/', views.approve_listing, name='approve_listing'),
    
    # Interest system
    path('interest/', views.InterestCreateView.as_view(), name='create_interest'),
    path('interests/', views.InterestListView.as_view(), name='interest_list'),
    
    # Image upload
    path('images/upload/', views.ListingImageUploadView.as_view(), name='upload_image'),
]