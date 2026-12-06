import { ArrowRight, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Car, CarCategory, FuelType, TransmissionType } from '../types';
import { CITIES, HERO_SHOWROOM_IMAGE, formatINR, toISODate } from '../utils/storage';
import { CarImage } from './CarImage';

interface ShowroomViewProps {
  cars: Car[];
  searchPickupDate: string;
  searchReturnDate: string;
  onDatesChange: (pickupDate: string, returnDate: string) => void;
  onSelectCar: (car: Car, pickupCity?: string) => void;
  onOpenHowItWorks: () => void;
}

type SortOption = 'price-asc' | 'price-desc' | 'rating-desc';

export function ShowroomView({
  cars,
  searchPickupDate,
  searchReturnDate,
  onDatesChange,
  onSelectCar,
  onOpenHowItWorks,
}: ShowroomViewProps) {
  const [selectedCity, setSelectedCity] = useState<string>('All');
  const [selectedCategory, setSelectedCategory] = useState<'All' | CarCategory>('All');
  const [selectedFuel, setSelectedFuel] = useState<'All' | FuelType>('All');
  const [selectedTransmission, setSelectedTransmission] = useState<'All' | TransmissionType>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('price-asc');
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  const today = toISODate(0);

  const filteredCars = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = cars.filter((car) => {
      if (selectedCity !== 'All' && car.city !== selectedCity) return false;
      if (selectedCategory !== 'All' && car.category !== selectedCategory) return false;
      if (selectedFuel !== 'All' && car.fuelType !== selectedFuel) return false;
      if (selectedTransmission !== 'All' && car.transmission !== selectedTransmission) return false;
      if (onlyAvailable && !car.available) return false;
      if (q) {
        const haystack = `${car.brand} ${car.model} ${car.category} ${car.city} ${car.fuelType}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return a.pricePerDay - b.pricePerDay;
      if (sortBy === 'price-desc') return b.pricePerDay - a.pricePerDay;
      return b.rating - a.rating;
    });
  }, [
    cars,
    selectedCity,
    selectedCategory,
    selectedFuel,
    selectedTransmission,
    searchQuery,
    sortBy,
    onlyAvailable,
  ]);

  const hasActiveFilters =
    selectedCity !== 'All' ||
    selectedCategory !== 'All' ||
    selectedFuel !== 'All' ||
    selectedTransmission !== 'All' ||
    searchQuery.trim() !== '' ||
    onlyAvailable;

  const resetFilters = () => {
    setSelectedCity('All');
    setSelectedCategory('All');
    setSelectedFuel('All');
    setSelectedTransmission('All');
    setSearchQuery('');
    setOnlyAvailable(false);
    setSortBy('price-asc');
  };

  const scrollToCatalog = () => {
    const el = document.getElementById('fleet-catalog');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const availableCount = cars.filter((c) => c.available).length;
  const lowestDailyPrice = cars.length > 0 ? Math.min(...cars.map((c) => c.pricePerDay)) : 0;

  return (
    <div className="bg-white">
      {/* Section 1: Bright Split Storefront Hero */}
      <section className="border-b border-slate-200 bg-slate-50/70">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <div className="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="flex flex-col justify-between lg:col-span-5">
              <div>
                <p className="text-sm font-medium text-blue-700">
                  Self-Drive Showroom · Across 5 Indian Cities
                </p>
                <h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl leading-[1.1]">
                  Rent the right car for every Indian road.
                </h1>
                <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-600">
                  Compare well-maintained hatchbacks, executive sedans, and 7-seater SUVs with
                  transparent daily INR pricing, instant fare estimates, and zero hidden charges.
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={scrollToCatalog}
                    className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-lg bg-blue-700 px-6 text-sm font-medium text-white transition-colors hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 whitespace-nowrap shrink-0"
                  >
                    Browse Fleet
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={onOpenHowItWorks}
                    className="inline-flex h-11 cursor-pointer items-center rounded-lg border border-slate-300 bg-white px-5 text-sm font-medium text-slate-800 transition-colors hover:border-slate-400 hover:bg-slate-50 whitespace-nowrap shrink-0"
                  >
                    How It Works
                  </button>
                </div>
              </div>

              <div className="mt-10 grid grid-cols-3 gap-6 border-t border-slate-200 pt-6">
                <div>
                  <p className="font-mono text-2xl font-semibold text-slate-950 tabular-nums">
                    {availableCount}/{cars.length}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">Ready to drive today</p>
                </div>
                <div>
                  <p className="font-mono text-2xl font-semibold text-slate-950 tabular-nums">
                    {formatINR(lowestDailyPrice)}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">Starting daily tariff</p>
                </div>
                <div>
                  <p className="font-mono text-2xl font-semibold text-slate-950 tabular-nums">
                    100%
                  </p>
                  <p className="mt-1 text-xs text-slate-500">Transparent GST billing</p>
                </div>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 lg:col-span-7">
              <CarImage
                src={HERO_SHOWROOM_IMAGE}
                alt="Silver 7-seater SUV displayed inside bright SwiftDrive showroom"
                className="aspect-[16/10] w-full object-cover lg:h-full lg:aspect-auto"
              />
            </div>
          </div>

          {/* Full-width Quick Search Bar below the Hero Split */}
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5 lg:items-end">
              <div>
                <label
                  htmlFor="hero-city"
                  className="block text-xs font-medium text-slate-600"
                >
                  Pickup City
                </label>
                <select
                  id="hero-city"
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                >
                  <option value="All">All Cities</option>
                  {CITIES.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="hero-pickup"
                  className="block text-xs font-medium text-slate-600"
                >
                  Pickup Date
                </label>
                <input
                  id="hero-pickup"
                  type="date"
                  min={today}
                  value={searchPickupDate}
                  onChange={(e) => {
                    const nextPickup = e.target.value;
                    const nextReturn =
                      searchReturnDate && nextPickup > searchReturnDate
                        ? nextPickup
                        : searchReturnDate;
                    onDatesChange(nextPickup, nextReturn);
                  }}
                  className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3 font-mono text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="hero-return"
                  className="block text-xs font-medium text-slate-600"
                >
                  Return Date
                </label>
                <input
                  id="hero-return"
                  type="date"
                  min={searchPickupDate || today}
                  value={searchReturnDate}
                  onChange={(e) => onDatesChange(searchPickupDate, e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3 font-mono text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="hero-category"
                  className="block text-xs font-medium text-slate-600"
                >
                  Vehicle Type
                </label>
                <select
                  id="hero-category"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value as 'All' | CarCategory)}
                  className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                >
                  <option value="All">All Segments</option>
                  <option value="Hatchback">Hatchback</option>
                  <option value="Sedan">Sedan</option>
                  <option value="SUV">SUV</option>
                </select>
              </div>

              <button
                type="button"
                onClick={scrollToCatalog}
                className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-slate-950 px-5 text-sm font-medium text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                <Search className="h-4 w-4" />
                Show {filteredCars.length} {filteredCars.length === 1 ? 'Car' : 'Cars'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Featured Fleet Showroom Grid */}
      <section id="fleet-catalog" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 border-b border-slate-200 pb-6 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              Available Showroom Fleet
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Select a vehicle to inspect specifications, check date availability, and calculate
              your exact INR fare.
            </p>
          </div>

          {/* Interactive Category Segmented Filter */}
          <div
            role="tablist"
            aria-label="Filter vehicles by category"
            className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1 self-start md:self-auto"
          >
            {(['All', 'Hatchback', 'Sedan', 'SUV'] as const).map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(category)}
                  className={`h-9 cursor-pointer rounded-md px-4 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-slate-950 shadow-xs'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Secondary Filter Bar */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-1 flex-wrap items-center gap-3">
            <div className="relative min-w-[220px] flex-1 max-w-xs">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search model, brand, or city..."
                aria-label="Search fleet"
                className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none"
              />
            </div>

            <select
              aria-label="Filter by fuel type"
              value={selectedFuel}
              onChange={(e) => setSelectedFuel(e.target.value as 'All' | FuelType)}
              className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:border-blue-700 focus:outline-none"
            >
              <option value="All">All Fuel Types</option>
              <option value="Petrol">Petrol</option>
              <option value="Diesel">Diesel</option>
              <option value="Hybrid">Hybrid</option>
            </select>

            <select
              aria-label="Filter by transmission"
              value={selectedTransmission}
              onChange={(e) =>
                setSelectedTransmission(e.target.value as 'All' | TransmissionType)
              }
              className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:border-blue-700 focus:outline-none"
            >
              <option value="All">All Transmissions</option>
              <option value="Manual">Manual</option>
              <option value="Automatic">Automatic</option>
            </select>

            <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 select-none">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-700"
              />
              <span>Available only</span>
            </label>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <SlidersHorizontal className="h-4 w-4 text-slate-400" />
              <select
                aria-label="Sort vehicles"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:border-blue-700 focus:outline-none"
              >
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating-desc">Highest Rated</option>
              </select>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-blue-700 transition-colors hover:bg-blue-50 whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Fleet Grid */}
        {filteredCars.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-slate-200 bg-slate-50 px-6 py-16 text-center">
            <h3 className="text-lg font-semibold text-slate-900">
              No vehicles match your current filters
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
              Try switching cities, clearing the search term, or viewing all vehicle segments.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-6 inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-slate-950 px-5 text-sm font-medium text-white hover:bg-slate-800"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCars.map((car) => (
              <article
                key={car.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-transform duration-200 hover:-translate-y-0.5 hover:border-slate-300"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                  <CarImage
                    src={car.imageUrl}
                    alt={`${car.brand} ${car.model}`}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-slate-500">
                      {car.category} · {car.city}
                    </span>
                    <span
                      className={`font-medium ${
                        car.available ? 'text-emerald-700' : 'text-red-700'
                      }`}
                    >
                      {car.available ? 'Available' : 'Unavailable'}
                    </span>
                  </div>

                  <h3 className="mt-2 text-lg font-semibold text-slate-950">
                    {car.brand} {car.model}
                  </h3>

                  <p className="mt-1.5 text-xs text-slate-600">
                    {car.transmission} · {car.fuelType} · {car.seats} Seats · {car.mileage}
                  </p>

                  <div className="mt-auto pt-5">
                    <div className="flex items-end justify-between gap-4 border-t border-slate-100 pt-4">
                      <div>
                        <p className="font-mono text-xl font-semibold text-slate-950 tabular-nums">
                          {formatINR(car.pricePerDay)}
                        </p>
                        <p className="text-xs text-slate-500">per day · excl. 18% GST</p>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          onSelectCar(car, selectedCity !== 'All' ? selectedCity : car.city)
                        }
                        className={`h-10 cursor-pointer rounded-lg px-4 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                          car.available
                            ? 'bg-blue-700 text-white hover:bg-blue-800'
                            : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {car.available ? 'View & Book' : 'View Details'}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Section 3: Concise Showroom Standards Strip */}
      <section className="border-t border-slate-200 bg-slate-50/70">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-3 md:gap-10">
            <div>
              <p className="font-mono text-xs font-medium text-blue-700">01.</p>
              <h3 className="mt-2 text-base font-semibold text-slate-950">
                Upfront INR Tariffs
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                See exact daily rental rates, optional add-ons, and 18% GST calculated live before
                you reserve. No counter surprises at pickup.
              </p>
            </div>
            <div>
              <p className="font-mono text-xs font-medium text-blue-700">02.</p>
              <h3 className="mt-2 text-base font-semibold text-slate-950">
                Conflict-Free Scheduling
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Every booking checks existing confirmed reservations in local storage so double
                bookings on overlapping dates are prevented automatically.
              </p>
            </div>
            <div>
              <p className="font-mono text-xs font-medium text-blue-700">03.</p>
              <h3 className="mt-2 text-base font-semibold text-slate-950">
                Instant Digital Receipts
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Receive a unique SwiftDrive booking reference immediately upon confirmation with
                printable invoice details and flexible self-service cancellation.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
