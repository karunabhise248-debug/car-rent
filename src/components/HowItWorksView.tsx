import { ArrowRight } from 'lucide-react';

interface HowItWorksViewProps {
  onBrowseFleet: () => void;
  onOpenAdmin: () => void;
}

export function HowItWorksView({ onBrowseFleet, onOpenAdmin }: HowItWorksViewProps) {
  const steps = [
    {
      index: '01.',
      title: 'Filter the Showroom Fleet',
      body: 'Choose your pickup city, dates, vehicle segment (Hatchback, Sedan, or SUV), fuel type, and transmission to compare everyday Indian rental models side by side.',
    },
    {
      index: '02.',
      title: 'Calculate Transparent INR Fare',
      body: 'Open any car to inspect specifications and add optional GPS, child safety seat, or zero-dep insurance. Daily tariff, add-ons, and 18% GST update in real time.',
    },
    {
      index: '03.',
      title: 'Confirm with Automatic Conflict Checks',
      body: 'Sign in or create a renter account in seconds. SwiftDrive checks existing confirmed dates for that car in browser localStorage so double bookings never occur.',
    },
    {
      index: '04.',
      title: 'Download Receipt & Manage Trips',
      body: 'Receive a reference code and printable booking receipt immediately. View history, cancel upcoming trips, or switch to the Admin Dashboard to manage fleet inventory.',
    },
  ];

  const policies = [
    {
      heading: 'Driver Eligibility',
      detail:
        'Renters must hold a valid Indian Light Motor Vehicle (LMV) driving licence and government photo ID at the pickup hub.',
    },
    {
      heading: 'Fuel & Kilometre Allowance',
      detail:
        'Vehicles are handed over with a documented fuel level and should be returned at the same level. Unlimited city and highway kilometres apply on bookings of 2+ days.',
    },
    {
      heading: 'Pricing & GST Structure',
      detail:
        'All displayed showroom rates are quoted in Indian Rupees (INR) per calendar day. Standard 18% GST is itemized clearly before confirmation.',
    },
    {
      heading: 'Local Storage Architecture',
      detail:
        'Built as a standalone client-side college mini-project: cars, users, sessions, and bookings persist in window.localStorage and can be exported or reset from the Admin panel.',
    },
  ];

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <p className="text-sm font-medium text-blue-700">Rental Guide</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
          How SwiftDrive works from search to key handover
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600">
          A straightforward four-step self-drive booking workflow with complete local-storage
          persistence for customer trips and fleet administration.
        </p>
      </div>

      <div className="mt-10 grid gap-8 border-t border-slate-200 pt-10 md:grid-cols-2 lg:grid-cols-4">
        {steps.map((step) => (
          <div key={step.index} className="flex flex-col">
            <span className="font-mono text-sm font-semibold text-blue-700">{step.index}</span>
            <h2 className="mt-3 text-lg font-semibold text-slate-950">{step.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.body}</p>
          </div>
        ))}
      </div>

      <div className="mt-14 rounded-2xl border border-slate-200 bg-slate-50/70 p-6 sm:p-8">
        <h2 className="text-xl font-bold text-slate-950">Key Policies &amp; Project Notes</h2>
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {policies.map((item) => (
            <div key={item.heading} className="border-t border-slate-200 pt-4">
              <h3 className="text-sm font-semibold text-slate-950">{item.heading}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{item.detail}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap gap-3 border-t border-slate-200 pt-6">
          <button
            type="button"
            onClick={onBrowseFleet}
            className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-lg bg-blue-700 px-6 text-sm font-medium text-white hover:bg-blue-800 whitespace-nowrap shrink-0"
          >
            Explore Showroom Fleet
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onOpenAdmin}
            className="inline-flex h-11 cursor-pointer items-center rounded-lg border border-slate-300 bg-white px-5 text-sm font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            Open Admin Dashboard
          </button>
        </div>
      </div>
    </section>
  );
}
