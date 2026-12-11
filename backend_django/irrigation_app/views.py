import logging
from rest_framework import viewsets, status, generics, filters
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAdminUser, AllowAny
from rest_framework.throttling import AnonRateThrottle, UserRateThrottle
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from django.views.generic import TemplateView
from django.shortcuts import get_object_or_404
from .models import Product, SubsidyRule, QuoteRequest, ContactInquiry, BlogPost, Testimonial
from .serializers import (
    ProductSerializer,
    SubsidyRuleSerializer,
    CalculateSubsidyInputSerializer,
    QuoteRequestSerializer,
    BlogPostListSerializer,
    BlogPostDetailSerializer,
    BlogPostWriteSerializer,
    TestimonialSerializer,
    ContactFormSerializer,
    ContactInquiryAdminSerializer,
)

logger = logging.getLogger(__name__)


# ─────────────────────────────────────────────
# HEALTH CHECK
# ─────────────────────────────────────────────

class HealthCheckView(APIView):
    """GET /api/v1/health/ — Liveness probe for load balancer and monitoring."""
    permission_classes = [AllowAny]
    def get(self, request):
        from django.db import connection
        try:
            connection.ensure_connection()
            db_ok = True
        except Exception:
            db_ok = False
        return Response({
            "status": "healthy" if db_ok else "degraded",
            "database": "connected" if db_ok else "error",
            "version": "2.0.0",
        }, status=status.HTTP_200_OK if db_ok else status.HTTP_503_SERVICE_UNAVAILABLE)


# ─────────────────────────────────────────────
# RATE LIMITING THROTTLES
# ─────────────────────────────────────────────

class SubsidyCalculateThrottle(AnonRateThrottle):
    rate = '30/minute'
    scope = 'calculate'


class ContactFormThrottle(AnonRateThrottle):
    rate = '15/minute'
    scope = 'contact'


# ─────────────────────────────────────────────
# PRODUCTS
# ─────────────────────────────────────────────

class ProductListView(generics.ListAPIView):
    """
    GET /api/v1/products/
    Returns the full irrigation equipment catalog.
    """
    queryset         = Product.objects.all().order_by('order', 'id')
    serializer_class = ProductSerializer
    permission_classes = [AllowAny]


class ProductDetailView(generics.RetrieveAPIView):
    """
    GET /api/v1/products/<id>/
    Returns a single product by ID.
    """
    queryset         = Product.objects.all()
    serializer_class = ProductSerializer
    permission_classes = [AllowAny]


class ProductAdminViewSet(viewsets.ModelViewSet):
    """
    Admin CRUD for products.
    GET    /api/v1/admin/products/
    POST   /api/v1/admin/products/
    GET    /api/v1/admin/products/<id>/
    PUT    /api/v1/admin/products/<id>/
    PATCH  /api/v1/admin/products/<id>/
    DELETE /api/v1/admin/products/<id>/
    """
    queryset           = Product.objects.all().order_by('order', 'id')
    serializer_class   = ProductSerializer
    permission_classes = [IsAdminUser]
    filter_backends    = [filters.SearchFilter, filters.OrderingFilter]
    search_fields      = ['title_en', 'title_ta', 'desc']
    ordering_fields    = ['order', 'price_numeric', 'id']
    ordering           = ['order', 'id']


# ─────────────────────────────────────────────
# SUBSIDY CALCULATOR
# ─────────────────────────────────────────────

class CalculateSubsidyAPIView(APIView):
    """
    POST /api/v1/calculate/
    Computes Tamil Nadu Government subsidy brackets and saves a lead quote.
    """
    permission_classes = [AllowAny]
    throttle_classes    = [SubsidyCalculateThrottle]

    def post(self, request):
        serializer = CalculateSubsidyInputSerializer(data=request.data)
        if not serializer.is_valid():
            logger.warning("Subsidy calculation validation failed: %s", serializer.errors)
            return Response({"status": "error", "errors": serializer.errors},
                            status=status.HTTP_400_BAD_REQUEST)

        data        = serializer.validated_data
        product     = get_object_or_404(Product, id=data['product_id'])
        land_acres  = data['land_size_acres']
        project_cost = round(product.price_numeric * land_acres, 2)

        # ── Government Subsidy Tiers ──────────────────────────────────
        if land_acres <= 5.0:
            subsidy_pct  = 100
            tier_label   = "100% Grant — Small Farmer (சிறு/குறு விவசாயி)"
            explanation  = "Under 5 Acres: Tamil Nadu Govt covers the full installation cost under the PMKSY small farmer scheme."
        elif land_acres <= 12.0:
            subsidy_pct  = 75
            tier_label   = "75% Grant — Other Farmer"
            explanation  = "5.1–12 Acres: 75% cost covered under TN Horticulture Dept scheme. You pay only 25%."
        else:
            subsidy_pct  = 50
            tier_label   = "50% Custom Plan (>12 Acres)"
            explanation  = "Above 12 Acres: 50% subsidy available. Contact us for a custom phased installation plan."

        subsidy_amount      = round(project_cost * (subsidy_pct / 100.0), 2)
        farmer_contribution = max(0.0, round(project_cost - subsidy_amount, 2))

        # Save lead for admin review
        quote = QuoteRequest.objects.create(
            farmer_name              = data['farmer_name'],
            phone_number             = data.get('phone_number', '9489528432'),
            district                 = data.get('district', 'Dindigul'),
            product                  = product,
            land_size_acres          = land_acres,
            estimated_project_cost   = project_cost,
            projected_subsidy_amount = subsidy_amount,
            farmer_contribution      = farmer_contribution,
            subsidy_percent          = subsidy_pct,
        )
        logger.info("New quote #%s created for %s (%s acres)", quote.id, data['farmer_name'], land_acres)

        return Response({
            "status":               "success",
            "quote_id":             quote.id,
            "farmer_name":          quote.farmer_name,
            "product_title":        product.title_en,
            "land_acres":           land_acres,
            "project_cost":         project_cost,
            "subsidy_amount":       subsidy_amount,
            "farmer_contribution":  farmer_contribution,
            "subsidy_percent":      subsidy_pct,
            "tier_label":           tier_label,
            "explanation":          explanation,
        }, status=status.HTTP_200_OK)


