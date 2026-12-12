import { useEffect, useState } from 'react';
import { Calendar, Plus, X } from 'lucide-react';

const PRESET_IMAGES = [
  {
    label: 'Ooty Hills',
    url: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=900&q=80',
  },
  {
    label: 'Kodaikanal Pine',
    url: 'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=900&q=80',
  },
  {
    label: 'Goa Beach',
    url: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=900&q=80',
  },
  {
    label: 'Kerala Backwaters',
    url: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=900&q=80',
  },
  {
    label: 'Manali Peaks',
    url: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=900&q=80',
  },
  {
    label: 'Jaipur Palace',
    url: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=900&q=80',
  },
];

function buildInitialState(pkg) {
  if (!pkg) {
    return {
      packageName: '',
      destination: '',
      location: '',
      duration: '3 Days / 2 Nights',
      pricePerPerson: '',
      availableSeats: '20',
      description: '',
      image: PRESET_IMAGES[0].url,
      extraImagesText: '',
      availableDates: [],
      inclusionsText: 'Hotel accommodation\nDaily breakfast\nGuided sightseeing tour',
      exclusionsText: 'Airfare / train tickets\nPersonal expenses',
    };
  }

  const extraImages = (pkg.images || []).filter((url) => url && url !== pkg.image);
  return {
    packageName: pkg.packageName || '',
    destination: pkg.destination || '',
    location: pkg.location || '',
    duration: pkg.duration || '',
    pricePerPerson: String(pkg.pricePerPerson ?? ''),
    availableSeats: String(pkg.availableSeats ?? 0),
    description: pkg.description || '',
    image: pkg.image || '',
    extraImagesText: extraImages.join('\n'),
    availableDates: Array.isArray(pkg.availableDates) ? pkg.availableDates : [],
    inclusionsText: (pkg.inclusions || []).join('\n'),
    exclusionsText: (pkg.exclusions || []).join('\n'),
  };
}

export default function PackageFormModal({ open, initialPackage, saving, onSave, onClose }) {
  const isEditing = Boolean(initialPackage);
  const [form, setForm] = useState(() => buildInitialState(initialPackage));
  const [newDate, setNewDate] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !saving) onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, saving, onClose]);

  if (!open) return null;

  const handleAddDate = () => {
    if (!newDate) return;
    if (!form.availableDates.includes(newDate)) {
      setForm((prev) => ({
        ...prev,
        availableDates: [...prev.availableDates, newDate].sort(),
      }));
    }
    setNewDate('');
  };

  const handleRemoveDate = (dateToRemove) => {
    setForm((prev) => ({
      ...prev,
      availableDates: prev.availableDates.filter((d) => d !== dateToRemove),
    }));
  };

  const splitLines = (text) =>
    text
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

  const validate = () => {
    const nextErrors = {};
    if (!form.packageName.trim()) nextErrors.packageName = 'Package name is required.';
    if (!form.destination.trim()) nextErrors.destination = 'Destination is required.';
    if (!form.duration.trim()) nextErrors.duration = 'Duration is required.';
    if (!form.description.trim()) nextErrors.description = 'Description is required.';

    const price = Number(form.pricePerPerson);
    if (!Number.isFinite(price) || price <= 0) {
      nextErrors.pricePerPerson = 'Enter a valid price greater than 0.';
    }

    const seats = Number(form.availableSeats);
    if (!Number.isInteger(seats) || seats < 0) {
      nextErrors.availableSeats = 'Available seats must be 0 or a positive whole number.';
    }

    if (!form.image.trim()) {
      nextErrors.image = 'Primary package image URL is required.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const extraImages = splitLines(form.extraImagesText);
    const images = [form.image.trim(), ...extraImages.filter((u) => u !== form.image.trim())];
    const inclusions = splitLines(form.inclusionsText);
    const exclusions = splitLines(form.exclusionsText);

    onSave({
      packageName: form.packageName.trim(),
      destination: form.destination.trim(),
      location: form.location.trim() || form.destination.trim(),
      duration: form.duration.trim(),
      pricePerPerson: Number(form.pricePerPerson),
      availableSeats: Number(form.availableSeats),
      description: form.description.trim(),
      image: form.image.trim(),
      images,
      availableDates: form.availableDates,
      inclusions,
      exclusions,
      highlights: inclusions.slice(0, 4),
    });
  };

  return (
    <div
      className="admin-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pkg-modal-title"
      onClick={() => !saving && onClose()}
    >
      <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
        <div className="admin-modal-head">
          <div>
            <h2 id="pkg-modal-title" style={{ fontSize: '1.25rem', fontWeight: 800 }}>
              {isEditing ? 'Edit Tour Package' : 'Add New Tour Package'}
            </h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Changes save directly to the TravelEase database and update live bookings.
            </p>
          </div>
          <button
            type="button"
            className="admin-close-btn"
            onClick={onClose}
            disabled={saving}
            aria-label="Close package modal"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="admin-modal-body">
            <div className="admin-form-grid">
              <div className="admin-field">
                <label htmlFor="pkg-name" className="admin-label">
                  Package Name *
                </label>
                <input
                  id="pkg-name"
                  type="text"
                  className="admin-input"
                  placeholder="e.g., Coorg Coffee & Mist Retreat"
                  value={form.packageName}
                  onChange={(e) => setForm({ ...form, packageName: e.target.value })}
                />
                {errors.packageName && <span className="admin-field-error">{errors.packageName}</span>}
              </div>

              <div className="admin-field">
                <label htmlFor="pkg-destination" className="admin-label">
                  Destination *
                </label>
                <input
                  id="pkg-destination"
                  type="text"
                  className="admin-input"
                  placeholder="e.g., Coorg"
                  value={form.destination}
                  onChange={(e) => setForm({ ...form, destination: e.target.value })}
                />
                {errors.destination && <span className="admin-field-error">{errors.destination}</span>}
              </div>

              <div className="admin-field">
                <label htmlFor="pkg-location" className="admin-label">
                  Region / Location
                </label>
                <input
                  id="pkg-location"
                  type="text"
                  className="admin-input"
                  placeholder="e.g., Karnataka, India"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                />
              </div>

              <div className="admin-field">
                <label htmlFor="pkg-duration" className="admin-label">
                  Duration *
                </label>
                <input
                  id="pkg-duration"
                  type="text"
                  className="admin-input"
                  placeholder="e.g., 4 Days / 3 Nights"
                  value={form.duration}
                  onChange={(e) => setForm({ ...form, duration: e.target.value })}
                />
                {errors.duration && <span className="admin-field-error">{errors.duration}</span>}
              </div>

              <div className="admin-field">
                <label htmlFor="pkg-price" className="admin-label">
                  Price Per Person ($) *
                </label>
                <input
                  id="pkg-price"
                  type="number"
                  min="1"
                  step="1"
                  className="admin-input"
                  placeholder="299"
                  value={form.pricePerPerson}
                  onChange={(e) => setForm({ ...form, pricePerPerson: e.target.value })}
                />
                {errors.pricePerPerson && (
                  <span className="admin-field-error">{errors.pricePerPerson}</span>
                )}
              </div>

              <div className="admin-field">
                <label htmlFor="pkg-seats" className="admin-label">
                  Available Seats *
                </label>
                <input
                  id="pkg-seats"
                  type="number"
                  min="0"
                  step="1"
                  className="admin-input"
                  placeholder="20"
                  value={form.availableSeats}
                  onChange={(e) => setForm({ ...form, availableSeats: e.target.value })}
                />
                {errors.availableSeats && (
                  <span className="admin-field-error">{errors.availableSeats}</span>
                )}
              </div>

              <div className="admin-field admin-form-full">
                <label htmlFor="pkg-desc" className="admin-label">
                  Description *
                </label>
                <textarea
                  id="pkg-desc"
                  rows="3"
                  className="admin-textarea"
                  placeholder="Describe the experience, scenery, and key activities..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
                {errors.description && <span className="admin-field-error">{errors.description}</span>}
              </div>

              <div className="admin-field admin-form-full">
                <label htmlFor="pkg-image" className="admin-label">
                  Primary Cover Image URL *
                </label>
                <input
                  id="pkg-image"
                  type="url"
                  className="admin-input"
                  placeholder="https://images.unsplash.com/..."
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                />
                <div className="admin-chip-list" style={{ marginTop: 6 }}>
                  {PRESET_IMAGES.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      className="admin-btn-sm"
                      onClick={() => setForm({ ...form, image: preset.url })}
                    >
                      Use {preset.label}
                    </button>
                  ))}
                </div>
                {errors.image && <span className="admin-field-error">{errors.image}</span>}
              </div>

              <div className="admin-field admin-form-full">
                <label htmlFor="pkg-extra-images" className="admin-label">
                  Additional Gallery Image URLs (one per line)
                </label>
                <textarea
                  id="pkg-extra-images"
                  rows="2"
                  className="admin-textarea"
                  placeholder="https://images.unsplash.com/..."
                  value={form.extraImagesText}
                  onChange={(e) => setForm({ ...form, extraImagesText: e.target.value })}
                />
              </div>

              <div className="admin-field admin-form-full">
                <label className="admin-label">Available Departure Dates</label>
                <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                  <input
                    type="date"
                    className="admin-input"
                    style={{ maxWidth: 220 }}
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                  />
                  <button type="button" className="admin-btn-ghost" onClick={handleAddDate}>
                    <Plus size={15} /> Add Date
                  </button>
                </div>
                {form.availableDates.length > 0 ? (
                  <div className="admin-chip-list" style={{ marginTop: 8 }}>
                    {form.availableDates.map((d) => (
                      <span key={d} className="admin-chip">
                        <Calendar size={12} color="#E50914" />
                        {d}
                        <button
                          type="button"
                          onClick={() => handleRemoveDate(d)}
                          aria-label={`Remove date ${d}`}
                        >
                          <X size={13} />
                        </button>
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="admin-field-hint">No fixed departure dates added yet.</span>
                )}
              </div>

              <div className="admin-field">
                <label htmlFor="pkg-inclusions" className="admin-label">
                  Inclusions (one per line)
                </label>
                <textarea
                  id="pkg-inclusions"
                  rows="4"
                  className="admin-textarea"
                  placeholder="Hotel stay&#10;Daily breakfast&#10;Airport pickup"
                  value={form.inclusionsText}
                  onChange={(e) => setForm({ ...form, inclusionsText: e.target.value })}
                />
              </div>

              <div className="admin-field">
                <label htmlFor="pkg-exclusions" className="admin-label">
                  Exclusions (one per line)
                </label>
                <textarea
                  id="pkg-exclusions"
                  rows="4"
                  className="admin-textarea"
                  placeholder="Flight tickets&#10;Personal expenses"
                  value={form.exclusionsText}
                  onChange={(e) => setForm({ ...form, exclusionsText: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div className="admin-modal-foot">
            <button
              type="button"
              className="admin-btn-ghost"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>
            <button type="submit" className="admin-btn-primary" disabled={saving}>
              {saving
                ? isEditing
                  ? 'Saving Changes...'
                  : 'Creating Package...'
                : isEditing
                  ? 'Update Package'
                  : 'Create Package'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
