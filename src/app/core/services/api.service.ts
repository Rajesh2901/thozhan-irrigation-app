import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import {
  Product, SubsidyCalculationInput, SubsidyCalculationResult,
  BlogPost, Testimonial, ContactFormData, QuoteLead,
  DashboardStats, ApiPage
} from '../models/interfaces';

const API_BASE = '/api/v1';

const FALLBACK_PRODUCTS: Product[] = [
  {
    id: 1,
    title_en: 'Drip Irrigation Kit',
    title_ta: 'சொட்டு நீர் பாசனம்',
    desc: 'Precision root-zone water & fertigation kit with HDPE main line, 16mm inline drip laterals, disc filter & Venturi injector.',
    price_numeric: 24500,
    price_unit_text: '/ Acre',
    icon_class: 'fa-faucet-drip',
    image_url: '/photos/drip.png',
    is_subsidy_eligible: true
  },
  {
    id: 2,
    title_en: 'Sprinkler Micro Head System',
    title_ta: 'தெளிப்பு நீர் பாசனம்',
    desc: 'Uniform overhead misting network with quick-coupling HDPE pipes, risers, brass nozzles & control valves.',
    price_numeric: 18200,
    price_unit_text: '/ Acre',
    icon_class: 'fa-cloud-showers-heavy',
    image_url: '/photos/sprinkler.png',
    is_subsidy_eligible: true
  },
  {
    id: 3,
    title_en: 'Rain Gun Irrigation System',
    title_ta: 'மழை துப்பாக்கி பாசனம்',
    desc: 'High-throw 360° rotating water cannon covering 15–30m radius for sugarcane, maize & fodder.',
    price_numeric: 32000,
    price_unit_text: '/ Acre',
    icon_class: 'fa-cloud-showers-water',
    image_url: '/photos/raingun.png',
    is_subsidy_eligible: true
  },
  {
    id: 4,
    title_en: 'Solar Agri Pump Integration',
    title_ta: 'சோலார் பம்ப் செட்',
    desc: 'Grid-independent 3HP–10HP solar PV pumping array with MPPT controller coupled directly to drip networks.',
    price_numeric: 85000,
    price_unit_text: '/ Unit',
    icon_class: 'fa-solar-panel',
    image_url: '/photos/solar.png',
    is_subsidy_eligible: true
  }
];

const FALLBACK_TESTIMONIALS: Testimonial[] = [
  {
    id: 1,
    name: 'K. Murugesan',
    role: 'Vegetable & Tomato Farmer',
    content: 'Thozhan Irrigation handled our PMKSY 100% subsidy paperwork with zero hassle. Yield improved by 35% in our Dindigul farm.',
    rating: 5,
    avatar_url: null,
    district: 'Dindigul'
  },
  {
    id: 2,
    name: 'S. Selvaraj',
    role: 'Sugarcane Grower',
    content: 'The Rain Gun system cut our water requirement in half. Excellent after-sales service and genuine fittings.',
    rating: 5,
    avatar_url: null,
    district: 'Karur'
  },
  {
    id: 3,
    name: 'A. Meenakshi',
    role: 'Moringa & Coconut Planter',
    content: 'Solar pump integration with drip system has completely freed us from EB power cut worries.',
    rating: 5,
    avatar_url: null,
    district: 'Madurai'
  }
];

function unwrapList<T>(res: T[] | ApiPage<T> | null | undefined): T[] {
  if (!res) return [];
  if (Array.isArray(res)) return res;
  if (Array.isArray((res as ApiPage<T>).results)) return (res as ApiPage<T>).results;
  return [];
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);

  // ── Products ──────────────────────────────────────────────
  getProducts(): Observable<Product[]> {
    return this.http.get<Product[] | ApiPage<Product>>(`${API_BASE}/products/`).pipe(
      map(res => {
        const list = unwrapList(res);
        return list.length > 0 ? list : FALLBACK_PRODUCTS;
      }),
      catchError(() => of(FALLBACK_PRODUCTS))
    );
  }

  getProduct(id: number): Observable<Product | null> {
    return this.http.get<Product>(`${API_BASE}/products/${id}/`).pipe(
      catchError(() => of(FALLBACK_PRODUCTS.find(p => p.id === id) ?? null))
    );
  }

  createProduct(data: Partial<Product>): Observable<Product> {
    return this.http.post<Product>(`${API_BASE}/admin/products/`, data);
  }

  updateProduct(id: number, data: Partial<Product>): Observable<Product> {
    return this.http.put<Product>(`${API_BASE}/admin/products/${id}/`, data);
  }

  deleteProduct(id: number): Observable<void> {
    return this.http.delete<void>(`${API_BASE}/admin/products/${id}/`);
  }

  // ── Subsidy Calculator ────────────────────────────────────
  calculateSubsidy(data: SubsidyCalculationInput): Observable<SubsidyCalculationResult> {
    return this.http.post<SubsidyCalculationResult>(`${API_BASE}/calculate/`, data);
  }

  // ── Blog ──────────────────────────────────────────────────
  getBlogPosts(search = ''): Observable<BlogPost[]> {
    let params = new HttpParams();
    if (search) params = params.set('search', search);
    return this.http.get<BlogPost[] | ApiPage<BlogPost>>(`${API_BASE}/blog/`, { params }).pipe(
      map(res => unwrapList(res)),
      catchError(() => of([]))
    );
  }

  getBlogPost(slug: string): Observable<BlogPost | null> {
    return this.http.get<BlogPost>(`${API_BASE}/blog/${slug}/`).pipe(
      catchError(() => of(null))
    );
  }

  createBlogPost(data: Partial<BlogPost>): Observable<BlogPost> {
    return this.http.post<BlogPost>(`${API_BASE}/admin/blog/`, data);
  }

  updateBlogPost(id: number, data: Partial<BlogPost>): Observable<BlogPost> {
    return this.http.put<BlogPost>(`${API_BASE}/admin/blog/${id}/`, data);
  }

  deleteBlogPost(id: number): Observable<void> {
    return this.http.delete<void>(`${API_BASE}/admin/blog/${id}/`);
  }

  // ── Testimonials ──────────────────────────────────────────
  getTestimonials(): Observable<Testimonial[]> {
    return this.http.get<Testimonial[] | ApiPage<Testimonial>>(`${API_BASE}/testimonials/`).pipe(
      map(res => {
        const list = unwrapList(res);
        return list.length > 0 ? list : FALLBACK_TESTIMONIALS;
      }),
      catchError(() => of(FALLBACK_TESTIMONIALS))
    );
  }

  // ── Contact Form ──────────────────────────────────────────
  submitContact(data: ContactFormData): Observable<{ status: string; message: string }> {
    return this.http.post<{ status: string; message: string }>(`${API_BASE}/contact/`, data);
  }

  // ── Admin: Leads ──────────────────────────────────────────
  getQuoteLeads(search = '', status = ''): Observable<QuoteLead[]> {
    let params = new HttpParams();
    if (search) params = params.set('search', search);
    if (status && status !== 'ALL') params = params.set('status', status);
    return this.http.get<QuoteLead[] | ApiPage<QuoteLead>>(`${API_BASE}/admin/quotes/`, { params }).pipe(
      map(res => unwrapList(res)),
      catchError(() => of([]))
    );
  }

  updateQuoteLeadStatus(id: number, status: string): Observable<QuoteLead> {
    return this.http.patch<QuoteLead>(`${API_BASE}/admin/quotes/${id}/`, { status });
  }

  // ── Dashboard Stats ───────────────────────────────────────
  getDashboardStats(): Observable<DashboardStats> {
    return this.http.get<DashboardStats>(`${API_BASE}/stats/`).pipe(
      catchError(() => of({ total_installations: 1200, total_farmers: 850, districts_covered: 18, years_experience: 14 }))
    );
  }

  // ── Admin Stats ───────────────────────────────────────────────
  getAdminStats(): Observable<any> {
    return this.http.get<any>(`${API_BASE}/admin/stats/`).pipe(
      catchError(() => of(null))
    );
  }

  // ── Health Check ──────────────────────────────────────────────
  healthCheck(): Observable<any> {
    return this.http.get<any>(`${API_BASE}/health/`).pipe(
      catchError(() => of({ status: 'error' }))
    );
  }

  // ── Contact Inquiries (Admin) ─────────────────────────────────
  getContactInquiries(search = '', status = ''): Observable<any[]> {
    let params = new HttpParams();
    if (search) params = params.set('search', search);
    if (status && status !== 'ALL') params = params.set('status', status);
    return this.http.get<any[] | ApiPage<any>>(`${API_BASE}/admin/contacts/`, { params }).pipe(
      map(res => unwrapList(res)),
      catchError(() => of([]))
    );
  }

  updateContactStatus(id: number, status: string): Observable<any> {
    return this.http.patch<any>(`${API_BASE}/admin/contacts/${id}/`, { status });
  }
}
