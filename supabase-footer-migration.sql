-- RX MED VISION - Supabase Footer CMS DB Setup & Schema Migration
-- Run this in your Supabase SQL Editor to configure persistent dynamic footers.

-- =====================================================================
-- 1. Create Tables
-- =====================================================================

-- Footer Settings Table (Design, Visibility, Copyright)
CREATE TABLE IF NOT EXISTS public.footer_settings (
    id TEXT PRIMARY KEY DEFAULT 'single',
    copyright TEXT DEFAULT '© 2026 RX MED VISION. All Rights Reserved.',
    
    -- Design theme fields
    color_bg TEXT DEFAULT '#020617',
    color_headings TEXT DEFAULT '#ffffff',
    color_description TEXT DEFAULT '#94a3b8',
    color_links TEXT DEFAULT '#94a3b8',
    color_hover TEXT DEFAULT '#3b82f6',
    color_divider TEXT DEFAULT '#0f172a',
    color_borders TEXT DEFAULT '#1e293b',
    font_heading_size TEXT DEFAULT 'sm',
    font_text_size TEXT DEFAULT 'xs',
    font_weight TEXT DEFAULT 'semibold',
    letter_spacing TEXT DEFAULT 'wider',
    line_height TEXT DEFAULT 'relaxed',
    spacing_top_padding TEXT DEFAULT 'py-10',
    spacing_bottom_padding TEXT DEFAULT 'py-6',
    spacing_column_gap TEXT DEFAULT 'gap-8',
    spacing_section_gap TEXT DEFAULT 'space-y-4',

    -- Visibility toggle fields
    enable_cta BOOLEAN DEFAULT true,
    enable_company BOOLEAN DEFAULT true,
    enable_counselling_hub BOOLEAN DEFAULT true,
    enable_policy BOOLEAN DEFAULT true,
    enable_support BOOLEAN DEFAULT true,
    enable_social BOOLEAN DEFAULT true,
    enable_copyright BOOLEAN DEFAULT true,
    enable_bottom_tags BOOLEAN DEFAULT true,
    
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Footer Company Profile Table
CREATE TABLE IF NOT EXISTS public.footer_company (
    id TEXT PRIMARY KEY DEFAULT 'single',
    logo TEXT DEFAULT '🩺',
    name TEXT DEFAULT 'RX MED VISION',
    tagline TEXT DEFAULT 'Medical Education Expert',
    description TEXT,
    short_description TEXT,
    brand_color TEXT DEFAULT '#3b82f6',
    logo_size TEXT DEFAULT 'md',
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Footer Newsletter / CTA Card Table
CREATE TABLE IF NOT EXISTS public.footer_cta (
    id TEXT PRIMARY KEY DEFAULT 'single',
    heading TEXT,
    description TEXT,
    primary_button_text TEXT,
    primary_button_url TEXT,
    secondary_button_text TEXT,
    secondary_button_url TEXT,
    background_color TEXT DEFAULT '#020617',
    button_colors TEXT DEFAULT 'blue',
    enabled BOOLEAN DEFAULT true,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Footer Directory links (Counselling Hub links)
CREATE TABLE IF NOT EXISTS public.footer_links (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    url TEXT NOT NULL,
    enabled BOOLEAN DEFAULT true,
    display_order INT DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Footer Compliance / Legal links
CREATE TABLE IF NOT EXISTS public.footer_policy_links (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    url TEXT NOT NULL,
    enabled BOOLEAN DEFAULT true,
    display_order INT DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Footer Support Contacts Table
CREATE TABLE IF NOT EXISTS public.footer_support (
    id TEXT PRIMARY KEY DEFAULT 'single',
    phone_number TEXT,
    phone_enabled BOOLEAN DEFAULT true,
    whatsapp_number TEXT,
    whatsapp_enabled BOOLEAN DEFAULT true,
    support_email TEXT,
    email_enabled BOOLEAN DEFAULT true,
    office_address TEXT,
    address_enabled BOOLEAN DEFAULT true,
    consultation_hub TEXT,
    hub_enabled BOOLEAN DEFAULT true,
    working_hours TEXT,
    hours_enabled BOOLEAN DEFAULT true,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Footer Social Links Table
CREATE TABLE IF NOT EXISTS public.footer_social_links (
    id TEXT PRIMARY KEY,
    platform TEXT NOT NULL,
    icon TEXT NOT NULL,
    url TEXT NOT NULL,
    enabled BOOLEAN DEFAULT true,
    open_in_new_tab BOOLEAN DEFAULT true,
    display_order INT DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Footer Bottom Margins SEO Tags Table
CREATE TABLE IF NOT EXISTS public.footer_bottom_tags (
    id TEXT PRIMARY KEY,
    text TEXT NOT NULL,
    display_order INT DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);


-- =====================================================================
-- 2. Row Level Security (RLS) Enablement
-- =====================================================================

ALTER TABLE public.footer_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.footer_company ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.footer_cta ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.footer_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.footer_policy_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.footer_support ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.footer_social_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.footer_bottom_tags ENABLE ROW LEVEL SECURITY;


-- =====================================================================
-- 3. RLS Security Policies
-- =====================================================================

-- 3a. Read Policies (Open to general public visitors)
CREATE POLICY "Public read footer_settings" ON public.footer_settings FOR SELECT USING (true);
CREATE POLICY "Public read footer_company" ON public.footer_company FOR SELECT USING (true);
CREATE POLICY "Public read footer_cta" ON public.footer_cta FOR SELECT USING (true);
CREATE POLICY "Public read footer_links" ON public.footer_links FOR SELECT USING (true);
CREATE POLICY "Public read footer_policy_links" ON public.footer_policy_links FOR SELECT USING (true);
CREATE POLICY "Public read footer_support" ON public.footer_support FOR SELECT USING (true);
CREATE POLICY "Public read footer_social_links" ON public.footer_social_links FOR SELECT USING (true);
CREATE POLICY "Public read footer_bottom_tags" ON public.footer_bottom_tags FOR SELECT USING (true);

-- 3b. Write Policies (Super Admins and Admins only, using existing public.is_admin check)
CREATE POLICY "Admin write footer_settings" ON public.footer_settings FOR ALL USING (public.is_admin(auth.uid()));
CREATE POLICY "Admin write footer_company" ON public.footer_company FOR ALL USING (public.is_admin(auth.uid()));
CREATE POLICY "Admin write footer_cta" ON public.footer_cta FOR ALL USING (public.is_admin(auth.uid()));
CREATE POLICY "Admin write footer_links" ON public.footer_links FOR ALL USING (public.is_admin(auth.uid()));
CREATE POLICY "Admin write footer_policy_links" ON public.footer_policy_links FOR ALL USING (public.is_admin(auth.uid()));
CREATE POLICY "Admin write footer_support" ON public.footer_support FOR ALL USING (public.is_admin(auth.uid()));
CREATE POLICY "Admin write footer_social_links" ON public.footer_social_links FOR ALL USING (public.is_admin(auth.uid()));
CREATE POLICY "Admin write footer_bottom_tags" ON public.footer_bottom_tags FOR ALL USING (public.is_admin(auth.uid()));


-- =====================================================================
-- 4. Initial Seed Data
-- =====================================================================

-- 4a. Seed Footer Settings row
INSERT INTO public.footer_settings (
    id, copyright, color_bg, color_headings, color_description, color_links, color_hover, color_divider, color_borders,
    font_heading_size, font_text_size, font_weight, letter_spacing, line_height,
    spacing_top_padding, spacing_bottom_padding, spacing_column_gap, spacing_section_gap,
    enable_cta, enable_company, enable_counselling_hub, enable_policy, enable_support, enable_social, enable_copyright, enable_bottom_tags
) VALUES (
    'single',
    '© 2026 RX MED VISION. All Rights Reserved.',
    '#020617',
    '#ffffff',
    '#94a3b8',
    '#94a3b8',
    '#3b82f6',
    '#0f172a',
    '#1e293b',
    'sm',
    'xs',
    'semibold',
    'wider',
    'relaxed',
    'py-10',
    'py-6',
    'gap-8',
    'space-y-4',
    true, true, true, true, true, true, true, true
) ON CONFLICT (id) DO NOTHING;

-- 4b. Seed Company profile details
INSERT INTO public.footer_company (
    id, logo, name, tagline, description, short_description, brand_color, logo_size
) VALUES (
    'single',
    '🩺',
    'RX MED VISION',
    'Medical Education Expert',
    'RX MED VISION is India''s premier digital medical counselling consultancy and educational resources platform. Led by Sagar Sir and a core team of top senior medical counsellors, we have helped thousands of students decode KCET, COMEDK, and NEET UG counseling complexities.',
    'India''s premier digital medical counselling consultancy and educational resources platform.',
    '#3b82f6',
    'md'
) ON CONFLICT (id) DO NOTHING;

-- 4c. Seed CTA details
INSERT INTO public.footer_cta (
    id, heading, description, primary_button_text, primary_button_url, secondary_button_text, secondary_button_url, background_color, enabled
) VALUES (
    'single',
    'Have doubts regarding NEET / KCET Counselling?',
    'Connect with India''s premium medical mentors. Fill an enquiry form or ping on WhatsApp!',
    'Submit Enquiry',
    '/contact',
    'Chat on WhatsApp',
    'https://wa.me/918722197924',
    '#020617',
    true
) ON CONFLICT (id) DO NOTHING;

-- 4d. Seed Support coordinates
INSERT INTO public.footer_support (
    id, phone_number, phone_enabled, whatsapp_number, whatsapp_enabled, support_email, email_enabled, office_address, address_enabled, consultation_hub, hub_enabled, working_hours, hours_enabled
) VALUES (
    'single',
    '+91 87221 97924',
    true,
    '918722197924',
    true,
    'support@rxmedvision.com',
    true,
    'Bengaluru, Karnataka, India',
    true,
    'Consultation Desk, Bengaluru',
    true,
    '9:00 AM to 8:00 PM IST (Monday to Saturday)',
    true
) ON CONFLICT (id) DO NOTHING;

-- 4e. Seed directory links
INSERT INTO public.footer_links (id, title, url, enabled, display_order) VALUES
('fl_1', 'Browse Premium Plans', '/#plans', true, 1),
('fl_2', 'Free Study Resources', '/free-pdfs', true, 2),
('fl_3', 'Premium Cutoff Books', '/paid-pdfs', true, 3),
('fl_4', 'Mentorship Videos', '/#youtube', true, 4),
('fl_5', 'About Us', '/about', true, 5)
ON CONFLICT (id) DO NOTHING;

-- 4f. Seed policy links
INSERT INTO public.footer_policy_links (id, title, url, enabled, display_order) VALUES
('pl_1', 'Privacy Policy', '/about#privacy', true, 1),
('pl_2', 'Refund Policy', '/about#refund', true, 2),
('pl_3', 'Terms & Conditions', '/about#terms', true, 3),
('pl_4', '24/7 Helpline Enquiry', '/contact', true, 4)
ON CONFLICT (id) DO NOTHING;

-- 4g. Seed social platforms links
INSERT INTO public.footer_social_links (id, platform, icon, url, enabled, open_in_new_tab, display_order) VALUES
('sl_1', 'YouTube', 'Youtube', 'https://youtube.com/@rxmedvision', true, true, 1),
('sl_2', 'Instagram', 'Instagram', 'https://instagram.com/rxmedvision', true, true, 2),
('sl_3', 'Facebook', 'Facebook', 'https://facebook.com/rxmedvision', true, true, 3),
('sl_4', 'Telegram', 'Send', 'https://t.me/rxmedvision', true, true, 4),
('sl_5', 'LinkedIn', 'Linkedin', 'https://linkedin.com/company/rxmedvision', true, true, 5),
('sl_6', 'Twitter/X', 'Twitter', 'https://twitter.com/rxmedvision', true, true, 6),
('sl_7', 'Website', 'Globe', 'https://rxmedvision.com', true, true, 7)
ON CONFLICT (id) DO NOTHING;

-- 4h. Seed SEO bottom tags
INSERT INTO public.footer_bottom_tags (id, text, display_order) VALUES
('bt_1', 'Designed for Medical Aspirants', 1),
('bt_2', 'Zero Errors Counseling', 2)
ON CONFLICT (id) DO NOTHING;
