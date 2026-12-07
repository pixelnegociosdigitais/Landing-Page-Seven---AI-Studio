import { useEffect, useState } from 'react';
import { listPartners, type Partner } from '../services/partnerService';
import { Container, Section, SectionHeading } from './ui';
import AnimatedSection from './AnimatedSection';

export default function PartnersSection() {
  const [partners,setPartners] = useState<Partner[]>([]);
  useEffect(() => {
    let mounted = true;
    listPartners(true).then(items => { if (mounted) setPartners(items); }).catch(error => console.error('Falha ao carregar parceiros:', error));
    return () => { mounted = false; };
  }, []);
  if (!partners.length) return null;
  return <AnimatedSection><Section spacing="compact" className="border-t border-[var(--border-subtle)]">
    <Container size="xl">
      <SectionHeading eyebrow="CONEXÕES" title="Nossos parceiros" align="center" level={2} className="mb-10" />
      <div className="flex flex-wrap justify-center gap-5">
        {partners.map(p => <figure key={p.id} className="w-[calc(50%-0.625rem)] sm:w-48 flex flex-col items-center gap-3">
          <div className="w-full h-28 rounded-xl bg-white p-4 flex items-center justify-center">
            <img src={p.logoUrl} alt={p.name || 'Logomarca de parceiro da +Seven'} loading="lazy" decoding="async" className="max-w-full max-h-full object-contain" />
          </div>
          {p.name && <figcaption className="text-center text-sm text-[var(--text-secondary)] break-words max-w-full">{p.name}</figcaption>}
        </figure>)}
      </div>
    </Container>
  </Section></AnimatedSection>;
}
