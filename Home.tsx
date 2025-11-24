import React, { useState } from 'react';
import { ChevronRight, Shield, Users, Leaf, Globe, Award, BarChart, ExternalLink, Timer, ArrowRight, TrendingUp, FileText, Check, Mail, Copy } from 'lucide-react';
import { Plan } from '../types';
import { Modal } from '../components/ui/Modal';
import { api } from '../services/api';

interface HomeProps {
  onGetStarted: () => void;
  plans: Plan[];
}

export const Home: React.FC<HomeProps> = ({ onGetStarted, plans }) => {
  const [showWaitlistModal, setShowWaitlistModal] = useState(false);
  const [waitlistEmail, setWaitlistEmail] = useState('');
  const [waitlistStatus, setWaitlistStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [waitlistMessage, setWaitlistMessage] = useState('');
  const [copied, setCopied] = useState(false);

  const solanaAddress = "2tHKr3XdeYEaNfW8BBJuiiUG2VJxy66psjJv5xn9fFTc";

  const handleCopyAddress = () => {
    navigator.clipboard.writeText(solanaAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleJoinWaitlist = async (e: React.FormEvent) => {
    e.preventDefault();
    setWaitlistStatus('loading');
    try {
      await api.joinWaitlist(waitlistEmail);
      setWaitlistStatus('success');
      setWaitlistMessage("Payment recorded. You've been added to the priority list!");
      setWaitlistEmail('');
      setTimeout(() => {
        setShowWaitlistModal(false);
        setWaitlistStatus('idle');
        setWaitlistMessage('');
        setCopied(false);
      }, 3500);
    } catch (err: any) {
      setWaitlistStatus('error');
      setWaitlistMessage(err.message);
    }
  };

  const handleWhitepaperDownload = () => {
    // Simulate a file download
    const element = document.createElement("a");
    const file = new Blob(
      ["Agroco Coin - Whitepaper v1.0\n\nAbstract: Agroco Coin represents a decentralized approach to sustainable agricultural financing... (Demo Content)"], 
      {type: 'text/plain'}
    );
    element.href = URL.createObjectURL(file);
    element.download = "Agroco_Whitepaper_v1.0.txt";
    document.body.appendChild(element); // Required for this to work in FireFox
    element.click();
    document.body.removeChild(element);
    alert("Agroco Whitepaper downloaded!");
  };

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-green-900 via-green-800 to-green-700 text-white py-32 overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[url('https://images.unsplash.com/photo-1625246333195-98d804e9b3c7?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80')] bg-cover bg-center"></div>
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="container mx-auto px-4 relative z-10 text-center">
          <div className="inline-flex items-center bg-white/10 backdrop-blur-md px-4 py-2 rounded-full mb-8 border border-white/20">
            <span className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></span>
            <span className="text-sm font-medium text-green-100">Sustainable Agricultural Investment</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-bold mb-8 tracking-tight leading-tight">
            Invest in the <span className="text-green-300">Future</span> of <br className="hidden md:block" /> Global Agriculture
          </h1>
          <p className="text-xl md:text-2xl mb-10 max-w-3xl mx-auto text-green-50 font-light leading-relaxed">
            Secure, profitable, and innovative investments with Agroco. Powered by sustainable farming and smart contracts.
          </p>
          <div className="flex flex-col md:flex-row justify-center gap-4">
            <button
              onClick={onGetStarted}
              className="bg-yellow-400 text-green-950 px-8 py-4 rounded-full font-bold text-lg hover:bg-yellow-300 transition shadow-xl hover:shadow-yellow-400/20 hover:-translate-y-1 flex items-center justify-center"
            >
              Start Investing Now <ChevronRight className="ml-2" size={20} />
            </button>
            <button className="bg-transparent border border-white/30 text-white px-8 py-4 rounded-full font-semibold text-lg hover:bg-white/10 transition backdrop-blur-sm">
              View Plans
            </button>
          </div>
        </div>
        
        {/* Floating Stats */}
        <div className="absolute bottom-0 left-0 right-0 bg-white/5 backdrop-blur-lg border-t border-white/10 py-6 hidden md:block">
          <div className="container mx-auto flex justify-around text-center">
             <div>
               <p className="text-3xl font-bold text-white">$120M+</p>
               <p className="text-green-200 text-sm uppercase tracking-wider">Total Invested</p>
             </div>
             <div>
               <p className="text-3xl font-bold text-white">15K+</p>
               <p className="text-green-200 text-sm uppercase tracking-wider">Active Investors</p>
             </div>
             <div>
               <p className="text-3xl font-bold text-white">24/7</p>
               <p className="text-green-200 text-sm uppercase tracking-wider">Support & Monitoring</p>
             </div>
          </div>
        </div>
      </section>

      {/* Agroco Coin Launch Section */}
      <section className="bg-gray-900 py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1639322537228-f710d846310a?q=80&w=2232&auto=format&fit=crop')] bg-cover bg-center opacity-10"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-gray-900 via-gray-900/95 to-gray-900/80"></div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-12">
            <div className="lg:w-1/2 text-left">
              <div className="inline-flex items-center gap-2 bg-yellow-500/20 border border-yellow-500/50 text-yellow-400 px-4 py-1.5 rounded-full text-sm font-bold uppercase tracking-wider mb-6">
                <Timer size={16} />
                <span>Coming Soon</span>
              </div>
              
              <h2 className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight">
                The <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-200">Agroco Coin</span><br />
                Launch Event
              </h2>
              
              <p className="text-xl text-gray-300 mb-8 leading-relaxed max-w-xl">
                Join the financial revolution of agriculture. The official Agroco Coin launches on <strong className="text-white">January 25th</strong>. Stake, trade, and govern the future of farming.
              </p>

              <div className="flex flex-wrap gap-4 mb-10">
                <div className="bg-gray-800/50 backdrop-blur border border-gray-700 p-4 rounded-xl min-w-[100px] text-center">
                  <span className="block text-3xl font-bold text-white mb-1">Jan</span>
                  <span className="text-xs text-gray-400 uppercase tracking-widest">Month</span>
                </div>
                <div className="bg-gray-800/50 backdrop-blur border border-gray-700 p-4 rounded-xl min-w-[100px] text-center">
                  <span className="block text-3xl font-bold text-yellow-400 mb-1">25</span>
                  <span className="text-xs text-gray-400 uppercase tracking-widest">Day</span>
                </div>
                <div className="bg-gray-800/50 backdrop-blur border border-gray-700 p-4 rounded-xl min-w-[100px] text-center">
                  <span className="block text-3xl font-bold text-white mb-1">2025</span>
                  <span className="text-xs text-gray-400 uppercase tracking-widest">Year</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <button 
                  onClick={() => setShowWaitlistModal(true)}
                  className="bg-yellow-400 text-black px-8 py-4 rounded-xl font-bold text-lg hover:bg-yellow-300 transition flex items-center justify-center shadow-lg shadow-yellow-400/20"
                >
                  Join Presale Waitlist
                </button>
                <button 
                  onClick={handleWhitepaperDownload}
                  className="bg-white/10 text-white border border-white/20 px-8 py-4 rounded-xl font-bold text-lg hover:bg-white/20 transition flex items-center justify-center backdrop-blur-sm"
                >
                  Read Whitepaper <ArrowRight className="ml-2" size={20} />
                </button>
              </div>
            </div>

            <div className="lg:w-1/2 relative">
              <div className="relative z-10 transform hover:scale-105 transition duration-700">
                 <div className="absolute inset-0 bg-yellow-500 blur-[80px] opacity-20 rounded-full"></div>
                 <img 
                   src="https://images.unsplash.com/photo-1622630998477-20aa696fab05?q=80&w=2000&auto=format&fit=crop" 
                   alt="Agroco Coin Concept" 
                   className="relative rounded-3xl shadow-2xl border border-gray-700/50 w-full max-w-lg mx-auto"
                 />
                 
                 {/* Floating Element */}
                 <div className="absolute -bottom-6 -left-6 bg-gray-800 p-4 rounded-xl border border-gray-700 shadow-xl hidden md:block animate-bounce" style={{animationDuration: '3s'}}>
                    <div className="flex items-center gap-3">
                       <div className="bg-green-500/20 p-2 rounded-lg text-green-500">
                          <TrendingUp size={24} />
                       </div>
                       <div>
                          <p className="text-xs text-gray-400 uppercase">Target Price</p>
                          <p className="text-lg font-bold text-white">$1.50 <span className="text-green-500 text-sm ml-1">(+50%)</span></p>
                       </div>
                    </div>
                 </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mom Earth NFT Section */}
      <section className="py-20 bg-stone-100 overflow-hidden relative">
        <div className="container mx-auto px-4">
          <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
            <div className="grid md:grid-cols-2">
              <div className="h-96 md:h-auto relative">
                <img 
                  src="https://images.unsplash.com/photo-1528183429752-a97d0bf99b5a?q=80&w=2070&auto=format&fit=crop" 
                  alt="Mom Earth NFT Art" 
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-8">
                  <div>
                    <span className="bg-purple-500 text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-2 inline-block">
                      Exclusive Drop
                    </span>
                    <h3 className="text-white text-3xl font-bold">Mom Earth NFT Collection</h3>
                  </div>
                </div>
              </div>
              <div className="p-10 flex flex-col justify-center">
                <h2 className="text-3xl font-bold text-gray-900 mb-4">Own a Piece of Digital Nature</h2>
                <p className="text-gray-600 text-lg mb-6 leading-relaxed">
                  We are proud to partner with the <strong>Mom Earth</strong> project. Every NFT purchased contributes directly to sustainable farming initiatives and reforestation projects worldwide.
                </p>
                <ul className="space-y-3 mb-8">
                  <li className="flex items-center text-gray-700">
                    <Leaf className="text-green-500 mr-3" size={20} />
                    <span>Supports organic farmers directly</span>
                  </li>
                  <li className="flex items-center text-gray-700">
                    <Shield className="text-green-500 mr-3" size={20} />
                    <span>Verified carbon credits included</span>
                  </li>
                  <li className="flex items-center text-gray-700">
                    <Award className="text-green-500 mr-3" size={20} />
                    <span>Exclusive Agroco yield multipliers</span>
                  </li>
                </ul>
                <div className="flex flex-col sm:flex-row gap-4">
                  <button className="px-8 py-3 bg-purple-600 text-white rounded-lg font-bold hover:bg-purple-700 transition flex items-center justify-center">
                    View Collection <ExternalLink size={18} className="ml-2" />
                  </button>
                  <button className="px-8 py-3 border border-gray-300 text-gray-700 rounded-lg font-bold hover:bg-gray-50 transition">
                    Learn More
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-bold text-green-900 mb-4">Why Choose Agroco?</h2>
            <p className="text-gray-600 text-lg">We combine traditional agricultural expertise with modern blockchain technology to deliver superior returns.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-12">
             <div className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-md transition group">
               <div className="w-14 h-14 bg-green-100 rounded-xl flex items-center justify-center text-green-600 mb-6 group-hover:bg-green-600 group-hover:text-white transition">
                 <Shield size={28} />
               </div>
               <h3 className="text-xl font-bold text-gray-900 mb-3">Secure & Insured</h3>
               <p className="text-gray-600 leading-relaxed">Your principal is secured by real-world assets. Our agricultural operations are fully insured against natural disasters.</p>
             </div>

             <div className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-md transition group">
               <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 mb-6 group-hover:bg-blue-600 group-hover:text-white transition">
                 <Globe size={28} />
               </div>
               <h3 className="text-xl font-bold text-gray-900 mb-3">Global Operations</h3>
               <p className="text-gray-600 leading-relaxed">Diversify your portfolio with farms across 4 continents, mitigating regional risks and seasonality.</p>
             </div>

             <div className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-md transition group">
               <div className="w-14 h-14 bg-purple-100 rounded-xl flex items-center justify-center text-purple-600 mb-6 group-hover:bg-purple-600 group-hover:text-white transition">
                 <BarChart size={28} />
               </div>
               <h3 className="text-xl font-bold text-gray-900 mb-3">Daily Returns</h3>
               <p className="text-gray-600 leading-relaxed">Enjoy consistent daily profit accruals. Withdraw your earnings anytime or reinvest for compound growth.</p>
             </div>
          </div>
        </div>
      </section>

      {/* Plans Section */}
      <section id="plans" className="py-24">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold text-center text-green-900 mb-6">Investment Plans</h2>
          <p className="text-center text-gray-600 max-w-2xl mx-auto mb-16">
            Tailored investment solutions designed to meet your financial goals.
          </p>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {plans.map(plan => (
              <div key={plan.id} className={`bg-white rounded-2xl shadow-xl overflow-hidden border transition-transform hover:scale-105 ${plan.recommended ? 'border-yellow-400 ring-4 ring-yellow-400/20 relative' : 'border-gray-100'}`}>
                {plan.recommended && (
                  <div className="bg-yellow-400 text-green-900 text-center py-2 text-sm font-bold uppercase tracking-widest">
                    Best Value
                  </div>
                )}
                <div className="p-8">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                  <div className="flex items-baseline mb-6">
                    <span className="text-4xl font-extrabold text-green-600">{plan.dailyRate}</span>
                    <span className="text-gray-500 ml-2 font-medium">return</span>
                  </div>
                  <p className="text-gray-600 mb-8 h-16">{plan.description}</p>
                  
                  <ul className="space-y-4 mb-8">
                    {plan.features.map((feat, i) => (
                      <li key={i} className="flex items-center text-gray-700">
                        <div className="w-5 h-5 rounded-full bg-green-100 text-green-600 flex items-center justify-center mr-3">
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
                        </div>
                        {feat}
                      </li>
                    ))}
                  </ul>
                  
                  <button 
                    onClick={onGetStarted}
                    className={`w-full py-4 rounded-xl font-bold transition ${
                      plan.recommended 
                      ? 'bg-green-600 text-white hover:bg-green-700 shadow-lg hover:shadow-green-600/30' 
                      : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
                    }`}
                  >
                    Choose Plan
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-green-900 text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">Ready to Grow Your Wealth?</h2>
          <p className="text-green-100 mb-8 max-w-2xl mx-auto">Join thousands of investors who have trusted Agroco with their financial future.</p>
          <button onClick={onGetStarted} className="bg-white text-green-900 px-10 py-4 rounded-full font-bold text-lg hover:bg-gray-100 transition">
            Create Free Account
          </button>
        </div>
      </section>

      {/* Waitlist Modal */}
      <Modal isOpen={showWaitlistModal} onClose={() => setShowWaitlistModal(false)} title="Join Presale Waitlist">
        <div className="p-4">
          <div className="text-center mb-6">
             <div className="w-12 h-12 bg-yellow-100 text-yellow-600 rounded-full flex items-center justify-center mx-auto mb-3">
               <Timer size={24} />
             </div>
             <h3 className="text-xl font-bold text-gray-900">Get Early Access</h3>
             <p className="text-gray-500 text-sm mt-1">Be the first to know when Agroco Coin launches. Early investors get 15% bonus tokens.</p>
             
             <div className="mt-6 bg-gray-50 border border-gray-200 rounded-xl p-4 text-left">
                <div className="flex justify-between items-center mb-2">
                   <span className="text-sm font-semibold text-gray-700">Reservation Fee</span>
                   <span className="text-lg font-bold text-green-600">$50.00</span>
                </div>
                <p className="text-xs text-gray-600 mb-3 leading-relaxed">
                   Please send $50 worth of SOL to the MetaMask (Solana Snap) address below:
                </p>
                <div className="flex items-center gap-2 mb-2">
                   <div className="flex-1 bg-white border border-gray-300 rounded-lg px-3 py-2 text-xs font-mono text-gray-600 break-all">
                      {solanaAddress}
                   </div>
                   <button 
                      type="button"
                      onClick={handleCopyAddress}
                      className="p-2 bg-gray-200 hover:bg-gray-300 rounded-lg transition text-gray-700"
                      title="Copy Address"
                   >
                      {copied ? <Check size={16} className="text-green-600" /> : <Copy size={16} />}
                   </button>
                </div>
                <p className="text-[10px] text-gray-500 italic">
                   *Ensure you are using the Solana network wallet.
                </p>
             </div>
          </div>

          {waitlistStatus === 'success' ? (
            <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center animate-in fade-in zoom-in duration-300">
               <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-3">
                 <Check size={24} />
               </div>
               <p className="text-green-800 font-semibold">{waitlistMessage}</p>
            </div>
          ) : (
            <form onSubmit={handleJoinWaitlist} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input 
                    type="email" 
                    value={waitlistEmail}
                    onChange={(e) => setWaitlistEmail(e.target.value)}
                    required
                    placeholder="you@example.com"
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                  />
                </div>
              </div>
              
              {waitlistStatus === 'error' && (
                <div className="text-sm text-red-600 bg-red-50 p-3 rounded-lg border border-red-100">
                  {waitlistMessage}
                </div>
              )}

              <button 
                type="submit" 
                disabled={waitlistStatus === 'loading'}
                className="w-full bg-gray-900 text-white py-3 rounded-lg font-bold hover:bg-black transition disabled:opacity-70 flex items-center justify-center"
              >
                {waitlistStatus === 'loading' ? 'Processing...' : 'I have sent payment, Join Waitlist'}
              </button>
            </form>
          )}
        </div>
      </Modal>
    </div>
  );
}