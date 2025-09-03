import React from 'react'
import { Link } from 'react-router-dom'
import { 
 // FaBalanceScale, 
  FiMail, 
  FiPhone, 
  FiMapPin,
  FiFacebook,
  FiTwitter,
  FiLinkedin,
  FiInstagram,
  FiYoutube
} from 'react-icons/fi'
import { FaBalanceScale } from "react-icons/fa";

const Footer = () => {
  const currentYear = new Date().getFullYear()

  const footerSections = [
    {
      title: 'Services',
      links: [
        { name: 'Find Lawyers', href: '/lawyers' },
        { name: 'Legal Consultation', href: '/consultation' },
        { name: 'Case Management', href: '/cases' },
        { name: 'Legal Documents', href: '/documents' },
        { name: 'Court Representation', href: '/representation' },
      ]
    },
    {
      title: 'Legal Areas',
      links: [
        { name: 'Criminal Law', href: '/lawyers?serviceTypes=Criminal Law' },
        { name: 'Family Law', href: '/lawyers?serviceTypes=Family Law' },
        { name: 'Corporate Law', href: '/lawyers?serviceTypes=Corporate Law' },
        { name: 'Personal Injury', href: '/lawyers?serviceTypes=Personal Injury' },
        { name: 'Real Estate Law', href: '/lawyers?serviceTypes=Real Estate Law' },
      ]
    },
    {
      title: 'Resources',
      links: [
        { name: 'Legal Blog', href: '/blog' },
        { name: 'FAQ', href: '/faq' },
        { name: 'Legal Guides', href: '/guides' },
        { name: 'Case Studies', href: '/case-studies' },
        { name: 'Legal Forms', href: '/forms' },
      ]
    },
    {
      title: 'Company',
      links: [
        { name: 'About Us', href: '/about' },
        { name: 'How It Works', href: '/how-it-works' },
        { name: 'Careers', href: '/careers' },
        { name: 'Press', href: '/press' },
        { name: 'Contact', href: '/contact' },
      ]
    }
  ]

  const legalLinks = [
    { name: 'Terms of Service', href: '/terms' },
    { name: 'Privacy Policy', href: '/privacy' },
    { name: 'Cookie Policy', href: '/cookies' },
    { name: 'Disclaimer', href: '/disclaimer' },
    { name: 'Accessibility', href: '/accessibility' },
  ]

  const socialLinks = [
    { name: 'Facebook', href: 'https://facebook.com', icon: FiFacebook },
    { name: 'Twitter', href: 'https://twitter.com', icon: FiTwitter },
    { name: 'LinkedIn', href: 'https://linkedin.com', icon: FiLinkedin },
    { name: 'Instagram', href: 'https://instagram.com', icon: FiInstagram },
    { name: 'YouTube', href: 'https://youtube.com', icon: FiYoutube },
  ]

  return (
    <footer className="bg-gray-900 text-white">
      {/* Main Footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-8">
          {/* Brand Section */}
          <div className="lg:col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <FaBalanceScale className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold">LawyerHire</span>
            </div>
            <p className="text-gray-400 mb-6 max-w-md">
              Connect with qualified lawyers, get expert legal advice, and resolve your legal matters with confidence. 
              Your trusted platform for legal services.
            </p>
            
            {/* Contact Info */}
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <FiPhone className="w-4 h-4 text-primary-400" />
                <span className="text-gray-400">+1 (555) 123-4567</span>
              </div>
              <div className="flex items-center space-x-3">
                <FiMail className="w-4 h-4 text-primary-400" />
                <span className="text-gray-400">support@lawyerhire.com</span>
              </div>
              <div className="flex items-center space-x-3">
                <FiMapPin className="w-4 h-4 text-primary-400" />
                <span className="text-gray-400">123 Legal Street, Law City, LC 12345</span>
              </div>
            </div>
          </div>

          {/* Footer Sections */}
          {footerSections.map((section, index) => (
            <div key={index}>
              <h3 className="text-lg font-semibold mb-4">{section.title}</h3>
              <ul className="space-y-2">
                {section.links.map((link, linkIndex) => (
                  <li key={linkIndex}>
                    <Link
                      to={link.href}
                      className="text-gray-400 hover:text-white transition-colors duration-200"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Newsletter Signup */}
        <div className="mt-12 pt-8 border-t border-gray-800">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div>
              <h3 className="text-xl font-semibold mb-2">Stay Updated</h3>
              <p className="text-gray-400">
                Get the latest legal insights, news, and updates delivered to your inbox.
              </p>
            </div>
            <div>
              <form className="flex space-x-4">
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="flex-1 px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-white placeholder-gray-400"
                />
                <button
                  type="submit"
                  className="px-6 py-2 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors duration-200"
                >
                  Subscribe
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Social Links */}
        <div className="mt-8 pt-8 border-t border-gray-800">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex space-x-6 mb-4 md:mb-0">
              {socialLinks.map((social, index) => (
                <a
                  key={index}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-400 hover:text-white transition-colors duration-200"
                  aria-label={social.name}
                >
                  <social.icon className="w-5 h-5" />
                </a>
              ))}
            </div>
            
            <div className="text-center md:text-right">
              <p className="text-gray-400 text-sm">
                Available 24/7 for emergency legal assistance
              </p>
              <p className="text-primary-400 font-semibold">
                Emergency Hotline: +1 (555) 911-LAW1
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="bg-gray-950 border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="text-gray-400 text-sm mb-4 md:mb-0">
              <p>© {currentYear} LawyerHire. All rights reserved.</p>
            </div>
            
            <div className="flex flex-wrap justify-center md:justify-end space-x-6">
              {legalLinks.map((link, index) => (
                <Link
                  key={index}
                  to={link.href}
                  className="text-gray-400 hover:text-white text-sm transition-colors duration-200"
                >
                  {link.name}
                </Link>
              ))}
            </div>
          </div>
          
          {/* Disclaimer */}
          <div className="mt-4 pt-4 border-t border-gray-800">
            <p className="text-gray-500 text-xs text-center">
              <strong>Disclaimer:</strong> LawyerHire is a platform that connects clients with lawyers. 
              We do not provide legal advice. All legal advice is provided by licensed attorneys. 
              Results may vary based on individual circumstances.
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer



