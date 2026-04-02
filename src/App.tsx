import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Shield, 
  Clock, 
  Star, 
  CheckCircle, 
  Brain, 
  Phone, 
  Mail, 
  MapPin, 
  Menu, 
  X, 
  ChevronRight, 
  ChevronLeft,
  Home,
  Building2,
  Zap,
  MousePointer2,
  Bug,
  Award
} from 'lucide-react';

import { AIChatbot } from './components/AIChatbot';

// --- Types ---
interface Review {
  name: string;
  text: string;
}

// --- Components ---

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Home', href: '#' },
    { name: 'Services', href: '#services' },
    { name: 'Why Us', href: '#why-us' },
    { name: 'Reviews', href: '#reviews' },
    { name: 'About', href: '#about' },
  ];

  return (
    <nav className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${isScrolled ? 'bg-black/90 backdrop-blur-lg border-b border-white/10 py-3' : 'bg-transparent py-6'}`}>
      <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-premium-red flex items-center justify-center rounded-sm rotate-45">
            <Shield className="text-white -rotate-45 w-6 h-6" />
          </div>
          <span className="text-2xl font-display font-extrabold tracking-tighter">
            MAYDAY<span className="text-premium-red">.</span>
          </span>
        </div>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <a 
              key={link.name} 
              href={link.href} 
              className="text-sm font-medium hover:text-gold transition-colors uppercase tracking-widest"
            >
              {link.name}
            </a>
          ))}
          <a 
            href="#booking" 
            className="bg-premium-red hover:bg-red-700 text-white px-6 py-2 rounded-sm text-sm font-bold uppercase tracking-widest transition-all"
          >
            Book Now
          </a>
        </div>

        {/* Mobile Toggle */}
        <button className="md:hidden text-white" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          {isMobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-full left-0 w-full bg-charcoal border-b border-white/10 p-6 md:hidden"
          >
            <div className="flex flex-col gap-4">
              {navLinks.map((link) => (
                <a 
                  key={link.name} 
                  href={link.href} 
                  className="text-lg font-medium hover:text-gold"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {link.name}
                </a>
              ))}
              <a 
                href="#booking" 
                className="bg-premium-red text-white text-center py-3 rounded-sm font-bold uppercase tracking-widest"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Book Now
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const ServiceCard = ({ icon: Icon, title, description }: { icon: any, title: string, description: string }) => (
  <motion.div 
    whileHover={{ y: -10 }}
    className="glass-card p-8 rounded-sm group hover:border-gold/50 transition-all"
  >
    <div className="w-14 h-14 bg-premium-red/10 flex items-center justify-center rounded-sm mb-6 group-hover:bg-premium-red transition-colors">
      <Icon className="text-premium-red group-hover:text-white w-8 h-8 transition-colors" />
    </div>
    <h3 className="text-xl font-bold mb-4 uppercase tracking-tight">{title}</h3>
    <p className="text-gray-400 leading-relaxed">{description}</p>
  </motion.div>
);

const ReviewSlider = ({ reviews }: { reviews: Review[] }) => {
  const [index, setIndex] = useState(0);

  const next = () => setIndex((prev) => (prev + 1) % reviews.length);
  const prev = () => setIndex((prev) => (prev - 1 + reviews.length) % reviews.length);

  return (
    <div className="relative max-w-4xl mx-auto px-12">
      <AnimatePresence mode="wait">
        <motion.div
          key={index}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="text-center"
        >
          <div className="flex justify-center gap-1 mb-6">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="w-5 h-5 fill-gold text-gold" />
            ))}
          </div>
          <p className="text-2xl md:text-3xl font-light italic mb-8 leading-relaxed">
            "{reviews[index].text}"
          </p>
          <h4 className="text-gold font-display font-bold uppercase tracking-widest">
            {reviews[index].name}
          </h4>
        </motion.div>
      </AnimatePresence>

      <button 
        onClick={prev}
        className="absolute left-0 top-1/2 -translate-y-1/2 w-10 h-10 border border-white/20 flex items-center justify-center rounded-full hover:bg-white/10 transition-all"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>
      <button 
        onClick={next}
        className="absolute right-0 top-1/2 -translate-y-1/2 w-10 h-10 border border-white/20 flex items-center justify-center rounded-full hover:bg-white/10 transition-all"
      >
        <ChevronRight className="w-6 h-6" />
      </button>
    </div>
  );
};

const BookingForm = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    pestType: '',
    dateTime: '',
    message: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Booking submitted:', formData);
    alert('Thank you! Your request has been received. We will contact you immediately.');
  };

  return (
    <form onSubmit={handleSubmit} className="glass-card p-8 md:p-12 rounded-sm space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-widest text-gray-400">Full Name</label>
          <input 
            required
            type="text" 
            className="w-full bg-black/50 border border-white/10 p-4 focus:border-gold outline-none transition-all"
            placeholder="John Doe"
            onChange={(e) => setFormData({...formData, name: e.target.value})}
          />
        </div>
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-widest text-gray-400">Email Address</label>
          <input 
            required
            type="email" 
            className="w-full bg-black/50 border border-white/10 p-4 focus:border-gold outline-none transition-all"
            placeholder="john@example.com"
            onChange={(e) => setFormData({...formData, email: e.target.value})}
          />
        </div>
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-widest text-gray-400">Phone Number</label>
          <input 
            required
            type="tel" 
            className="w-full bg-black/50 border border-white/10 p-4 focus:border-gold outline-none transition-all"
            placeholder="+16472446425"
            onChange={(e) => setFormData({...formData, phone: e.target.value})}
          />
        </div>
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-widest text-gray-400">Service Address</label>
          <input 
            required
            type="text" 
            className="w-full bg-black/50 border border-white/10 p-4 focus:border-gold outline-none transition-all"
            placeholder="11 Foundry Ave, Toronto, ON M6H 0B7"
            onChange={(e) => setFormData({...formData, address: e.target.value})}
          />
        </div>
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-widest text-gray-400">Type of Pest</label>
          <select 
            required
            className="w-full bg-black/50 border border-white/10 p-4 focus:border-gold outline-none transition-all"
            onChange={(e) => setFormData({...formData, pestType: e.target.value})}
          >
            <option value="">Select Pest Type</option>
            <option value="rodents">Rodents</option>
            <option value="insects">Insects (Ants, Roaches, etc.)</option>
            <option value="bedbugs">Bed Bugs</option>
            <option value="emergency">Emergency Removal</option>
            <option value="other">Other</option>
          </select>
        </div>
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-widest text-gray-400">Preferred Date/Time</label>
          <input 
            required
            type="datetime-local" 
            className="w-full bg-black/50 border border-white/10 p-4 focus:border-gold outline-none transition-all"
            onChange={(e) => setFormData({...formData, dateTime: e.target.value})}
          />
        </div>
      </div>
      <div className="space-y-2">
        <label className="text-xs font-bold uppercase tracking-widest text-gray-400">Message / Details</label>
        <textarea 
          rows={4}
          className="w-full bg-black/50 border border-white/10 p-4 focus:border-gold outline-none transition-all"
          placeholder="Tell us more about the situation..."
          onChange={(e) => setFormData({...formData, message: e.target.value})}
        ></textarea>
      </div>
      <button 
        type="submit"
        className="w-full bg-premium-red hover:bg-red-700 text-white py-5 rounded-sm font-extrabold uppercase tracking-[0.2em] transition-all"
      >
        Request Immediate Assistance
      </button>
    </form>
  );
};

export default function App() {
  const reviews: Review[] = [
    { name: "Patchanon Sanchon", text: "Best service ever! The team was professional, fast, and extremely effective. Within one treatment, the issue was handled." },
    { name: "Domenic", text: "A TRUE FIVE STAR service. Yoel’s customer service is detailed, informative, and top-tier." },
    { name: "Pierre", text: "Reliable long-term pest control for my restaurant. Essential service and always delivers." },
    { name: "Yoew", text: "Quick, professional, and effective. Great overall experience." },
    { name: "Franca Marino", text: "Highly recommend Juan Castillo — knowledgeable, sincere, and excellent at his craft." },
    { name: "Nyla White", text: "Extremely knowledgeable, professional, and friendly. Fantastic experience from start to finish." },
    { name: "Valentina Almeida", text: "Easy booking, very professional, clean, and always on time." },
    { name: "Whitney Rockley", text: "Same-day service, super efficient, and reasonably priced. My go-to pest control." },
    { name: "Jay Casarin", text: "Helped resolve a serious mouse issue quickly and professionally." },
    { name: "Brad", text: "10/10 service. Professional, personable, and genuinely cares about solving your problem." },
    { name: "J B", text: "Friendly, timely, and efficient. Highly recommend." },
  ];

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Same-Day Banner */}
      <div className="bg-gold text-black py-2 text-center text-xs font-bold uppercase tracking-[0.3em] fixed top-0 left-0 w-full z-[60]">
        ⚡ Same-Day Service Available — Limited Slots Remaining ⚡
      </div>

      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden pt-10">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=1920" 
            alt="Clean Modern Home" 
            className="w-full h-full object-cover opacity-40"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent"></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <span className="text-gold font-bold uppercase tracking-[0.4em] mb-6 block text-sm">
              Premium Pest Solutions
            </span>
            <h1 className="text-5xl md:text-8xl font-display font-extrabold mb-8 leading-[0.9] tracking-tighter">
              MAYDAY – WHEN PESTS <br />
              <span className="text-premium-red">STRIKE, WE ANSWER.</span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-300 max-w-3xl mx-auto mb-12 font-light leading-relaxed">
              Fast, professional pest control with guaranteed results. <br className="hidden md:block" />
              Trusted by hundreds of satisfied clients.
            </p>
            <div className="flex flex-col md:flex-row items-center justify-center gap-6">
              <a 
                href="#booking" 
                className="w-full md:w-auto bg-premium-red hover:bg-red-700 text-white px-10 py-5 rounded-sm font-extrabold uppercase tracking-widest transition-all transform hover:scale-105"
              >
                Book Now
              </a>
              <a 
                href="#booking" 
                className="w-full md:w-auto border border-white/20 hover:border-gold hover:text-gold text-white px-10 py-5 rounded-sm font-extrabold uppercase tracking-widest transition-all"
              >
                Get a Free Quote
              </a>
            </div>
          </motion.div>
        </div>

        {/* Trust Badges */}
        <div className="absolute bottom-10 left-0 w-full hidden md:flex justify-center gap-12 opacity-50">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5" />
            <span className="text-xs font-bold uppercase tracking-widest">Licensed & Insured</span>
          </div>
          <div className="flex items-center gap-2">
            <Star className="w-5 h-5" />
            <span className="text-xs font-bold uppercase tracking-widest">5-Star Rated</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5" />
            <span className="text-xs font-bold uppercase tracking-widest">Guaranteed Results</span>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-24 bg-charcoal/30">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-6xl font-display font-bold mb-6 uppercase tracking-tight">
              Elite <span className="text-premium-red">Services</span>
            </h2>
            <div className="w-24 h-1 bg-premium-red mx-auto"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <ServiceCard 
              icon={Home}
              title="Residential Pest Control"
              description="Protect your sanctuary with our high-end home defense systems. We don't just treat; we fortify your living space against all intruders."
            />
            <ServiceCard 
              icon={Building2}
              title="Commercial Pest Control"
              description="Discreet, powerful solutions for businesses. We maintain your professional reputation with zero-tolerance pest management."
            />
            <ServiceCard 
              icon={Zap}
              title="Emergency Pest Removal"
              description="When the situation is critical, we respond instantly. Rapid extraction services for immediate peace of mind."
            />
            <ServiceCard 
              icon={MousePointer2}
              title="Rodent Control"
              description="Advanced exclusion and elimination strategies for mice and rats. We find the source and seal it for good."
            />
            <ServiceCard 
              icon={Bug}
              title="Insect Control"
              description="Total eradication of ants, cockroaches, bed bugs, and more. Precision treatments that deliver absolute results."
            />
            <div className="glass-card p-8 rounded-sm flex flex-col justify-center items-center text-center border-dashed border-premium-red/30">
              <h3 className="text-xl font-bold mb-4 uppercase tracking-tight">Need a Custom Plan?</h3>
              <p className="text-gray-400 mb-6">Every property is unique. Let our experts design a bespoke protection strategy for you.</p>
              <a href="#booking" className="text-gold font-bold uppercase tracking-widest hover:underline">Contact Us →</a>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section id="why-us" className="py-24 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-premium-red/5 -skew-x-12 translate-x-1/4"></div>
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-4xl md:text-6xl font-display font-bold mb-10 uppercase tracking-tight leading-none">
                WHY <span className="text-premium-red">MAYDAY</span> IS THE <br />
                GOLD STANDARD
              </h2>
              <div className="space-y-8">
                {[
                  { icon: Star, title: "5-Star Rated Service", desc: "Consistently recognized for excellence by our elite clientele." },
                  { icon: Clock, title: "Same-Day Service Available", desc: "We understand urgency. If you strike, we answer immediately." },
                  { icon: Shield, title: "Licensed & Insured Experts", desc: "Complete protection and peace of mind for every client." },
                  { icon: Zap, title: "On-site Services", desc: "Professional, comprehensive on-site treatments at your location." },
                  { icon: CheckCircle, title: "Appointment Required", desc: "We ensure dedicated time for every client. Book your slot today." },
                  { icon: Brain, title: "Experienced & Knowledgeable", desc: "Our team, led by experts like Yoel, brings years of mastery." },
                ].map((item, i) => (
                  <motion.div 
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="flex gap-6"
                  >
                    <div className="flex-shrink-0 w-12 h-12 border border-gold/30 flex items-center justify-center rounded-sm text-gold">
                      <item.icon className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="text-lg font-bold uppercase tracking-widest mb-2">{item.title}</h4>
                      <p className="text-gray-400">{item.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
            <div className="relative">
              <div className="absolute -inset-4 border border-gold/20 rounded-sm"></div>
              <img 
                src="https://images.unsplash.com/photo-1521791136064-7986c2923216?auto=format&fit=crop&q=80&w=800" 
                alt="Professional Team" 
                className="relative z-10 rounded-sm grayscale hover:grayscale-0 transition-all duration-700"
                referrerPolicy="no-referrer"
              />
              <div className="absolute -bottom-8 -left-8 bg-premium-red p-8 rounded-sm z-20 hidden md:block">
                <span className="text-4xl font-display font-black block">10+</span>
                <span className="text-xs font-bold uppercase tracking-widest opacity-80">Years of Excellence</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Reviews Section */}
      <section id="reviews" className="py-24 bg-charcoal/50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-6xl font-display font-bold mb-6 uppercase tracking-tight">
              Trusted by <span className="text-premium-red">Hundreds</span>
            </h2>
            <p className="text-gray-400 uppercase tracking-[0.3em] text-sm">Real Stories from Real Clients</p>
          </div>
          <ReviewSlider reviews={reviews} />
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
            <div className="order-2 md:order-1">
              <img 
                src="https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&q=80&w=800" 
                alt="Office Meeting" 
                className="rounded-sm opacity-60"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="order-1 md:order-2">
              <h2 className="text-4xl md:text-6xl font-display font-bold mb-8 uppercase tracking-tight">
                OUR <span className="text-premium-red">LEGACY</span>
              </h2>
              <p className="text-xl text-gray-300 mb-6 leading-relaxed">
                MAYDAY Pest Control was founded on a simple principle: <span className="text-white font-bold">uncompromising quality.</span> We don't just provide a service; we provide a promise of safety and professionalism.
              </p>
              <p className="text-gray-400 mb-8 leading-relaxed">
                With years of experience in the field, our team—led by experts like Yoel and Juan Castillo—approaches every job with a customer-first mindset and obsessive attention to detail. We've built our reputation on proven results and the sincere belief that every client deserves a 5-star experience.
              </p>
              <div className="grid grid-cols-2 gap-8">
                <div>
                  <h4 className="text-gold font-bold uppercase tracking-widest mb-2">Experience</h4>
                  <p className="text-sm text-gray-500">Decades of combined field expertise.</p>
                </div>
                <div>
                  <h4 className="text-gold font-bold uppercase tracking-widest mb-2">Mindset</h4>
                  <p className="text-sm text-gray-500">Customer-first, results-driven approach.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Booking Section */}
      <section id="booking" className="py-24 bg-gradient-to-b from-black to-charcoal">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-6xl font-display font-bold mb-6 uppercase tracking-tight">
              SECURE YOUR <span className="text-premium-red">PROTECTION</span>
            </h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Ready to eliminate the threat? Fill out the form below for immediate assistance from our elite team.
            </p>
          </div>
          <div className="max-w-4xl mx-auto">
            <BookingForm />
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-24 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="space-y-6">
              <div className="flex items-center gap-2 mb-8">
                <div className="w-8 h-8 bg-premium-red flex items-center justify-center rounded-sm rotate-45">
                  <Shield className="text-white -rotate-45 w-5 h-5" />
                </div>
                <span className="text-xl font-display font-extrabold tracking-tighter">
                  MAYDAY<span className="text-premium-red">.</span>
                </span>
              </div>
              <p className="text-gray-500 text-sm leading-relaxed">
                The premier choice for high-end pest control. We answer the call when pests strike, delivering guaranteed results with professional precision.
              </p>
              <div className="flex gap-4">
                {/* Social placeholders */}
                {[1,2,3,4].map(i => (
                  <div key={i} className="w-10 h-10 border border-white/10 rounded-full flex items-center justify-center hover:border-gold transition-colors cursor-pointer">
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-6">
              <h4 className="text-lg font-bold uppercase tracking-widest">Contact Info</h4>
              <ul className="space-y-4">
                <li className="flex items-center gap-4 text-gray-400">
                  <Phone className="w-5 h-5 text-premium-red" />
                  <span>+16472446425</span>
                </li>
                <li className="flex items-center gap-4 text-gray-400">
                  <Mail className="w-5 h-5 text-premium-red" />
                  <span>elite@maydaypest.com</span>
                </li>
                <li className="flex items-center gap-4 text-gray-400">
                  <MapPin className="w-5 h-5 text-premium-red" />
                  <span>11 Foundry Ave, Toronto, ON M6H 0B7</span>
                </li>
              </ul>
            </div>

            <div className="space-y-6">
              <h4 className="text-lg font-bold uppercase tracking-widest">Service Hours</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li className="flex justify-between">
                  <span>Monday - Friday</span>
                  <span className="text-white">7:00 AM - 9:00 PM</span>
                </li>
                <li className="flex justify-between">
                  <span>Saturday</span>
                  <span className="text-white">8:00 AM - 6:00 PM</span>
                </li>
                <li className="flex justify-between">
                  <span>Sunday</span>
                  <span className="text-premium-red font-bold">EMERGENCY ONLY</span>
                </li>
                <li className="pt-4 text-gold font-bold">
                  24/7 Emergency Response Available
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 bg-black border-t border-white/5 text-center">
        <p className="text-gray-600 text-xs uppercase tracking-[0.2em]">
          © {new Date().getFullYear()} MAYDAY Pest Control. All Rights Reserved. | Licensed & Insured
        </p>
      </footer>

      <AIChatbot />
    </div>
  );
}
