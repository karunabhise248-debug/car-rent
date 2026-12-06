import { AlertCircle, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Car, CarCategory, FuelType, TransmissionType } from '../types';
import { CITIES, IMAGE_PRESETS } from '../utils/storage';
import { CarImage } from './CarImage';

interface CarFormModalProps {
  initialCar: Car | null;
  onClose: () => void;
  onSave: (car: Car) => void;
}

export function CarFormModal({ initialCar, onClose, onSave }: CarFormModalProps) {
  const [brand, setBrand] = useState(initialCar?.brand || '');
  const [model, setModel] = useState(initialCar?.model || '');
  const [year, setYear] = useState(String(initialCar?.year || 2026));
  const [category, setCategory] = useState<CarCategory>(initialCar?.category || 'Hatchback');
  const [pricePerDay, setPricePerDay] = useState(String(initialCar?.pricePerDay || 1600));
  const [fuelType, setFuelType] = useState<FuelType>(initialCar?.fuelType || 'Petrol');
  const [transmission, setTransmission] = useState<TransmissionType>(
    initialCar?.transmission || 'Manual'
  );
  const [seats, setSeats] = useState(String(initialCar?.seats || 5));
  const [mileage, setMileage] = useState(initialCar?.mileage || '20.5 km/l');
  const [luggageBags, setLuggageBags] = useState(String(initialCar?.luggageBags || 3));
  const [city, setCity] = useState(initialCar?.city || CITIES[0]);
  const [registrationNumber, setRegistrationNumber] = useState(
    initialCar?.registrationNumber || 'MH 12 AB 1024'
  );
  const [imageUrl, setImageUrl] = useState(initialCar?.imageUrl || IMAGE_PRESETS[0].url);
  const [available, setAvailable] = useState(initialCar ? initialCar.available : true);
  const [rating, setRating] = useState(String(initialCar?.rating || 4.7));
  const [description, setDescription] = useState(
    initialCar?.description ||
      'Well-maintained showroom vehicle inspected before every handover with AC, dual airbags, and smartphone connectivity.'
  );
  const [error, setError] = useState('');

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const parsedPrice = Number(pricePerDay);
    const parsedYear = Number(year);
    const parsedSeats = Number(seats);
    const parsedBags = Number(luggageBags);
    const parsedRating = Number(rating);

    if (!brand.trim() || !model.trim()) {
      setError('Brand and model name are required.');
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice < 300) {
      setError('Enter a valid daily rental rate (minimum ₹300).');
      return;
    }
    if (!Number.isFinite(parsedYear) || parsedYear < 2015 || parsedYear > 2028) {
      setError('Enter a valid model year between 2015 and 2028.');
      return;
    }
    if (!Number.isFinite(parsedSeats) || parsedSeats < 2 || parsedSeats > 9) {
      setError('Seating capacity must be between 2 and 9.');
      return;
    }

    const savedCar: Car = {
      id: initialCar?.id || `car-${Date.now()}`,
      brand: brand.trim(),
      model: model.trim(),
      year: parsedYear,
      category,
      pricePerDay: Math.round(parsedPrice),
      fuelType,
      transmission,
      seats: parsedSeats,
      mileage: mileage.trim() || '18.0 km/l',
      luggageBags: Number.isFinite(parsedBags) ? Math.max(1, parsedBags) : 2,
      city,
      registrationNumber: registrationNumber.trim().toUpperCase() || 'MH 12 XX 0001',
      imageUrl: imageUrl.trim() || IMAGE_PRESETS[0].url,
      available,
      rating: Number.isFinite(parsedRating) ? Math.min(5, Math.max(3, parsedRating)) : 4.7,
      description: description.trim(),
    };

    onSave(savedCar);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="car-form-title"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <h2 id="car-form-title" className="text-lg font-bold text-slate-950">
            {initialCar ? `Edit ${initialCar.brand} ${initialCar.model}` : 'Add New Fleet Vehicle'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close form"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="car-brand" className="block text-xs font-medium text-slate-700">
                Brand
              </label>
              <input
                id="car-brand"
                type="text"
                required
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="e.g. Tata"
                className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="car-model" className="block text-xs font-medium text-slate-700">
                Model
              </label>
              <input
                id="car-model"
                type="text"
                required
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder="e.g. Nexon XZ+"
                className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="car-category" className="block text-xs font-medium text-slate-700">
                Category
              </label>
              <select
                id="car-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as CarCategory)}
                className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
              >
                <option value="Hatchback">Hatchback</option>
                <option value="Sedan">Sedan</option>
                <option value="SUV">SUV</option>
              </select>
            </div>

            <div>
              <label htmlFor="car-price" className="block text-xs font-medium text-slate-700">
                Daily Rate (INR ₹)
              </label>
              <input
                id="car-price"
                type="number"
                min={300}
                step={50}
                required
                value={pricePerDay}
                onChange={(e) => setPricePerDay(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 font-mono text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="car-fuel" className="block text-xs font-medium text-slate-700">
                Fuel Type
              </label>
              <select
                id="car-fuel"
                value={fuelType}
                onChange={(e) => setFuelType(e.target.value as FuelType)}
                className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
              >
                <option value="Petrol">Petrol</option>
                <option value="Diesel">Diesel</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="car-transmission"
                className="block text-xs font-medium text-slate-700"
              >
                Transmission
              </label>
              <select
                id="car-transmission"
                value={transmission}
                onChange={(e) => setTransmission(e.target.value as TransmissionType)}
                className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
              >
                <option value="Manual">Manual</option>
                <option value="Automatic">Automatic</option>
              </select>
            </div>

            <div>
              <label htmlFor="car-city" className="block text-xs font-medium text-slate-700">
                Pickup Hub City
              </label>
              <select
                id="car-city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
              >
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="car-reg" className="block text-xs font-medium text-slate-700">
                Registration Number
              </label>
              <input
                id="car-reg"
                type="text"
                required
                value={registrationNumber}
                onChange={(e) => setRegistrationNumber(e.target.value)}
                placeholder="MH 12 TR 4821"
                className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 font-mono text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-3 gap-3 sm:col-span-2">
              <div>
                <label htmlFor="car-year" className="block text-xs font-medium text-slate-700">
                  Year
                </label>
                <input
                  id="car-year"
                  type="number"
                  min={2015}
                  max={2028}
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 font-mono text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="car-seats" className="block text-xs font-medium text-slate-700">
                  Seats
                </label>
                <input
                  id="car-seats"
                  type="number"
                  min={2}
                  max={9}
                  value={seats}
                  onChange={(e) => setSeats(e.target.value)}
                  className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 font-mono text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="car-mileage" className="block text-xs font-medium text-slate-700">
                  Mileage
                </label>
                <input
                  id="car-mileage"
                  type="text"
                  value={mileage}
                  onChange={(e) => setMileage(e.target.value)}
                  placeholder="20.5 km/l"
                  className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 font-mono text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:col-span-2">
              <div>
                <label htmlFor="car-bags" className="block text-xs font-medium text-slate-700">
                  Luggage Bags
                </label>
                <input
                  id="car-bags"
                  type="number"
                  min={1}
                  max={8}
                  value={luggageBags}
                  onChange={(e) => setLuggageBags(e.target.value)}
                  className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 font-mono text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="car-rating" className="block text-xs font-medium text-slate-700">
                  Rating (3.0–5.0)
                </label>
                <input
                  id="car-rating"
                  type="number"
                  step="0.1"
                  min={3}
                  max={5}
                  value={rating}
                  onChange={(e) => setRating(e.target.value)}
                  className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 font-mono text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Showroom Photo Preset Picker */}
          <div>
            <p className="text-xs font-medium text-slate-700">Showroom Vehicle Photo</p>
            <div className="mt-2 grid grid-cols-3 gap-2.5 sm:grid-cols-6">
              {IMAGE_PRESETS.map((preset) => {
                const selected = imageUrl === preset.url;
                return (
                  <button
                    key={preset.url}
                    type="button"
                    onClick={() => setImageUrl(preset.url)}
                    title={preset.label}
                    className={`cursor-pointer overflow-hidden rounded-lg border-2 bg-slate-100 transition-colors ${
                      selected ? 'border-blue-700' : 'border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    <CarImage
                      src={preset.url}
                      alt={preset.label}
                      className="aspect-[4/3] w-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="car-desc" className="block text-xs font-medium text-slate-700">
              Vehicle Description
            </label>
            <textarea
              id="car-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 p-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
            />
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-slate-800">
            <input
              type="checkbox"
              checked={available}
              onChange={(e) => setAvailable(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-700"
            />
            <span>Available for customer booking</span>
          </label>

          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="h-10 cursor-pointer rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-10 cursor-pointer rounded-lg bg-blue-700 px-5 text-sm font-semibold text-white hover:bg-blue-800"
            >
              {initialCar ? 'Save Changes' : 'Add Vehicle to Fleet'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
