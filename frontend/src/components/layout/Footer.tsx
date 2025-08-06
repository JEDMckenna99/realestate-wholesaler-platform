import React from 'react';
import { Link } from 'react-router-dom';
import { BRAND } from '../../utils/constants';

const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  const footerLinks = {
    company: [
      { name: 'About Us', href: '/about' },
      { name: 'How It Works', href: '/how-it-works' },
      { name: 'Contact', href: '/contact' },
      { name: 'Blog', href: '/blog' },
    ],
    investors: [
      { name: 'Browse Properties', href: '/' },
      { name: 'Investment Guide', href: '/investment-guide' },
      { name: 'Market Analysis', href: '/market-analysis' },
      { name: 'ROI Calculator', href: '/roi-calculator' },
    ],
    wholesalers: [
      { name: 'List Properties', href: '/create-listing' },
      { name: 'Seller Resources', href: '/seller-resources' },
      { name: 'Success Stories', href: '/success-stories' },
      { name: 'Pricing', href: '/pricing' },
    ],
    legal: [
      { name: 'Privacy Policy', href: '/privacy' },
      { name: 'Terms of Service', href: '/terms' },
      { name: 'Cookie Policy', href: '/cookies' },
      { name: 'Disclaimer', href: '/disclaimer' },
    ],
  };

  return (
    <footer className="bg-rei-black text-rei-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand Section */}
          <div className="lg:col-span-1">
            <div className="flex items-center space-x-3 mb-4">
              <img 
                src={BRAND.LOGO} 
                alt="REI Central Logo" 
                className="h-12 w-12"
              />
              <div>
                <div className="text-xl font-elegant font-bold text-rei-gold">
                  {BRAND.NAME}
                </div>
                <p className="text-rei-gold-light text-xs">
                  {BRAND.FULL_NAME}
                </p>
              </div>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed">
              {BRAND.TAGLINE}. Connecting serious investors with quality 
              wholesale properties across the nation.
            </p>
          </div>

          {/* Company Links */}
          <div>
            <h3 className="text-rei-gold font-semibold text-sm uppercase tracking-wide mb-4">
              Company
            </h3>
            <ul className="space-y-3">
              {footerLinks.company.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.href}
                    className="text-gray-400 hover:text-rei-gold transition-colors duration-200 text-sm"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Investors Links */}
          <div>
            <h3 className="text-rei-gold font-semibold text-sm uppercase tracking-wide mb-4">
              For Investors
            </h3>
            <ul className="space-y-3">
              {footerLinks.investors.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.href}
                    className="text-gray-400 hover:text-rei-gold transition-colors duration-200 text-sm"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Wholesalers Links */}
          <div>
            <h3 className="text-rei-gold font-semibold text-sm uppercase tracking-wide mb-4">
              For Wholesalers
            </h3>
            <ul className="space-y-3">
              {footerLinks.wholesalers.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.href}
                    className="text-gray-400 hover:text-rei-gold transition-colors duration-200 text-sm"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal Links */}
          <div>
            <h3 className="text-rei-gold font-semibold text-sm uppercase tracking-wide mb-4">
              Legal
            </h3>
            <ul className="space-y-3">
              {footerLinks.legal.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.href}
                    className="text-gray-400 hover:text-rei-gold transition-colors duration-200 text-sm"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="border-t border-rei-black-light mt-8 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="text-gray-400 text-sm">
              © {currentYear} {BRAND.NAME} - {BRAND.FULL_NAME}. All rights reserved.
            </div>
            <div className="flex items-center space-x-6 mt-4 md:mt-0">
              <div className="text-gray-400 text-sm">
                Made with ❤️ for real estate investors
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;