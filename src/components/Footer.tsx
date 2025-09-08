// src/components/Footer.tsx
import React from "react";
import { Link } from "react-router-dom";
import { Phone, Mail, MessageCircle, Instagram, Facebook } from "lucide-react";

// Define props for navigation functions
interface FooterProps {
  goHome: () => void;
  goPrebook: () => void;
  goAMC1: () => void;
  goNCLEX: () => void;
  goAdmin: () => void;
}

const Footer: React.FC<FooterProps> = ({  goPrebook, goAMC1, goNCLEX, goAdmin }) => {
  return (
    <footer className="relative mt-16">
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent" />

      <div className="bg-gray-50/50 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">

          {/* Company Column */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">DRG</h3>
            <div className="space-y-3">
              <Link
                to="/about-us"
                className="block text-gray-600 hover:text-purple-600 transition-colors duration-200 group"
              >
                <span className="inline-block transition-transform duration-200 group-hover:translate-x-1">
                  About Us
                </span>
              </Link>
              <Link
                to="/terms"
                className="block text-gray-600 hover:text-purple-600 transition-colors duration-200 group"
              >
                <span className="inline-block transition-transform duration-200 group-hover:translate-x-1">
                  Terms of Service
                </span>
              </Link>
              <Link
                to="/privacy"
                className="block text-gray-600 hover:text-purple-600 transition-colors duration-200 group"
              >
                <span className="inline-block transition-transform duration-200 group-hover:translate-x-1">
                  Privacy Policy
                </span>
              </Link>
            </div>
          </div>

          {/* Courses Column */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Courses</h3>
            <div className="space-y-3">
              <button
                onClick={goAMC1}
                className="block w-full text-left text-gray-600 hover:text-purple-600 transition-colors duration-200 group"
              >
                AMC 1 Preparation
              </button>
              <button
                onClick={goNCLEX}
                className="block w-full text-left text-gray-600 hover:text-purple-600 transition-colors duration-200 group"
              >
                NCLEX RN
              </button>
              <button
                onClick={goPrebook}
                className="block w-full text-left text-gray-600 hover:text-purple-600 transition-colors duration-200 group"
              >
                Pre-Book Now
              </button>
              <button
                onClick={goAdmin}
                className="block w-full text-left text-gray-600 hover:text-purple-600 transition-colors duration-200 group"
              >
                Admin
              </button>
            </div>
          </div>

          {/* Contact Column */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact Us</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-3 group">
                <div className="p-2 rounded-lg bg-purple-100 group-hover:bg-purple-200 transition-colors duration-200">
                  <Phone className="w-4 h-4 text-purple-600" />
                </div>
                <a href="tel:+918092309210" className="font-medium text-gray-600 hover:text-purple-600 transition-colors duration-200">
                  +91 80923 09210
                </a>
              </div>
              <div className="flex items-center space-x-3 group">
                <div className="p-2 rounded-lg bg-purple-100 group-hover:bg-purple-200 transition-colors duration-200">
                  <Mail className="w-4 h-4 text-purple-600" />
                </div>
                <a href="mailto:info@drgcoaching.com" className="font-medium text-gray-600 hover:text-purple-600 transition-colors duration-200">
                  samir@drguptamd.in
                </a>
              </div>
              <div className="flex items-center space-x-3 group">
                <div className="p-2 rounded-lg bg-green-100 group-hover:bg-green-200 transition-colors duration-200">
                  <MessageCircle className="w-4 h-4 text-green-600" />
                </div>
                <a href="https://wa.me/918092309210" target="_blank" rel="noopener noreferrer" className="text-sm text-gray-600 hover:text-green-600 transition-colors duration-200">
                  WhatsApp
                </a>
              </div>
            </div>
          </div>

          {/* Social Column */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Follow Us</h3>
            <div className="flex space-x-4">
              <a href="https://www.instagram.com/amcbydrgupta?igsh=bWx3ZXF4NTYzOTZw" target="_blank" rel="noopener noreferrer" className="p-3 rounded-xl bg-gradient-to-br from-pink-100 to-purple-100 hover:from-pink-200 hover:to-purple-200 transition-all duration-200 transform hover:scale-105 hover:shadow-md group">
                <Instagram className="w-5 h-5 text-pink-600 group-hover:text-pink-700" />
              </a>
              <a href="https://www.facebook.com/share/1LfaV81io7/?mibextid=wwXIfr" target="_blank" rel="noopener noreferrer" className="p-3 rounded-xl bg-gradient-to-br from-blue-100 to-blue-200 hover:from-blue-200 hover:to-blue-300 transition-all duration-200 transform hover:scale-105 hover:shadow-md group">
                <Facebook className="w-5 h-5 text-blue-600 group-hover:text-blue-700" />
              </a>
            </div>
          </div>

        </div>

        {/* Bottom Section */}
        <div className="mt-12 pt-8 border-t border-gray-200 flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0">
          <p className="text-sm text-gray-600">© {new Date().getFullYear()} DRG Coaching. All rights reserved.</p>
          <p className="text-sm text-gray-600">Made with ❤️ for medical aspirants</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