# ─────────────────────────────────────────────
# BLOG
# ─────────────────────────────────────────────

class BlogListView(generics.ListAPIView):
    """
    GET /api/v1/blog/
    Returns published blog posts (newest first). Supports ?search= query param.
    """
    queryset         = BlogPost.objects.filter(published=True)
    serializer_class = BlogPostListSerializer
    permission_classes = [AllowAny]
    filter_backends  = [filters.SearchFilter]
    search_fields    = ['title', 'summary', 'author', 'tags']


class BlogDetailView(generics.RetrieveAPIView):
    """
    GET /api/v1/blog/<slug>/
    Returns a single published blog post with full content.
    """
    queryset         = BlogPost.objects.filter(published=True)
    serializer_class = BlogPostDetailSerializer
    permission_classes = [AllowAny]
    lookup_field     = 'slug'


class BlogAdminViewSet(viewsets.ModelViewSet):
    """
    Admin CRUD for blog posts.
    POST   /api/v1/admin/blog/
    PUT    /api/v1/admin/blog/<id>/
    DELETE /api/v1/admin/blog/<id>/
    Requires Django admin session or token auth.
    """
    queryset = BlogPost.objects.all()
    permission_classes = [IsAdminUser]

    def get_serializer_class(self):
        if self.action in ['create', 'update', 'partial_update']:
            return BlogPostWriteSerializer
        return BlogPostDetailSerializer


# ─────────────────────────────────────────────
# TESTIMONIALS
# ─────────────────────────────────────────────

class TestimonialListView(generics.ListAPIView):
    """
    GET /api/v1/testimonials/
    Returns active customer testimonials sorted by order field.
    """
    queryset         = Testimonial.objects.filter(is_active=True)
    serializer_class = TestimonialSerializer
    permission_classes = [AllowAny]


# ─────────────────────────────────────────────
# CONTACT FORM & INQUIRIES
# ─────────────────────────────────────────────

class ContactFormView(APIView):
    """
    POST /api/v1/contact/
    Validates and records a contact form submission into ContactInquiry.
    Returns success confirmation or field-level validation errors.
    """
    permission_classes = [AllowAny]
    throttle_classes   = [ContactFormThrottle]

    def post(self, request):
        serializer = ContactFormSerializer(data=request.data)
        if not serializer.is_valid():
            return Response({"status": "error", "errors": serializer.errors},
                            status=status.HTTP_400_BAD_REQUEST)

        inquiry = serializer.save()
        logger.info("Saved contact inquiry #%s from %s <%s> — %s (%s)",
                    inquiry.id, inquiry.name, inquiry.email, inquiry.subject, inquiry.district)

        return Response({
            "status":  "success",
            "message": "நன்றி! We'll contact you within 24 hours.",
            "inquiry_id": inquiry.id,
        }, status=status.HTTP_201_CREATED)


class ContactInquiryViewSet(viewsets.ModelViewSet):
    """
    Admin CRUD for inbound farmer/customer inquiries.
    GET    /api/v1/admin/contacts/
    GET    /api/v1/admin/contacts/<id>/
    PATCH  /api/v1/admin/contacts/<id>/
    DELETE /api/v1/admin/contacts/<id>/
    """
    queryset           = ContactInquiry.objects.all().order_by('-created_at')
    serializer_class   = ContactInquiryAdminSerializer
    permission_classes = [IsAdminUser]
    filter_backends    = [filters.SearchFilter, filters.OrderingFilter]
    search_fields      = ['name', 'phone', 'district', 'subject', 'status']
    ordering_fields    = ['created_at', 'status', 'district']
    ordering           = ['-created_at']


# ─────────────────────────────────────────────
# ADMIN — QUOTES DASHBOARD
# ─────────────────────────────────────────────

class QuoteRequestViewSet(viewsets.ModelViewSet):
    """
    Admin CRUD for farmer subsidy quotes and lead lifecycle.
    GET    /api/v1/admin/quotes/         — list all farmer leads
    GET    /api/v1/admin/quotes/<id>/    — single lead detail
    PATCH  /api/v1/admin/quotes/<id>/    — update status (PENDING->APPROVED->COMPLETED)
    DELETE /api/v1/admin/quotes/<id>/    — remove lead
    """
    queryset           = QuoteRequest.objects.all().order_by('-created_at')
    serializer_class   = QuoteRequestSerializer
    permission_classes = [IsAdminUser]
    filter_backends    = [filters.SearchFilter, filters.OrderingFilter]
    search_fields      = ['farmer_name', 'phone_number', 'district', 'status']
    ordering_fields    = ['created_at', 'status', 'land_size_acres', 'estimated_project_cost']
    ordering           = ['-created_at']


# ─────────────────────────────────────────────
# DASHBOARD STATS (public summary)
# ─────────────────────────────────────────────

class DashboardStatsView(APIView):
    """GET /api/v1/stats/ — Real database aggregations for the home page stats strip."""
    permission_classes = [AllowAny]

    def get(self, request):
        from django.db.models import Count
        completed_count = QuoteRequest.objects.filter(status='COMPLETED').count()
        farmer_count = QuoteRequest.objects.values('farmer_name').distinct().count()
        return Response({
            "total_installations": max(completed_count, 0),
            "total_farmers": max(farmer_count, 0),
            "districts_covered": QuoteRequest.objects.values('district').distinct().count() or 18,
            "years_experience": 3,  # Founded 2023, verified since-2023 value
            "total_pending": QuoteRequest.objects.filter(status='PENDING').count(),
            "total_approved": QuoteRequest.objects.filter(status='APPROVED').count(),
        })


class AdminDashboardStatsView(APIView):
    """GET /api/v1/admin/stats/ — Full admin dashboard statistics."""
    permission_classes = [IsAdminUser]

    def get(self, request):
        from django.db.models import Sum, Count
        from django.utils import timezone
        from datetime import timedelta
        today = timezone.now()
        week_ago = today - timedelta(days=7)
        month_ago = today - timedelta(days=30)

        quotes = QuoteRequest.objects.all()
        return Response({
            "total_quotes": quotes.count(),
            "pending_quotes": quotes.filter(status='PENDING').count(),
            "approved_quotes": quotes.filter(status='APPROVED').count(),
            "completed_quotes": quotes.filter(status='COMPLETED').count(),
            "rejected_quotes": quotes.filter(status='REJECTED').count(),
            "new_this_week": quotes.filter(created_at__gte=week_ago).count(),
            "new_this_month": quotes.filter(created_at__gte=month_ago).count(),
            "total_subsidy_value": float(quotes.aggregate(total=Sum('projected_subsidy_amount'))['total'] or 0),
            "total_project_value": float(quotes.aggregate(total=Sum('estimated_project_cost'))['total'] or 0),
            "total_contacts": ContactInquiry.objects.count(),
            "new_contacts_week": ContactInquiry.objects.filter(created_at__gte=week_ago).count(),
            "unresolved_contacts": ContactInquiry.objects.filter(status='NEW').count(),
            "total_products": Product.objects.count(),
            "total_blog_posts": BlogPost.objects.filter(published=True).count(),
            "top_districts": list(
                quotes.values('district')
                .annotate(count=Count('id'))
                .order_by('-count')[:5]
            ),
        })


class AdminMeView(APIView):
    """GET /api/v1/admin/me/ — Returns authenticated admin identity & role flags."""
    permission_classes = [IsAdminUser]

    def get(self, request):
        u = request.user
        return Response({
            "username": u.username,
            "email": u.email,
            "is_superuser": bool(u.is_superuser),
            "is_staff": bool(u.is_staff),
        })


class AdminChangePasswordView(APIView):
    """POST /api/v1/auth/change-password/ — Authenticated admin password rotation."""
    permission_classes = [IsAdminUser]

    def post(self, request):
        current_password = request.data.get("current_password", "")
        new_password = request.data.get("new_password", "")

        if not current_password or not new_password:
            return Response(
                {"detail": "Current password and new password are required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = request.user
        if not user.check_password(current_password):
            return Response(
                {"detail": "Current password is incorrect."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            validate_password(new_password, user=user)
        except DjangoValidationError as exc:
            return Response(
                {"detail": " ".join(exc.messages)},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user.set_password(new_password)
        user.save(update_fields=["password"])
        logger.info("Admin password rotated for user %s", user.username)
        return Response({"status": "password_updated"})


# ─────────────────────────────────────────────
# LEGACY TEMPLATE VIEW (kept for backwards compat)
# ─────────────────────────────────────────────

class DashboardView(TemplateView):
    template_name = "dashboard.html"

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context.update({
            'products':      Product.objects.all(),
            'total_quotes':  QuoteRequest.objects.count(),
            'company_owner': "ஜெயசந்திரன் (Jayachandran)",
            'phone':         "94895 28432",
            'email':         "thozhanirrigation@gmail.com",
            'gstin':         "33BSXPJ5723P1ZX",
            'address':       "21-A, Vijaya Nagar, SSI ITI College, Seelapadi, Dindigul - 624 004",
        })
        return context
