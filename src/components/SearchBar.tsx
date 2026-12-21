import { useRef, useState } from 'react'
import { Clock3, Search, X } from 'lucide-react'
import type { SearchResult } from '../lib/types'

interface Props {
  results: SearchResult[]
  onSearch: (query: string) => void
  onSelect: (result: SearchResult) => void
  onClear: () => void
}

export default function SearchBar({ results, onSearch, onSelect, onClear }: Props) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const [filter, setFilter] = useState<'all' | 'room' | 'building' | 'poi'>('all')
  const [recent, setRecent] = useState<SearchResult[]>([])
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const filteredResults = results.filter(result => filter === 'all' || result.kind === filter).slice(0, 7)
  const activeIndex = Math.min(active, Math.max(filteredResults.length - 1, 0))

  function isLocationFilter(value: string): value is typeof filter {
    return value === 'all' || value === 'room' || value === 'building' || value === 'poi'
  }

  function update(value: string) {
    setQuery(value)
    setActive(0)
    setDropdownOpen(true)
    onSearch(value)
  }

  function select(result: SearchResult) {
    setQuery(result.name)
    setRecent(previous => [result, ...previous.filter(item => item.id !== result.id)].slice(0, 5))
    setDropdownOpen(false)
    onSelect(result)
  }

  return (
    <div className="search-wrap">
      <div className="search-box floating">
        <Search size={20} aria-hidden="true" />
        <input
          ref={inputRef}
          value={query}
          onChange={event => update(event.target.value)}
          onFocus={() => setDropdownOpen(true)}
          onKeyDown={event => {
            if (event.key === 'ArrowDown') { event.preventDefault(); setActive(index => Math.min(index + 1, filteredResults.length - 1)) }
            if (event.key === 'ArrowUp') { event.preventDefault(); setActive(index => Math.max(index - 1, 0)) }
            if (dropdownOpen && event.key === 'Enter' && filteredResults[activeIndex]) select(filteredResults[activeIndex])
            if (event.key === 'Escape') { setDropdownOpen(false); inputRef.current?.blur() }
          }}
          aria-label="Search campus"
          aria-autocomplete="list"
          aria-expanded={dropdownOpen && (Boolean(query.trim()) || recent.length > 0)}
          aria-controls="campus-search-suggestions"
          aria-activedescendant={dropdownOpen && filteredResults.length ? `search-result-${filteredResults[activeIndex].id}` : undefined}
          placeholder="For example, B-204, library, or canteen"
        />
        <select
          className="search-filter"
          aria-label="Filter locations"
          value={filter}
          onChange={event => {
            if (isLocationFilter(event.target.value)) setFilter(event.target.value)
            setActive(0)
          }}
        >
          <option value="all">All places</option>
          <option value="room">Rooms</option>
          <option value="building">Buildings</option>
          <option value="poi">Facilities</option>
        </select>
        {query && <button type="button" aria-label="Clear search" onClick={() => { setQuery(''); onClear() }}><X size={18} /></button>}
      </div>
      {dropdownOpen && query.trim() && (
        filteredResults.length ? (
          <ul className="search-results floating" id="campus-search-suggestions" role="listbox" aria-label="Search results">
            {filteredResults.map((result, index) => (
              <li key={result.id}>
                <button id={`search-result-${result.id}`} type="button" className={`search-result ${index === activeIndex ? 'active' : ''}`} role="option" aria-selected={index === activeIndex} onClick={() => select(result)}>
                  <span className="sign-plate" style={{ minHeight: 44 }}>
                    <span className="sign-plate-icon" style={{ background: result.color }}>{result.code.slice(0, 3)}</span>
                    <span>{result.category}</span>
                  </span>
                  <span className="search-result-copy">
                    <strong>{result.name}</strong>
                    <small>{[result.code, result.buildingName, result.floor === undefined ? '' : result.floor === 0 ? 'Ground floor' : `Floor ${result.floor}`, result.nodeId ? '' : 'Location not mapped'].filter(Boolean).join(' · ')}</small>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <div className="floating" style={{ position: 'absolute', top: 56, width: '100%', padding: 14, fontSize: 14 }}>
            No {filter === 'all' ? 'places' : filter === 'poi' ? 'facilities' : `${filter}s`} match that search. Try another term or choose “All places”.
          </div>
        )
      )}
      {dropdownOpen && !query.trim() && recent.length > 0 && (
        <ul className="search-results recent-results floating" id="campus-search-suggestions" aria-label="Recent destinations">
          <li className="recent-heading"><Clock3 size={15} aria-hidden="true" /> Recent destinations</li>
          {recent.map(result => (
            <li key={result.id}>
              <button type="button" className="search-result" onClick={() => select(result)}>
                <span className="search-result-copy"><strong>{result.name}</strong><small>{result.buildingName}</small></span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
