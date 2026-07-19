import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Phone, Mail, MapPin, Youtube, Instagram, Facebook, 
  Send, Linkedin, Twitter, ArrowUpRight, HelpCircle, Globe, Clock
} from 'lucide-react';
import { dbService } from '../../services/db';
import { FooterSettings } from '../../types';

interface FooterProps {
  previewData?: FooterSettings;
}

export const Footer: React.FC<FooterProps> = ({ previewData }) => {
  const navigate = useNavigate();
  const [footerData, setFooterData] = useState<FooterSettings | null>(null);

  useEffect(() => {
    if (previewData) {
      setFooterData(previewData);
      return;
    }
    dbService.getFooterAllSettings().then(setFooterData);
    const interval = setInterval(() => {
      dbService.getFooterAllSettings().then(setFooterData);
    }, 4000);
    return () => clearInterval(interval);
  }, [previewData]);

  if (!footerData) {
    return (
      <footer className="bg-slate-950 text-slate-400 border-t border-slate-900 py-6 text-center text-xs">
        Loading Footer...
      </footer>
    );
  }

  const { company, cta, links, policy_links, support, social_links, bottom_tags, design, visibility, copyright } = footerData;

  const handleScrollToId = (id: string) => {
    navigate('/');
    setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const getSocialIcon = (iconName: string) => {
    const iconLower = iconName.toLowerCase();
    if (iconLower.includes('youtube')) return <Youtube className="h-4 w-4" />;
    if (iconLower.includes('instagram')) return <Instagram className="h-4 w-4" />;
    if (iconLower.includes('facebook')) return <Facebook className="h-4 w-4" />;
    if (iconLower.includes('telegram') || iconLower.includes('send')) return <Send className="h-4 w-4" />;
    if (iconLower.includes('linkedin')) return <Linkedin className="h-4 w-4" />;
    if (iconLower.includes('twitter') || iconLower.includes('x')) return <Twitter className="h-4 w-4" />;
    return <Globe className="h-4 w-4" />;
  };

  // Helper styles / classes mapping based on CMS settings
  const getLogoSizeClass = (size: string) => {
    if (size === 'sm') return 'w-6 h-6 text-xs';
    if (size === 'lg') return 'w-10 h-10 text-base';
    return 'w-8 h-8 text-sm'; // default md
  };

  const getHeadingSizeClass = (size: string) => {
    if (size === 'xs') return 'text-[11px]';
    if (size === 'sm') return 'text-xs sm:text-sm';
    if (size === 'md') return 'text-sm sm:text-base';
    if (size === 'lg') return 'text-base sm:text-lg';
    return 'text-xs';
  };

  const getTextSizeClass = (size: string) => {
    if (size === 'xs') return 'text-[11px] sm:text-xs';
    if (size === 'sm') return 'text-xs sm:text-sm';
    if (size === 'md') return 'text-sm sm:text-base';
    return 'text-xs';
  };

  const getFontWeightClass = (weight: string) => {
    if (weight === 'normal') return 'font-normal';
    if (weight === 'medium') return 'font-medium';
    if (weight === 'semibold') return 'font-semibold';
    if (weight === 'bold') return 'font-bold';
    return 'font-semibold';
  };

  const getLetterSpacingClass = (spacing: string) => {
    if (spacing === 'normal') return 'tracking-normal';
    if (spacing === 'wide') return 'tracking-wide';
    if (spacing === 'wider') return 'tracking-wider';
    return 'tracking-wider';
  };

  const getLineHeightClass = (height: string) => {
    if (height === 'normal') return 'leading-normal';
    if (height === 'relaxed') return 'leading-relaxed';
    if (height === 'loose') return 'leading-loose';
    return 'leading-relaxed';
  };

  // Custom styling states to bypass hardcoded Tailwind CSS where requested
  const footerStyle: React.CSSProperties = {
    backgroundColor: design.color_bg,
    color: design.color_description,
    borderColor: design.color_borders,
  };

  const headingStyle: React.CSSProperties = {
    color: design.color_headings,
  };

  const linkStyle: React.CSSProperties = {
    color: design.color_links,
  };

  const activeHoverStyle = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.currentTarget.style.color = design.color_hover;
  };

  const activeLeaveStyle = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.currentTarget.style.color = design.color_links;
  };

  return (
    <footer style={footerStyle} className="border-t transition-all duration-200" id="website-footer">
      {/* 1. FOOTER CTA SECTION */}
      {visibility.enable_cta && cta.enabled && (
        <div 
          style={{ 
            backgroundColor: cta.background_color, 
            borderColor: design.color_borders 
          }} 
          className="border-b py-6 sm:py-8"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div>
              <h3 style={headingStyle} className="text-base sm:text-lg font-bold">
                {cta.heading}
              </h3>
              <p style={{ color: design.color_description }} className="text-xs mt-1 leading-relaxed max-w-2xl">
                {cta.description}
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {cta.primary_button_text && (
                <Link
                  to={cta.primary_button_url}
                  className="px-4 py-2 rounded-lg bg-slate-800 text-white hover:bg-slate-700 transition text-xs font-semibold border border-slate-700"
                >
                  {cta.primary_button_text}
                </Link>
              )}
              {cta.secondary_button_text && (
                <a
                  href={cta.secondary_button_url}
                  target="_blank"
                  referrerPolicy="no-referrer"
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition text-xs font-semibold shadow-sm flex items-center space-x-1.5"
                >
                  <span>{cta.secondary_button_text}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2. MAIN GRID SECTION */}
      <div 
        className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 ${design.spacing_top_padding} ${design.spacing_column_gap} ${design.spacing_section_gap} grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4`}
      >
        {/* Column 1: Company Profile */}
        {visibility.enable_company && (
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2">
              <div 
                style={{ backgroundColor: company.brand_color }} 
                className={`${getLogoSizeClass(company.logo_size)} rounded flex items-center justify-center text-white font-bold tracking-tighter shrink-0`}
              >
                {company.logo || 'RX'}
              </div>
              <span style={headingStyle} className="font-bold text-base leading-none tracking-tight">
                {company.name}
              </span>
            </Link>
            
            {company.tagline && (
              <p style={headingStyle} className="text-xs font-semibold tracking-wider uppercase opacity-80">
                {company.tagline}
              </p>
            )}

            <p style={{ color: design.color_description }} className={`${getTextSizeClass(design.font_text_size)} ${getLineHeightClass(design.line_height)}`}>
              {company.short_description || company.description}
            </p>

            {/* Column 1 Social Icons block */}
            {visibility.enable_social && social_links && social_links.length > 0 && (
              <div className="pt-2 flex flex-wrap gap-2">
                {social_links
                  .filter(link => link.enabled)
                  .map(link => (
                    <a
                      key={link.id}
                      href={link.url}
                      target={link.open_in_new_tab ? '_blank' : '_self'}
                      referrerPolicy="no-referrer"
                      className="p-2 bg-slate-800/80 hover:bg-blue-600 hover:text-white rounded-full transition duration-150"
                      title={link.platform}
                      style={{ color: design.color_links }}
                    >
                      {getSocialIcon(link.icon)}
                    </a>
                  ))}
              </div>
            )}
          </div>
        )}

        {/* Column 2: Counselling Hub links */}
        {visibility.enable_counselling_hub && (
          <div>
            <h4 
              style={headingStyle} 
              className={`${getHeadingSizeClass(design.font_heading_size)} ${getFontWeightClass(design.font_weight)} ${getLetterSpacingClass(design.letter_spacing)} mb-4 uppercase`}
            >
              Counselling Hub
            </h4>
            <ul className="space-y-2 text-sm">
              {links
                .filter(link => link.enabled)
                .map(link => {
                  const isExternal = link.url.startsWith('http');
                  const LinkComponent = isExternal ? 'a' : Link;
                  const customProps = isExternal 
                    ? { href: link.url, target: '_blank', referrerPolicy: 'no-referrer' as const } 
                    : { to: link.url, onClick: link.url.startsWith('/#') ? () => handleScrollToId(link.url.substring(2)) : undefined };
                  
                  return (
                    <li key={link.id}>
                      <LinkComponent
                        {...(customProps as any)}
                        style={linkStyle}
                        onMouseEnter={activeHoverStyle}
                        onMouseLeave={activeLeaveStyle}
                        className={`${getTextSizeClass(design.font_text_size)} transition-colors duration-150 flex items-center space-x-1`}
                      >
                        <span>•</span>
                        <span>{link.title}</span>
                      </LinkComponent>
                    </li>
                  );
                })}
            </ul>
          </div>
        )}

        {/* Column 3: Policies and legal links */}
        {visibility.enable_policy && (
          <div>
            <h4 
              style={headingStyle} 
              className={`${getHeadingSizeClass(design.font_heading_size)} ${getFontWeightClass(design.font_weight)} ${getLetterSpacingClass(design.letter_spacing)} mb-4 uppercase`}
            >
              Policy & Terms
            </h4>
            <ul className="space-y-2 text-sm">
              {policy_links
                .filter(link => link.enabled)
                .map(link => {
                  const isExternal = link.url.startsWith('http');
                  const LinkComponent = isExternal ? 'a' : Link;
                  const customProps = isExternal 
                    ? { href: link.url, target: '_blank', referrerPolicy: 'no-referrer' as const } 
                    : { to: link.url };

                  return (
                    <li key={link.id}>
                      <LinkComponent
                        {...(customProps as any)}
                        style={linkStyle}
                        onMouseEnter={activeHoverStyle}
                        onMouseLeave={activeLeaveStyle}
                        className={`${getTextSizeClass(design.font_text_size)} transition-colors duration-150 flex items-center space-x-1`}
                      >
                        <span>•</span>
                        <span>{link.title}</span>
                      </LinkComponent>
                    </li>
                  );
                })}
            </ul>
          </div>
        )}

        {/* Column 4: Support contact values */}
        {visibility.enable_support && (
          <div className="space-y-4">
            <h4 
              style={headingStyle} 
              className={`${getHeadingSizeClass(design.font_heading_size)} ${getFontWeightClass(design.font_weight)} ${getLetterSpacingClass(design.letter_spacing)} uppercase`}
            >
              Direct Support
            </h4>
            <ul className="space-y-3 text-sm">
              {support.phone_enabled && support.phone_number && (
                <li className="flex items-start space-x-3">
                  <Phone className="h-4.5 w-4.5 text-blue-500 shrink-0 mt-0.5" />
                  <div>
                    <p style={{ color: design.color_headings }} className="text-[10px] uppercase font-bold tracking-wider opacity-60">Call Coordinator</p>
                    <a 
                      href={`tel:${support.phone_number.replace(/\s+/g, '')}`} 
                      style={linkStyle}
                      onMouseEnter={activeHoverStyle}
                      onMouseLeave={activeLeaveStyle}
                      className={`${getTextSizeClass(design.font_text_size)} font-semibold`}
                    >
                      {support.phone_number}
                    </a>
                  </div>
                </li>
              )}
              {support.whatsapp_enabled && support.whatsapp_number && (
                <li className="flex items-start space-x-3">
                  <Globe className="h-4.5 w-4.5 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <p style={{ color: design.color_headings }} className="text-[10px] uppercase font-bold tracking-wider opacity-60">WhatsApp Connect</p>
                    <a 
                      href={`https://wa.me/${support.whatsapp_number.replace(/\D/g, '')}`} 
                      target="_blank"
                      referrerPolicy="no-referrer"
                      style={linkStyle}
                      onMouseEnter={activeHoverStyle}
                      onMouseLeave={activeLeaveStyle}
                      className={`${getTextSizeClass(design.font_text_size)} font-semibold`}
                    >
                      Instant Chat Assistance
                    </a>
                  </div>
                </li>
              )}
              {support.email_enabled && support.support_email && (
                <li className="flex items-start space-x-3">
                  <Mail className="h-4.5 w-4.5 text-teal-500 shrink-0 mt-0.5" />
                  <div>
                    <p style={{ color: design.color_headings }} className="text-[10px] uppercase font-bold tracking-wider opacity-60">Email Queries</p>
                    <a 
                      href={`mailto:${support.support_email}`} 
                      style={linkStyle}
                      onMouseEnter={activeHoverStyle}
                      onMouseLeave={activeLeaveStyle}
                      className={`${getTextSizeClass(design.font_text_size)}`}
                    >
                      {support.support_email}
                    </a>
                  </div>
                </li>
              )}
              {support.address_enabled && support.office_address && (
                <li className="flex items-start space-x-3">
                  <MapPin className="h-4.5 w-4.5 text-rose-500 shrink-0 mt-0.5" />
                  <div>
                    <p style={{ color: design.color_headings }} className="text-[10px] uppercase font-bold tracking-wider opacity-60">Office Address</p>
                    <p style={{ color: design.color_description }} className={`${getTextSizeClass(design.font_text_size)}`}>
                      {support.office_address}
                    </p>
                  </div>
                </li>
              )}
              {support.hub_enabled && support.consultation_hub && (
                <li className="flex items-start space-x-3">
                  <HelpCircle className="h-4.5 w-4.5 text-indigo-500 shrink-0 mt-0.5" />
                  <div>
                    <p style={{ color: design.color_headings }} className="text-[10px] uppercase font-bold tracking-wider opacity-60">Consultation Hub</p>
                    <p style={{ color: design.color_description }} className={`${getTextSizeClass(design.font_text_size)}`}>
                      {support.consultation_hub}
                    </p>
                  </div>
                </li>
              )}
              {support.hours_enabled && support.working_hours && (
                <li className="flex items-start space-x-3">
                  <Clock className="h-4.5 w-4.5 text-slate-500 shrink-0 mt-0.5" />
                  <div>
                    <p style={{ color: design.color_headings }} className="text-[10px] uppercase font-bold tracking-wider opacity-60">Working Hours</p>
                    <p style={{ color: design.color_description }} className={`${getTextSizeClass(design.font_text_size)}`}>
                      {support.working_hours}
                    </p>
                  </div>
                </li>
              )}
            </ul>
          </div>
        )}
      </div>

      {/* 3. FOOTER BOTTOM SECTION (COPYRIGHT & BOTTOM TAGS) */}
      {(visibility.enable_copyright || visibility.enable_bottom_tags) && (
        <div 
          style={{ 
            borderColor: design.color_divider,
            paddingTop: '1.5rem',
            paddingBottom: design.spacing_bottom_padding === 'py-6' ? '1.5rem' : '2rem'
          }} 
          className="border-t bg-black/10 text-xs text-slate-500"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center space-y-3 sm:space-y-0">
            {visibility.enable_copyright && (
              <p style={{ color: design.color_description }} className="opacity-80">
                {copyright || `© ${new Date().getFullYear()} ${company.name}. All Rights Reserved.`}
              </p>
            )}
            
            {visibility.enable_bottom_tags && bottom_tags && bottom_tags.length > 0 && (
              <div className="flex flex-wrap justify-center items-center gap-2">
                {bottom_tags.map((tag, idx) => (
                  <React.Fragment key={tag.id}>
                    {idx > 0 && <span style={{ color: design.color_description }} className="opacity-50">•</span>}
                    <span style={{ color: design.color_description }} className="opacity-80">
                      {tag.text}
                    </span>
                  </React.Fragment>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </footer>
  );
};
