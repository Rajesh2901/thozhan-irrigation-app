from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

# Admin-only router (requires staff auth)
admin_router = DefaultRouter()
admin_router.register(r'products', views.ProductAdminViewSet, basename='admin-products')
admin_router.register(r'quotes',   views.QuoteRequestViewSet, basename='admin-quotes')
admin_router.register(r'contacts', views.ContactInquiryViewSet, basename='admin-contacts')
admin_router.register(r'blog',     views.BlogAdminViewSet,    basename='admin-blog')

urlpatterns = [
    # ── Public Endpoints ────────────────────────────
    path('products/',         views.ProductListView.as_view(),      name='product-list'),
    path('products/<int:pk>/', views.ProductDetailView.as_view(),   name='product-detail'),
    path('calculate/',        views.CalculateSubsidyAPIView.as_view(), name='calculate'),
    path('blog/',             views.BlogListView.as_view(),         name='blog-list'),
    path('blog/<slug:slug>/', views.BlogDetailView.as_view(),       name='blog-detail'),
    path('testimonials/',     views.TestimonialListView.as_view(),  name='testimonials'),
    path('contact/',          views.ContactFormView.as_view(),      name='contact'),
    path('stats/',            views.DashboardStatsView.as_view(),   name='stats'),
    path('health/',           views.HealthCheckView.as_view(),      name='health-check'),

    # ── Admin-Protected Endpoints ────────────────────
    path('auth/change-password/', views.AdminChangePasswordView.as_view(), name='admin-change-password'),
    path('admin/me/',             views.AdminMeView.as_view(),             name='admin-me'),
    path('admin/stats/',          views.AdminDashboardStatsView.as_view(), name='admin-stats'),
    path('admin/', include(admin_router.urls)),
]
