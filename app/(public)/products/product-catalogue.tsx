'use client';

import Link from 'next/link';
import { useMemo, useRef, useState } from 'react';

type PublicProduct = {
  id: string;
  name: string;
  slug: string;
  categories: Array<{ id: string; name: string; slug: string }>;
  cas: string | null;
  grades: string[];
  description: string;
};

type PublicCategory = { id: string; name: string; slug: string };

export default function ProductCatalogue({ products, categories }: { products: PublicProduct[]; categories: PublicCategory[] }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const active = categories.find(item => item.id === category);
  function choose(id: string) {
    setCategory(id);
    setOpen(false);
    toggle.current?.focus();
  }
  const rows = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return products.filter((product) => {
      const inCategory = category === 'All' || product.categories.some((item) => item.id === category);
      const searchable = [product.name, ...product.categories.map((item) => item.name), product.cas, ...product.grades].filter(Boolean).join(' ').toLowerCase();
      return inCategory && (!normalizedQuery || searchable.includes(normalizedQuery));
    });
  }, [products, query, category]);

  const clearFilters = () => {
    setQuery('');
    choose('All');
  };

  return (
    <main className="page catalogue-page">
      <style>{`.product-card .eyebrow:before,.product-card .eyebrow:after{display:none!important}
.product-card .eyebrow{margin-bottom:10px}
.catalogue-page h1{text-wrap:balance}
#toggle,.filters button{transition:background-color .18s,color .18s}

#toggle:hover,#toggle:focus-visible,.filters button:hover{background:var(--gold);color:var(--teal)}

.catalogue-grid .product-card{min-height:0;padding:17px 19px 4px}

.catalogue-grid .product-card:before,.product-description:empty{display:none}

.catalogue-grid .product-card .eyebrow{margin:0 0 7px;font-size:10px;letter-spacing:.11em;line-height:1.35}

.catalogue-grid .product-card h3{margin:0 0 4px;font-size:21px;line-height:1.14}

.catalogue-grid .product-action{font-size:13px}

.catalogue-page [hidden]{display:none!important}
.tools{display:flex;gap:10px;max-width:740px;margin:7px 0 14px}
.tools .catalogue-search{margin:0;min-width:0;flex:1;max-width:none;font-size:16px}
#toggle{background:var(--teal);color:white;display:flex;align-items:center;gap:8px;padding:0 20px;font-weight:600;border:none;cursor:pointer}
#toggle[aria-expanded=true]{background:var(--gold);color:var(--teal)}
#clearCat{padding:8px 12px;border:1px solid var(--gold);background:var(--ivory);color:var(--teal);cursor:pointer;margin-bottom:12px}
.catalogue-page h1{font-size:clamp(34px,4vw,60px);max-width:none}
.catalogue-page .lede{margin-top:10px}
.filters button{max-width:100%}
`}</style>
      <div className="shell">
        <p className="eyebrow">PRODUCTS</p>
        <h1>Search Various Range of Products</h1>
        <p className="lede">Search the product catalogue by name or category.</p>
        <div className="catalogue-controls" onKeyDown={e => { if (open && e.key === 'Escape') choose(category); }}>
          <label className="catalogue-search-label" htmlFor="catalogue-search">Search products</label>
          <div className="tools">
            <input type="search" id="catalogue-search" className="catalogue-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search products" />
            <button id="toggle" ref={toggle} aria-expanded={open} aria-controls="categories" onClick={() => setOpen(!open)}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M2 5h20l-8 9v6l-4 2v-8Z"/></svg>
              Filter
            </button>
          </div>
          {active && <button id="clearCat" aria-label={`Remove filter ${active.name}`} onClick={() => choose('All')}>{active.name} ×</button>}
          <div hidden={!open} id="categories" className="filters" aria-label="Product categories">
            {[{ id: 'All', name: 'All', slug: 'all' }, ...categories].map((item) => {
              const selected = item.id === category;
              return <button key={item.id} className={selected ? 'filter-active' : undefined} aria-pressed={selected} onClick={() => choose(item.id)}>{item.name}</button>;
            })}
          </div>
        </div>
        <p className="result-count" role="status" aria-live="polite" aria-atomic="true">{rows.length} {rows.length === 1 ? 'product' : 'products'}</p>
        {rows.length > 0 ? (
          <div className="catalogue-grid" data-result-count={Math.min(rows.length, 3)}>
            {rows.map((product) => (
              <article className="card product-card" key={product.id} data-product-slug={product.slug}>
                <p className="eyebrow">{product.categories.map((item) => item.name).join(' · ')}</p>
                <h3><Link className="product-name-link" href={`/contact?requirement=${encodeURIComponent(product.name)}`}>{product.name}</Link></h3>
                {(product.cas || product.grades.length > 0) && <dl className="product-meta">{product.cas && <><dt>CAS</dt><dd>{product.cas}</dd></>}{product.grades.length > 0 && <><dt>Grades</dt><dd>{product.grades.join(', ')}</dd></>}</dl>}
                <p className="product-description">{product.description}</p>
                <Link className="product-action" href={`/contact?requirement=${encodeURIComponent(product.name)}`}>Send Requirement →</Link>
              </article>
            ))}
          </div>
        ) : <div className="no-results" role="status"><h2>No products match your search.</h2><button className="button" onClick={clearFilters}>Clear filters</button></div>}
      </div>
    </main>
  );
}
