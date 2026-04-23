'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Minus } from 'lucide-react';
import Link from 'next/link';
import { useLang } from '@/providers/LangContext';

export default function FAQPage() {
  const { t, lang } = useLang();
  const [open, setOpen] = useState<string | null>(null);

  const faqs = lang === 'fr' ? [
    {
      section: 'Réservation',
      items: [
        { q: 'Comment réserver une voiture avec Drivoxe ?', a: 'C\'est simple. Visitez notre site ou appelez-nous. Choisissez votre voiture, définissez vos dates et finalisez la réservation en quelques clics.' },
        { q: 'Puis-je modifier ou annuler ma réservation ?', a: 'Oui, vous pouvez modifier ou annuler jusqu\'à 24h avant la prise en charge sans frais. Contactez-nous par téléphone ou e-mail.' },
        { q: 'Quel est l\'âge minimum pour louer ?', a: 'Le conducteur doit avoir au moins 21 ans et posséder un permis de conduire valide (permis international recommandé pour les visiteurs étrangers).' },
        { q: 'Y a-t-il des frais cachés ?', a: 'Non. Le prix affiché inclut tous les frais de base. Les options supplémentaires (GPS, siège enfant) sont clairement indiquées.' },
      ],
    },
    {
      section: 'Prise en charge et retour',
      items: [
        { q: 'Où puis-je récupérer ma voiture ?', a: 'Dans notre bureau à Hammamet, ou nous livrons directement à votre hôtel, villa ou à l\'aéroport Tunis-Carthage.' },
        { q: 'Que dois-je apporter lors de la prise en charge ?', a: 'Votre permis de conduire valide, passeport ou CIN, et une carte bancaire pour la caution.' },
        { q: 'Où dois-je retourner la voiture ?', a: 'Dans notre bureau à Hammamet ou à un endroit convenu à l\'avance.' },
      ],
    },
    {
      section: 'Assurance et sécurité',
      items: [
        { q: 'Quelle assurance est incluse ?', a: 'Chaque location inclut une assurance responsabilité civile complète et une couverture collision de base.' },
        { q: 'Que faire en cas d\'accident ?', a: 'Appelez immédiatement notre ligne d\'urgence 24h/24. Nous vous guiderons et enverrons de l\'aide si nécessaire.' },
      ],
    },
    {
      section: 'Paiement',
      items: [
        { q: 'Quels modes de paiement acceptez-vous ?', a: 'Espèces (TND), cartes bancaires (Visa, Mastercard) et virements. Paiement en ligne disponible.' },
        { q: 'Quand est-ce que je paie ?', a: 'Un acompte est requis à la réservation. Le solde est dû à la prise en charge.' },
      ],
    },
  ] : [
    {
      section: 'Booking and Reservations',
      items: [
        { q: 'How do I book a car with Drivoxe?', a: 'Booking is easy. Visit our website or call us directly. Select your preferred car, set your dates, and complete the reservation in a few clicks or a quick call.' },
        { q: 'Can I modify or cancel my reservation?', a: 'Yes, you can modify or cancel up to 24 hours before pickup at no cost. Contact us by phone or email and we\'ll handle it immediately.' },
        { q: 'What are the age requirements for renting a car?', a: 'Drivers must be at least 21 years old and hold a valid driver\'s license (international license recommended for foreign visitors).' },
        { q: 'Are there any hidden fees in the rental cost?', a: 'No hidden fees. The price you see includes all basic charges. Additional options like GPS, child seats are clearly listed.' },
      ],
    },
    {
      section: 'Car Pickup and Return',
      items: [
        { q: 'Where can I pick up my rental car?', a: 'You can pick up at our office in Hammamet, or we can deliver directly to your hotel, villa, or the Tunis-Carthage airport.' },
        { q: 'What do I need to bring for car pickup?', a: 'Your valid driver\'s license, passport or national ID, and a credit/debit card for the security deposit.' },
        { q: 'Where do I return the car?', a: 'Return to our Hammamet office or to any pre-agreed location.' },
      ],
    },
    {
      section: 'Insurance and Safety',
      items: [
        { q: 'What insurance is included?', a: 'Every rental includes comprehensive liability insurance and basic collision coverage.' },
        { q: 'What happens if I have an accident?', a: 'Call our 24/7 emergency line immediately. We\'ll guide you through the process and dispatch assistance if needed.' },
      ],
    },
    {
      section: 'Payment',
      items: [
        { q: 'What payment methods do you accept?', a: 'Cash (TND), bank cards (Visa, Mastercard), and bank transfers. Online payment also available.' },
        { q: 'When do I pay?', a: 'A deposit is required at booking. The remaining balance is due at pickup.' },
      ],
    },
  ];

  return (
    <div style={{ paddingTop: 68 }}>
      <div style={{ background: '#F7F7F7', borderBottom: '1px solid #efefef', padding: '56px 24px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <p style={{ fontSize: 12, color: '#aaa', marginBottom: 8, letterSpacing: 1 }}>
            HOME / <strong style={{ color: '#0A0A0A' }}>FAQ</strong>
          </p>
          <h1 style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 'clamp(36px,5vw,64px)' }}>{t.faq.title}</h1>
        </div>
      </div>

      <div style={{ maxWidth: 860, margin: '0 auto', padding: '64px 24px' }}>
        {faqs.map(section => (
          <div key={section.section} style={{ marginBottom: 48 }}>
            <h2 style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 28, marginBottom: 20, color: '#0A0A0A' }}>
              {section.section}
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {section.items.map(item => {
                const id = `${section.section}-${item.q}`;
                const isOpen = open === id;
                return (
                  <div key={id} style={{ border: '1px solid #f0f0f0', borderRadius: 14, overflow: 'hidden', background: '#fff' }}>
                    <button onClick={() => setOpen(isOpen ? null : id)} style={{
                      width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      padding: '18px 22px', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', gap: 16,
                    }}>
                      <span style={{ fontWeight: 600, fontSize: 15, color: '#0A0A0A', lineHeight: 1.4 }}>{item.q}</span>
                      <div style={{ width: 28, height: 28, borderRadius: '50%', border: '1.5px solid #e5e5e5', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: isOpen ? '#E8281E' : '#888' }}>
                        {isOpen ? <Minus size={14} /> : <Plus size={14} />}
                      </div>
                    </button>
                    <AnimatePresence>
                      {isOpen && (
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }}>
                          <div style={{ padding: '0 22px 20px', color: '#666', fontSize: 14, lineHeight: 1.8, borderTop: '1px solid #f8f8f8' }}>
                            <div style={{ paddingTop: 14 }}>{item.a}</div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        ))}

        {/* Still have questions */}
        <div style={{ background: '#F7F7F7', borderRadius: 20, padding: '40px', textAlign: 'center', marginTop: 24 }}>
          <h3 style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 32, marginBottom: 10 }}>{t.faq.stillTitle}</h3>
          <p style={{ color: '#888', fontSize: 15, marginBottom: 24 }}>{t.faq.stillSub}</p>
          <Link href="/contact" style={{ background: '#E8281E', color: '#fff', padding: '13px 32px', borderRadius: 10, fontWeight: 600, fontSize: 14, textDecoration: 'none' }}>
            {t.faq.contactUs}
          </Link>
        </div>
      </div>
    </div>
  );
}
