import React from 'react';
import { 
  BuildingOfficeIcon, 
  CurrencyDollarIcon, 
  ClockIcon, 
  ShieldCheckIcon,
  UserGroupIcon,
  ChartBarIcon,
  HeartIcon,
  LightBulbIcon
} from '@heroicons/react/24/outline';

interface TeamMember {
  name: string;
  role: string;
  bio: string;
  image: string;
  linkedin?: string;
  email?: string;
}

const AboutPage: React.FC = () => {
  // Placeholder team data - replace with actual team information
  const teamMembers: TeamMember[] = [
    {
      name: "John Smith",
      role: "CEO & Founder",
      bio: "With over 15 years in real estate investment, John founded REI Central to bridge the gap between wholesalers and investors. He's personally closed over $50M in real estate transactions.",
      image: "/images/team-placeholder.svg",
      linkedin: "https://linkedin.com/in/johnsmith",
      email: "john@reicentral.com"
    },
    {
      name: "Sarah Johnson",
      role: "Head of Operations",
      bio: "Sarah brings 10+ years of operations experience from Fortune 500 companies. She ensures our platform runs smoothly and efficiently for all users.",
      image: "/images/team-placeholder.svg",
      linkedin: "https://linkedin.com/in/sarahjohnson",
      email: "sarah@reicentral.com"
    },
    {
      name: "Mike Rodriguez",
      role: "Chief Technology Officer",
      bio: "A seasoned tech leader with expertise in fintech and proptech. Mike leads our technology vision and ensures our platform stays cutting-edge.",
      image: "/images/team-placeholder.svg",
      linkedin: "https://linkedin.com/in/mikerodriguez",
      email: "mike@reicentral.com"
    },
    {
      name: "Lisa Chen",
      role: "Head of Investor Relations",
      bio: "Lisa has helped connect investors with over $100M in real estate opportunities. She understands what investors need to make confident decisions.",
      image: "/images/team-placeholder.svg",
      linkedin: "https://linkedin.com/in/lisachen",
      email: "lisa@reicentral.com"
    }
  ];

  const wholesalerAdvantages = [
    {
      icon: <UserGroupIcon className="w-8 h-8" />,
      title: "Access to Verified Investors",
      description: "Connect with our network of pre-qualified, serious investors who are actively looking for deals."
    },
    {
      icon: <ClockIcon className="w-8 h-8" />,
      title: "Faster Deal Closings",
      description: "Our streamlined platform reduces the time from listing to closing, helping you move deals quickly."
    },
    {
      icon: <ChartBarIcon className="w-8 h-8" />,
      title: "Market Analytics",
      description: "Get insights into market trends, pricing data, and investor preferences to optimize your deals."
    },
    {
      icon: <CurrencyDollarIcon className="w-8 h-8" />,
      title: "Competitive Offers",
      description: "Multiple investors can bid on your properties, ensuring you get the best possible price."
    }
  ];

  const investorAdvantages = [
    {
      icon: <BuildingOfficeIcon className="w-8 h-8" />,
      title: "Curated Deal Flow",
      description: "Access high-quality, pre-screened investment opportunities from trusted wholesalers."
    },
    {
      icon: <ShieldCheckIcon className="w-8 h-8" />,
      title: "Due Diligence Tools",
      description: "Comprehensive property information, market analysis, and risk assessment tools at your fingertips."
    },
    {
      icon: <HeartIcon className="w-8 h-8" />,
      title: "Direct Communication",
      description: "Connect directly with wholesalers and negotiate deals without intermediaries."
    },
    {
      icon: <LightBulbIcon className="w-8 h-8" />,
      title: "Investment Insights",
      description: "Get detailed market analytics and investment projections to make informed decisions."
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-rei-cream via-white to-rei-cream/30">
      {/* Hero Section */}
      <section className="relative py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <div className="flex justify-center mb-8">
            <img 
              src="/logo-rei-central.svg" 
              alt="REI Central" 
              className="h-16 w-auto"
            />
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-rei-charcoal mb-6 font-playfair">
            About REI Central
          </h1>
          <p className="text-xl md:text-2xl text-rei-charcoal/80 max-w-4xl mx-auto leading-relaxed">
            The premier platform connecting real estate wholesalers with serious investors, 
            streamlining deals and maximizing opportunities for everyone.
          </p>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-rei-charcoal mb-6 font-playfair">
              Our Mission
            </h2>
            <p className="text-lg text-rei-charcoal/80 max-w-3xl mx-auto leading-relaxed">
              We're revolutionizing the real estate wholesale industry by creating a transparent, 
              efficient marketplace where wholesalers can showcase quality deals and investors 
              can discover profitable opportunities with confidence.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mt-16">
            <div className="text-center p-6 bg-rei-cream/30 rounded-xl rei-card-hover">
              <div className="w-16 h-16 bg-rei-gold rounded-full flex items-center justify-center mx-auto mb-4">
                <HeartIcon className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-rei-charcoal mb-3">Trust & Transparency</h3>
              <p className="text-rei-charcoal/70">
                Building lasting relationships through verified users, detailed property information, and secure transactions.
              </p>
            </div>

            <div className="text-center p-6 bg-rei-cream/30 rounded-xl rei-card-hover">
              <div className="w-16 h-16 bg-rei-gold rounded-full flex items-center justify-center mx-auto mb-4">
                <ClockIcon className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-rei-charcoal mb-3">Speed & Efficiency</h3>
              <p className="text-rei-charcoal/70">
                Streamlining the deal process from initial listing to final closing, saving time for everyone involved.
              </p>
            </div>

            <div className="text-center p-6 bg-rei-cream/30 rounded-xl rei-card-hover">
              <div className="w-16 h-16 bg-rei-gold rounded-full flex items-center justify-center mx-auto mb-4">
                <ChartBarIcon className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-rei-charcoal mb-3">Data-Driven Decisions</h3>
              <p className="text-rei-charcoal/70">
                Providing comprehensive market analytics and insights to help users make informed investment decisions.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Wholesaler Advantages */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-rei-cream/20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-rei-charcoal mb-6 font-playfair">
              Advantages for Wholesalers
            </h2>
            <p className="text-lg text-rei-charcoal/80 max-w-3xl mx-auto">
              Maximize your deal potential with our comprehensive platform designed specifically for wholesale professionals.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {wholesalerAdvantages.map((advantage, index) => (
              <div key={index} className="flex items-start space-x-4 p-6 bg-white rounded-xl rei-card-hover">
                <div className="flex-shrink-0 w-12 h-12 bg-rei-gold/10 rounded-lg flex items-center justify-center text-rei-gold">
                  {advantage.icon}
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-rei-charcoal mb-2">
                    {advantage.title}
                  </h3>
                  <p className="text-rei-charcoal/70 leading-relaxed">
                    {advantage.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Investor Advantages */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-rei-charcoal mb-6 font-playfair">
              Advantages for Investors
            </h2>
            <p className="text-lg text-rei-charcoal/80 max-w-3xl mx-auto">
              Discover profitable investment opportunities with the tools and insights you need to make confident decisions.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {investorAdvantages.map((advantage, index) => (
              <div key={index} className="flex items-start space-x-4 p-6 bg-rei-cream/30 rounded-xl rei-card-hover">
                <div className="flex-shrink-0 w-12 h-12 bg-rei-gold/10 rounded-lg flex items-center justify-center text-rei-gold">
                  {advantage.icon}
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-rei-charcoal mb-2">
                    {advantage.title}
                  </h3>
                  <p className="text-rei-charcoal/70 leading-relaxed">
                    {advantage.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-rei-cream/20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-rei-charcoal mb-6 font-playfair">
              Meet Our Team
            </h2>
            <p className="text-lg text-rei-charcoal/80 max-w-3xl mx-auto">
              Our experienced team combines deep real estate knowledge with cutting-edge technology 
              to deliver the best platform for wholesalers and investors.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {teamMembers.map((member, index) => (
              <div key={index} className="bg-white rounded-xl overflow-hidden rei-card-hover">
                <div className="aspect-square bg-rei-cream/30 flex items-center justify-center">
                  <img 
                    src={member.image} 
                    alt={member.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      // Fallback to placeholder if image fails to load
                      const target = e.target as HTMLImageElement;
                      target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgdmlld0JveD0iMCAwIDMwMCAzMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIzMDAiIGhlaWdodD0iMzAwIiBmaWxsPSIjRjVGNUY1Ii8+CjxjaXJjbGUgY3g9IjE1MCIgY3k9IjEyMCIgcj0iNDAiIGZpbGw9IiNEMUQ1REIiLz4KPHBhdGggZD0iTTEwMCAyMDBDMTAwIDE3Mi4zODYgMTIyLjM4NiAxNTAgMTUwIDE1MFMyMDAgMTcyLjM4NiAyMDAgMjAwVjI1MEgxMDBWMjAwWiIgZmlsbD0iI0QxRDVEQiIvPgo8L3N2Zz4K';
                    }}
                  />
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-semibold text-rei-charcoal mb-1">
                    {member.name}
                  </h3>
                  <p className="text-rei-gold font-medium mb-3">
                    {member.role}
                  </p>
                  <p className="text-rei-charcoal/70 text-sm leading-relaxed mb-4">
                    {member.bio}
                  </p>
                  <div className="flex space-x-3">
                    {member.linkedin && (
                      <a 
                        href={member.linkedin} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-rei-gold hover:text-rei-charcoal transition-colors"
                      >
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.338 16.338H13.67V12.16c0-.995-.017-2.277-1.387-2.277-1.39 0-1.601 1.086-1.601 2.207v4.248H8.014v-8.59h2.559v1.174h.037c.356-.675 1.227-1.387 2.526-1.387 2.703 0 3.203 1.778 3.203 4.092v4.711zM5.005 6.575a1.548 1.548 0 11-.003-3.096 1.548 1.548 0 01.003 3.096zm-1.337 9.763H6.34v-8.59H3.667v8.59zM17.668 1H2.328C1.595 1 1 1.581 1 2.298v15.403C1 18.418 1.595 19 2.328 19h15.34c.734 0 1.332-.582 1.332-1.299V2.298C19 1.581 18.402 1 17.668 1z" clipRule="evenodd" />
                        </svg>
                      </a>
                    )}
                    {member.email && (
                      <a 
                        href={`mailto:${member.email}`}
                        className="text-rei-gold hover:text-rei-charcoal transition-colors"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-rei-charcoal">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6 font-playfair">
            Ready to Get Started?
          </h2>
          <p className="text-xl text-rei-cream mb-8">
            Join thousands of wholesalers and investors who trust REI Central 
            to power their real estate success.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a 
              href="/register" 
              className="rei-button-primary text-lg px-8 py-3"
            >
              Sign Up Today
            </a>
            <a 
              href="/login" 
              className="rei-button-secondary text-lg px-8 py-3 bg-transparent border-2 border-rei-gold text-rei-gold hover:bg-rei-gold hover:text-rei-charcoal"
            >
              Login
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;
