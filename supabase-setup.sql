-- RX MED VISION - Complete Supabase PostgreSQL Schema & Migration Setup
-- Run this in your Supabase SQL Editor.

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================================
-- 1. Create Tables
-- =====================================================================

-- Website Settings Table
CREATE TABLE IF NOT EXISTS public.website_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    website_name TEXT NOT NULL DEFAULT 'RX MED VISION',
    logo_url TEXT,
    hero_title TEXT DEFAULT 'KCET, COMEDK & NEET Expert Counseling Partner',
    hero_tagline TEXT DEFAULT 'Transparent, Accurate, and Error-Free Guidance',
    hero_description TEXT DEFAULT 'We don''t just show cutoffs. We hand-craft your preference sheets, analyze reservation trends, and guide you step-by-step into your dream MBBS, BDS, BAMS, Veterinary, or Pharmacy college. Secure your future with our expert advisory trust.',
    phone TEXT NOT NULL DEFAULT '+91 87221 97924',
    email TEXT NOT NULL DEFAULT 'support@rxmedvision.com',
    whatsapp_number TEXT NOT NULL DEFAULT '+91 87221 97924',
    social_links JSONB DEFAULT '{"youtube": "", "telegram": "", "instagram": ""}'::jsonb,
    footer_links JSONB DEFAULT '[]'::jsonb,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Announcements Table (Scrolling Alerts)
CREATE TABLE IF NOT EXISTS public.announcements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    text TEXT NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT true,
    speed INT NOT NULL DEFAULT 15,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Users Profile Table (Links to Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('super_admin', 'admin', 'sub_admin')),
    phone TEXT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'disabled')),
    permissions TEXT[] DEFAULT '{}'::TEXT[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- PDF Products Table (E-books & Guides)
CREATE TABLE IF NOT EXISTS public.pdf_products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    description TEXT,
    category TEXT NOT NULL CHECK (category IN ('free', 'paid')),
    price NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    file_url TEXT,
    storage_path TEXT,
    thumbnail TEXT,
    is_featured BOOLEAN NOT NULL DEFAULT false,
    is_published BOOLEAN NOT NULL DEFAULT true,
    download_count INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Counselling Plans Table (Support Packages)
CREATE TABLE IF NOT EXISTS public.counselling_plans (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    price NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    original_price NUMERIC(10,2),
    features TEXT[] DEFAULT '{}'::TEXT[],
    best_for TEXT,
    display_order INT NOT NULL DEFAULT 1,
    is_published BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Booking Requests Table (Student Enrollment)
CREATE TABLE IF NOT EXISTS public.booking_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    plan_id UUID REFERENCES public.counselling_plans(id) ON DELETE SET NULL,
    plan_name TEXT NOT NULL,
    student_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT NOT NULL,
    exam TEXT NOT NULL,
    rank TEXT NOT NULL,
    marks TEXT NOT NULL,
    category TEXT NOT NULL,
    preferred_course TEXT NOT NULL,
    preferred_college TEXT,
    question TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'completed', 'rejected')),
    admin_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Contact Messages Table (Student Enquiries)
CREATE TABLE IF NOT EXISTS public.contact_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'read', 'resolved')),
    admin_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Admin Activity Logs Table
CREATE TABLE IF NOT EXISTS public.admin_activity_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    admin_name TEXT NOT NULL,
    action TEXT NOT NULL,
    module TEXT NOT NULL,
    old_data JSONB,
    new_data JSONB,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- =====================================================================
-- 2. Row Level Security (RLS) Enablement
-- =====================================================================

ALTER TABLE public.website_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pdf_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.counselling_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_activity_logs ENABLE ROW LEVEL SECURITY;

-- =====================================================================
-- 3. RLS Security Policies
-- =====================================================================

