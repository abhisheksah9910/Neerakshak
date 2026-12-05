// ============================================================
// About.jsx - purpose of the project
// Also shows two syllabus topics:
//   1) Tailwind CSS (utility classes + responsive breakpoints) in the card grid
//   2) A MANUAL fetch inside useEffect, to compare with React Query
// ============================================================
import { useEffect, useState } from 'react';
import PageHero from '../components/PageHero.jsx';
import Card from '../components/Card.jsx';
import usePageTitle from '../hooks/usePageTitle.js';

const steps = [
  { icon: 'fa-phone-volume', title: '1. Report', text: 'A family or volunteer reports the location, the number of people and how serious the situation is.' },
  { icon: 'fa-scale-balanced', title: '2. Prioritise', text: 'Critical and high severity requests are filtered first, so the most urgent help goes out first.' },
  { icon: 'fa-boxes-packing', title: '3. Allocate', text: 'Boats, food, water and medical kits are assigned. Stock goes down automatically and can never become negative.' },
  { icon: 'fa-ship', title: '4. Rescue', text: 'A rescue team is linked to the request. When the operation is completed, the request is marked Rescued.' },
];

// Manual server-state handling. Count what we had to write: 3 states, 1 effect,
// 1 cleanup, error handling. React Query does all of this in ONE line
// (useQuery) and also adds caching, refetching and retries.
function ServerStatus() {
  const [status, setStatus] = useState('loading'); // 'loading' | 'online' | 'offline'

  useEffect(() => {
    const controller = new AbortController(); // lets us cancel the request
    const baseUrl = import.meta.env.VITE_API_URL || '';

    fetch(`${baseUrl}/api/health`, { signal: controller.signal })
      .then((response) => (response.ok ? setStatus('online') : setStatus('offline')))
      .catch((error) => {
        if (error.name !== 'AbortError') setStatus('offline'); // ignore our own cancel
      });

    return () => controller.abort(); // cleanup when the page is closed
  }, []);

  const label = { loading: 'Checking server…', online: 'Server is online', offline: 'Server is offline' }[status];
  const color = { loading: 'bg-amber-100 text-amber-800', online: 'bg-green-100 text-green-800', offline: 'bg-red-100 text-red-800' }[status];

  return (
    <p className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${color}`} role="status">
      {label}
    </p>
  );
}

export default function About() {
  usePageTitle('About');

  return (
    <div className="page-stack">
      <PageHero
        eyebrow="About NEERAKSHAK"
        title="Coordinating Flood Rescue"
        text="One place to see who needs help, what stock is available and which team is on the way."
        image="/images/hero-about.jpg"
        alt="Satellite map of India with rescue helicopter and rescue boat in flood water"
      />

      <Card title="Purpose of the Project" icon="fa-bullseye">
        <p style={{ lineHeight: 1.7, margin: '0 0 8px' }}>
          During a flood, many rescue requests arrive at the same time while boats, food, water and medicines are limited.
          NEERAKSHAK (Flood Rescue Resource Optimization Platform) keeps rescue requests, resource stock, allocations and rescue operations
          in one shared system, so officers do not depend on notebooks, calls and guesswork.
        </p>
        <p style={{ lineHeight: 1.7, margin: 0 }}>
          It supports coordination by showing live numbers on the dashboard, preventing allocation beyond available stock, keeping a
          history of every allocation, and linking each rescue team to the request it is serving.
        </p>
      </Card>

      {/* Tailwind: grid-cols-1 on phones, 2 columns from "md", 4 columns from "lg" */}
      <section aria-label="How the platform supports rescue coordination">
        <h2 className="mb-3 text-base font-extrabold text-sky-900">How it supports rescue coordination</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {steps.map(({ icon, title, text }) => (
            <article key={title} className="rounded-xl border border-sky-200 bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-sky-100 text-sky-700">
                <i className={`fas ${icon}`} aria-hidden="true"></i>
              </div>
              <h3 className="mb-1 text-sm font-bold text-sky-950">{title}</h3>
              <p className="text-xs leading-relaxed text-slate-600">{text}</p>
            </article>
          ))}
        </div>
      </section>

      <Card title="System Status" icon="fa-server">
        <ServerStatus />
        <p className="form-hint" style={{ marginTop: 8 }}>
          This badge uses a manual fetch inside useEffect. The other pages use TanStack React Query instead.
        </p>
      </Card>
    </div>
  );
}
