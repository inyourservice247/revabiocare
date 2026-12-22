import Link from 'next/link';
import type { Metadata } from 'next';
import { publicMetadata } from '@/lib/site';

import HomeSlider from './home-slider';
import './homepage.css';

export const metadata: Metadata = publicMetadata({
  title: 'Reva Biocare',
  description: 'Ingredient sourcing, supply and procurement for pharmaceuticals, nutrition, food and agriculture.',
  path: '/',
  absoluteTitle: true,
});

export default function Home() {
 return <main className="reva-home"><HomeSlider />
<section className="shell flow" aria-label="How we work"><article><small>01</small><h3>Product-led enquiries</h3><p>Share the product name, grade, quantity and intended use.</p></article><article><small>02</small><h3>Documentation coordination</h3><p>We check which specifications and certificates your team needs.</p></article><article><small>03</small><h3>Commercial responsiveness</h3><p>Get a clear response on availability, pricing and delivery times.</p></article><article><small>04</small><h3>Requirement-based sourcing</h3><p>Compare sourcing options against your specifications and budget.</p></article></section>
<section className="band"><div className="shell service"><figure className="approved"><img alt="Pharmaceutical testing, tablet manufacturing and laboratory research" src="/home/5.webp" loading="lazy" /></figure><div><p className="eyebrow">Our services</p><h2>Sourcing &amp; Supply Solutions</h2><ul><li><h3>Pharmaceutical Sourcing</h3><p>Find suppliers who can meet your material specifications and grade requirements.</p></li><li><h3>API Supply &amp; Distribution</h3><p>Check API availability, pack sizes and delivery schedules for your order.</p></li><li><h3>Import Coordination</h3><p>Track overseas shipments, documents and arrival dates.</p></li><li><h3>Export Coordination</h3><p>Coordinate packing and export paperwork with buyers and suppliers before dispatch.</p></li></ul><Link className="more" href="/services">Explore our services →</Link></div></div></section>
<section className="shell offerings"><article><h3>Procurement Solutions</h3><p>Compare supplier quotes, lead times and order quantities to find the best fit for your production schedule and budget.</p></article><article><h3>Raw Materials Supply</h3><p>Source active ingredients, excipients and other raw materials to the grade and specifications your formulation requires.</p></article><article><h3>Finished Products Sourcing &amp; CDMO</h3><p>Identify finished product suppliers and contract development and manufacturing partners for your dosage form and target market’s regulatory requirements.</p></article></section>
<section className="final-cta"><div className="shell"><h2>Have a requirement to discuss?</h2><Link className="button" href="/contact">Send a Requirement</Link></div></section></main>;
}