-- Helper Security Functions (Determining Admin Status)
CREATE OR REPLACE FUNCTION public.is_admin(user_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
    u_role TEXT;
    u_status TEXT;
    u_email TEXT;
BEGIN
    -- Get email from auth.jwt()
    u_email := auth.jwt() ->> 'email';
    
    -- If it's one of our core super admin emails, bypass and allow!
    IF u_email IN (
      'sagar03sh@gmail.com',
      'akashgoudapatil8@gmail.com',
      'whitecoatkannadiga@gmail.com'
    ) THEN
      RETURN TRUE;
    END IF;

    SELECT role, status INTO u_role, u_status FROM public.users WHERE id = user_id;
    RETURN (u_role IN ('super_admin', 'admin', 'sub_admin') AND u_status = 'active');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3a. Website Settings Policies
CREATE POLICY "Public read website_settings" ON public.website_settings 
    FOR SELECT USING (true);

CREATE POLICY "Admin write website_settings" ON public.website_settings 
    FOR ALL USING (public.is_admin(auth.uid()));

-- 3b. Announcements Policies
CREATE POLICY "Public read announcements" ON public.announcements 
    FOR SELECT USING (is_active = true);

CREATE POLICY "Admin write announcements" ON public.announcements 
    FOR ALL USING (public.is_admin(auth.uid()));

-- 3c. Users Policies
CREATE POLICY "Users read own profile" ON public.users 
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Admins read all user profiles" ON public.users 
    FOR SELECT USING (public.is_admin(auth.uid()));

CREATE POLICY "Super Admins write user profiles" ON public.users 
    FOR ALL USING (
        (auth.jwt() ->> 'email') IN (
            'sagar03sh@gmail.com',
            'akashgoudapatil8@gmail.com',
            'whitecoatkannadiga@gmail.com'
        )
        OR EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND role = 'super_admin' AND status = 'active'
        )
    );

-- 3d. PDF Products Policies
CREATE POLICY "Public read published products" ON public.pdf_products 
    FOR SELECT USING (is_published = true);

CREATE POLICY "Admin write products" ON public.pdf_products 
    FOR ALL USING (public.is_admin(auth.uid()));

-- 3e. Counselling Plans Policies
CREATE POLICY "Public read published plans" ON public.counselling_plans 
    FOR SELECT USING (is_published = true);

CREATE POLICY "Admin write plans" ON public.counselling_plans 
    FOR ALL USING (public.is_admin(auth.uid()));

-- 3f. Booking Requests Policies
CREATE POLICY "Public insert booking" ON public.booking_requests 
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Admin manage bookings" ON public.booking_requests 
    FOR ALL USING (public.is_admin(auth.uid()));

-- 3g. Contact Messages Policies
CREATE POLICY "Public insert contacts" ON public.contact_messages 
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Admin manage contacts" ON public.contact_messages 
    FOR ALL USING (public.is_admin(auth.uid()));

-- 3h. Admin Activity Logs Policies
CREATE POLICY "Super admin read logs" ON public.admin_activity_logs 
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND role = 'super_admin' AND status = 'active'
        )
    );

CREATE POLICY "Admin write logs" ON public.admin_activity_logs 
    FOR INSERT WITH CHECK (public.is_admin(auth.uid()));

-- =====================================================================
-- 4. Initial Seed Data
-- =====================================================================

-- Insert Default Website Settings row
INSERT INTO public.website_settings (id, website_name, phone, email, whatsapp_number)
VALUES (
    'd8a9e6fc-580f-488f-b98a-241fa023e10c',
    'RX MED VISION',
    '+91 87221 97924',
    'support@rxmedvision.com',
    '+91 87221 97924'
) ON CONFLICT DO NOTHING;

-- Insert Default Scrolling Announcement
INSERT INTO public.announcements (id, text, is_active, speed)
VALUES (
    'e6b8c8d8-fa9b-4b10-8b01-5231c2e4ef1a',
    '🔥 KCET 2026 Registration counseling notifications are now live. Book premium mentorship slot today! 🔥',
    true,
    15
) ON CONFLICT DO NOTHING;

-- =====================================================================
-- 5. YouTube Management Section (Tables, Policies & Seeds)
-- =====================================================================

