import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { DESTINATION_CATEGORIES, DESTINATIONS } from '../data/destinations'
import { useScrollReveal } from '../hooks/useScrollReveal'
import DestinationCard from '../components/DestinationCard'
import DestinationModal from '../components/DestinationModal'
import './DestinationsPage.css'

export default function DestinationsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialQuery = searchParams.get('search') || ''

  const [searchTerm, setSearchTerm] = useState(initialQuery)
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [activeDestination, setActiveDestination] = useState(null)

  const filteredDestinations = useMemo(() => {
    const query = searchTerm.trim().toLowerCase()

    return DESTINATIONS.filter((dest) => {
      const matchesCategory =
        selectedCategory === 'All' || dest.tags.includes(selectedCategory)

      if (!matchesCategory) return false

      if (!query) return true

      return (
        dest.name.toLowerCase().includes(query) ||
        dest.location.toLowerCase().includes(query) ||
        dest.shortDescription.toLowerCase().includes(query) ||
        dest.tags.some((t) => t.toLowerCase().includes(query))
      )
    })
  }, [searchTerm, selectedCategory])

  useScrollReveal(`${selectedCategory}-${filteredDestinations.length}`)

  const handleSearchChange = (event) => {
    const value = event.target.value
    setSearchTerm(value)
    if (value.trim()) {
      setSearchParams({ search: value }, { replace: true })
    } else {
      setSearchParams({}, { replace: true })
    }
  }

  const resetFilters = () => {
    setSearchTerm('')
    setSelectedCategory('All')
    setSearchParams({}, { replace: true })
  }

  return (
    <div className="destinations-page section-pad">
      <div className="container">
        <div className="section-header reveal">
          <span className="section-eyebrow">Curated Collection</span>
          <h1 className="section-title">
            Explore <span className="text-crimson">Destinations</span>
          </h1>
          <p className="section-subtitle">
            Browse our hand-selected retreats across misty peaks, golden coastlines, and royal
            heritage cities. Filter by mood or search directly.
          </p>
        </div>

        {/* Search & Category Controls */}
        <div className="dest-controls reveal">
          <div className="dest-search-wrap">
            <svg
              className="dest-search-icon"
              viewBox="0 0 24 24"
              width="19"
              height="19"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              className="dest-search-input"
              placeholder="Search Ooty, Goa, mountains, heritage..."
              value={searchTerm}
              onChange={handleSearchChange}
              aria-label="Search destinations"
            />
            {searchTerm && (
              <button
                type="button"
                className="dest-search-clear"
                onClick={() => handleSearchChange({ target: { value: '' } })}
                aria-label="Clear search"
              >
                ×
              </button>
            )}
          </div>

          <div className="dest-filters" role="tablist" aria-label="Destination categories">
            {DESTINATION_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={selectedCategory === category}
                className={`dest-filter-pill ${
                  selectedCategory === category ? 'is-active' : ''
                }`}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        <div className="dest-results-bar">
          <p className="dest-results-count">
            Showing <strong>{filteredDestinations.length}</strong> of {DESTINATIONS.length}{' '}
            destinations
            {selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''}
          </p>
        </div>

        {filteredDestinations.length > 0 ? (
          <div className="destinations-grid">
            {filteredDestinations.map((dest, index) => (
              <DestinationCard
                key={dest.id}
                destination={dest}
                onViewMore={setActiveDestination}
                delay={index * 80}
              />
            ))}
          </div>
        ) : (
          <div className="dest-empty-state">
            <h3>No Destinations Matched Your Search</h3>
            <p>
              Try clearing your search query or switching to another travel category.
            </p>
            <button type="button" className="btn-crimson" onClick={resetFilters}>
              Reset All Filters
            </button>
          </div>
        )}
      </div>

      <DestinationModal
        destination={activeDestination}
        onClose={() => setActiveDestination(null)}
      />
    </div>
  )
}

