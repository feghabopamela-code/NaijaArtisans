import React, { useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { PublicLayout } from '../../components/PublicLayout';
import { SEO } from '../../components/SEO';

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2 || !email.includes('@') || message.trim().length < 10) {
      setError('Please complete all fields with a valid email and message (min 10 characters).');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  return (
    <PublicLayout>
      <SEO
        title="Contact Us"
        description="Get in touch with the NaijaArtisans support team in Port Harcourt, Rivers State."
      />

      <div className="bg-navy-900 text-white py-10 border-b border-navy-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Contact NaijaArtisans</h1>
          <p className="mt-1.5 text-sm text-slate-300">
            Questions about artisan verification, customer accounts, or partnerships? Reach out below.
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <h2 className="text-lg font-bold text-navy-900">Port Harcourt Operations</h2>
            <div className="flex items-start gap-3 text-sm text-slate-700">
              <MapPin className="w-4 h-4 text-teal-600 shrink-0 mt-1" />
              <div>
                <p className="font-semibold text-navy-900">Regional Hub</p>
                <p className="text-slate-600">Port Harcourt, Rivers State, Nigeria</p>
              </div>
            </div>
            <div className="flex items-start gap-3 text-sm text-slate-700">
              <Mail className="w-4 h-4 text-teal-600 shrink-0 mt-1" />
              <div>
                <p className="font-semibold text-navy-900">Email Support</p>
                <p className="text-slate-600">support@naijaartisans.ng</p>
              </div>
            </div>
            <div className="flex items-start gap-3 text-sm text-slate-700">
              <Phone className="w-4 h-4 text-teal-600 shrink-0 mt-1" />
              <div>
                <p className="font-semibold text-navy-900">Telephone Desk</p>
                <a
                  href="tel:08062721616"
                  className="text-slate-600 hover:text-teal-700 transition-colors"
                >
                  08062721616
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3 text-sm text-slate-700">
              <Clock className="w-4 h-4 text-teal-600 shrink-0 mt-1" />
              <div>
                <p className="font-semibold text-navy-900">Support Hours</p>
                <p className="text-slate-600">Monday – Saturday, 8:00 AM – 6:00 PM WAT</p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          {submitted ? (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-8">
              <CheckCircle2 className="w-8 h-8 text-emerald-700 mb-3" />
              <h2 className="text-lg font-bold text-emerald-950">Inquiry Received</h2>
              <p className="text-sm text-emerald-900 mt-2">
                Thank you, {name}. Your message regarding &ldquo;{subject || 'General Inquiry'}&rdquo;
                has been noted. Our Port Harcourt support team will reply to {email}.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setName('');
                  setEmail('');
                  setSubject('');
                  setMessage('');
                }}
                className="mt-5 px-4 py-2 text-xs font-semibold bg-navy-900 text-white rounded-lg cursor-pointer"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
            >
              <h2 className="text-lg font-bold text-navy-900">Send a Message</h2>
              {error && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-lg">
                  {error}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-semibold text-slate-700 mb-1">
                    Full Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-xs font-semibold text-slate-700 mb-1">
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="contact-subject" className="block text-xs font-semibold text-slate-700 mb-1">
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="contact-msg" className="block text-xs font-semibold text-slate-700 mb-1">
                  Message
                </label>
                <textarea
                  id="contact-msg"
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 text-sm font-semibold bg-navy-900 hover:bg-navy-800 text-white rounded-lg transition-colors cursor-pointer"
              >
                Send Message
              </button>
            </form>
          )}
        </div>
      </div>
    </PublicLayout>
  );
}