-- YouTube Channel Table
CREATE TABLE IF NOT EXISTS public.youtube_channel (
    id TEXT PRIMARY KEY DEFAULT 'single',
    channel_name TEXT NOT NULL DEFAULT 'RX MED VISION',
    channel_url TEXT NOT NULL DEFAULT 'https://youtube.com/@rxmedvision',
    channel_handle TEXT NOT NULL DEFAULT '@rxmedvision',
    channel_id TEXT NOT NULL DEFAULT '',
    logo TEXT,
    banner TEXT,
    description TEXT,
    btn_enabled BOOLEAN NOT NULL DEFAULT true,
    btn_text TEXT NOT NULL DEFAULT 'Subscribe on YouTube',
    btn_color TEXT NOT NULL DEFAULT '#ef4444',
    btn_icon TEXT NOT NULL DEFAULT 'Youtube',
    open_new_tab BOOLEAN NOT NULL DEFAULT true,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- YouTube Videos Table
CREATE TABLE IF NOT EXISTS public.youtube_videos (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    youtube_url TEXT NOT NULL,
    embed_url TEXT NOT NULL,
    thumbnail TEXT NOT NULL,
    description TEXT,
    category TEXT NOT NULL DEFAULT 'General',
    tags TEXT[] DEFAULT '{}'::TEXT[],
    featured BOOLEAN NOT NULL DEFAULT false,
    pinned BOOLEAN NOT NULL DEFAULT false,
    is_short BOOLEAN NOT NULL DEFAULT false,
    status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published')),
    publish_date TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    display_order INT NOT NULL DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.youtube_channel ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.youtube_videos ENABLE ROW LEVEL SECURITY;

-- Select policies
CREATE POLICY "Public read youtube_channel" ON public.youtube_channel FOR SELECT USING (true);
CREATE POLICY "Public read youtube_videos" ON public.youtube_videos FOR SELECT USING (true);

-- Admin policies
CREATE POLICY "Admin write youtube_channel" ON public.youtube_channel FOR ALL USING (public.is_admin(auth.uid()));
CREATE POLICY "Admin write youtube_videos" ON public.youtube_videos FOR ALL USING (public.is_admin(auth.uid()));

-- Grants (To allow public postgrest access)
GRANT SELECT ON public.youtube_channel TO anon, authenticated;
GRANT ALL ON public.youtube_channel TO authenticated;
GRANT SELECT ON public.youtube_videos TO anon, authenticated;
GRANT ALL ON public.youtube_videos TO authenticated;

-- Initial Seed Data
INSERT INTO public.youtube_channel (
    id, channel_name, channel_url, channel_handle, channel_id, logo, banner, description, btn_enabled, btn_text, btn_color, btn_icon, open_new_tab
) VALUES (
    'single',
    'RX MED VISION',
    'https://youtube.com/@rxmedvision',
    '@rxmedvision',
    'UC_xxxx',
    'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=200',
    '',
    'India''s premier digital medical counselling consultancy and educational resources platform. Led by Sagar Sir and a core team of top senior medical counsellors, we have helped thousands of students decode KCET, COMEDK, and NEET UG counseling complexities.',
    true,
    'Visit YouTube Channel',
    '#ef4444',
    'Youtube',
    true
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.youtube_videos (
    id, title, youtube_url, embed_url, thumbnail, description, category, tags, featured, pinned, is_short, status, display_order
) VALUES
('yt_1', 'How to lock choices in NEET UG Counselling – Step-by-Step Guide', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'https://www.youtube.com/embed/dQw4w9WgXcQ', 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=600', 'Learn the exact method of medical choices selection and lock your college options safely in NEET UG. Sagar Sir explains common errors students make and how to prevent options loss.', 'NEET Counselling', ARRAY['NEET UG', 'Choice Filling', 'Medical Counselling'], true, true, false, 'published', 1),
('yt_2', 'KCET State Quota vs All India Quota: Which is better for low score?', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'https://www.youtube.com/embed/dQw4w9WgXcQ', 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&q=80&w=600', 'In this video we compare cutoffs and registration processes for state quota versus national AIQ, showing rank optimization cases.', 'State Quota', ARRAY['KCET', 'AIQ', 'Counselling'], true, false, false, 'published', 2),
('yt_3', 'Short: NEET UG cutoff drop expectation!', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'https://www.youtube.com/embed/dQw4w9WgXcQ', 'https://images.unsplash.com/photo-1507668077129-56e32842fceb?auto=format&fit=crop&q=80&w=600', 'Quick check of category cutoff drops expected for AIQ Government MBBS seats this year.', 'Shorts', ARRAY['NEET', 'Cutoffs', 'Shorts'], false, false, true, 'published', 3)
ON CONFLICT (id) DO NOTHING;

