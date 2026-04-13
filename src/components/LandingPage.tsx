import React from 'react';
import { motion } from 'motion/react';
import { MapPin, Phone, Info, Landmark } from 'lucide-react';

interface LandingPageProps {
  onStart: () => void;
}

export default function LandingPage({ onStart }: LandingPageProps) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden bg-slate-950">
      {/* Background Decorative Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-600/20 rounded-full blur-[120px]" />
      </div>

      <main className="relative z-10 container mx-auto px-6 py-12 flex flex-col items-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-blue-300 text-sm font-medium mb-6">
            <Landmark className="w-4 h-4" />
            <span>İstanbul'un Kültürel Mirası</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-display font-bold text-white mb-6 tracking-tight">
            İstanbul <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">Müzelerini</span> Keşfet
          </h1>
          
          <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Şehrin dört bir yanındaki müzeleri interaktif harita üzerinde görün, 
            detaylı bilgilere ulaşın ve kültürel yolculuğunuzu planlayın.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={onStart}
              className="px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-semibold transition-all shadow-lg shadow-blue-600/25 hover:scale-105 active:scale-95"
            >
              Haritayı Aç
            </button>
            <a
              href="#features"
              className="px-8 py-4 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-xl font-semibold transition-all backdrop-blur-sm"
            >
              Daha Fazla Bilgi
            </a>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 1 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-24 w-full max-w-5xl"
          id="features"
        >
          <FeatureCard 
            icon={<MapPin className="w-6 h-6 text-blue-400" />}
            title="Konum Bazlı"
            description="Müzelerin tam konumlarını OpenStreetMap üzerinde görün."
          />
          <FeatureCard 
            icon={<Info className="w-6 h-6 text-indigo-400" />}
            title="Detaylı Bilgi"
            description="Adres, telefon ve ilçe bilgilerine anında erişin."
          />
          <FeatureCard 
            icon={<Phone className="w-6 h-6 text-purple-400" />}
            title="Isı Haritası"
            description="Müzelerin yoğunluk bölgelerini ısı haritası ile analiz edin."
          />
        </motion.div>
      </main>

      <footer className="mt-auto py-8 text-slate-500 text-sm">
        © {new Date().getFullYear()} İstanbul Müze Haritası. Tüm hakları saklıdır.
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm text-left hover:border-white/20 transition-colors">
      <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center mb-4">
        {icon}
      </div>
      <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
      <p className="text-slate-400 text-sm leading-relaxed">{description}</p>
    </div>
  );
}
