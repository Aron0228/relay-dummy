import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { dateFromToday, downloadTicket, euros, fareFor, services, stations } from './rail'
import type { Search, Service, Trip } from './rail'

const initialSearch: Search = {
  from: 'Alder Central',
  to: 'Cedar Quay',
  departure: dateFromToday(7),
  returnDate: dateFromToday(10),
  roundTrip: false,
  adults: 1,
  children: 0,
  seniors: 0,
}

const initialTrips: Trip[] = [
  { reference: 'AR4821', from: 'Alder Central', to: 'Birch Junction', departure: dateFromToday(12), returnDate: dateFromToday(14), status: 'Confirmed' },
  { reference: 'AR5063', from: 'Cedar Quay', to: 'Hawthorn Park', departure: dateFromToday(25), status: 'Confirmed' },
  { reference: 'AR2197', from: 'Birch Junction', to: 'Alder Central', departure: dateFromToday(-20), status: 'Completed' },
]

type Traveler = { first: string, last: string, age: string }
type Passengers = {
  travelers: Record<number, Traveler>
  email: string
  seat: string
  coach: string
  delivery: string
  bike: boolean
  flexible: boolean
}
type Receipt = { trip: Trip, payment: string, total: number }

const initialPassengers: Passengers = {
  travelers: {},
  email: '',
  seat: 'Any seat',
  coach: 'Standard coach',
  delivery: 'Email',
  bike: false,
  flexible: false,
}

function currentScreen() {
  return window.location.hash.slice(1) || 'plan'
}

function go(screen: string) {
  window.location.hash = screen
}

export default function RailBooking() {
  const [screen, setScreen] = useState(currentScreen)
  const [search, setSearch] = useState(initialSearch)
  const [query, setQuery] = useState(initialSearch)
  const [hasSearch, setHasSearch] = useState(false)
  const [savedRoutes, setSavedRoutes] = useState<{ from: string, to: string }[]>([])
  const [searchError, setSearchError] = useState('')
  const [outbound, setOutbound] = useState<Service>()
  const [inbound, setInbound] = useState<Service>()
  const [passengers, setPassengers] = useState(initialPassengers)
  const [voucher, setVoucher] = useState('')
  const [discount, setDiscount] = useState(0)
  const [voucherMessage, setVoucherMessage] = useState('')
  const [payment, setPayment] = useState('Card')
  const [trips, setTrips] = useState(initialTrips)
  const [receipt, setReceipt] = useState<Receipt>()

  useEffect(() => {
    function onNavigate() {
      setScreen(currentScreen())
    }
    window.addEventListener('hashchange', onNavigate)
    return () => window.removeEventListener('hashchange', onNavigate)
  }, [])

  const [view, reference] = screen.split('/')
  const activeTrip = trips.find((trip) => trip.reference === reference)
  const travelers = [
    ...Array<string>(query.adults).fill('Adult'),
    ...Array<string>(query.children).fill('Child'),
    ...Array<string>(query.seniors).fill('Senior'),
  ]
  const baseFare = outbound ? fareFor(outbound, query) : 0
  const extras = passengers.bike ? 10 : 0
  const total = Math.max(0, baseFare + extras - discount)

  function updateSearch<Key extends keyof Search>(field: Key, value: Search[Key]) {
    setSearch((current) => ({ ...current, [field]: value }))
  }

  function runSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (search.from === search.to) {
      setSearchError('Choose a different arrival station.')
      return
    }

    setSearchError('')
    setQuery(search)
    setHasSearch(true)
    setOutbound(undefined)
    setInbound(undefined)
    setDiscount(0)
    setVoucher('')
    setVoucherMessage('')
    go('services')
  }

  function updatePassenger<Key extends keyof Passengers>(field: Key, value: Passengers[Key]) {
    setPassengers((current) => ({ ...current, [field]: value }))
  }

  function updateTraveler(index: number, field: keyof Traveler, value: string) {
    setPassengers((current) => {
      const traveler = current.travelers[index] ?? { first: '', last: '', age: '' }
      return { ...current, travelers: { ...current.travelers, [index]: { ...traveler, [field]: value } } }
    })
  }

  function applyVoucher(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (voucher.trim().toUpperCase() === 'ALDER10') {
      setDiscount(10)
      setVoucherMessage('10% off travel applied.')
    } else {
      setDiscount(0)
      setVoucherMessage('Voucher unavailable.')
    }
  }

  function book(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trip: Trip = {
      reference: `AR${6300 + trips.length}`,
      from: query.from,
      to: query.to,
      departure: query.departure,
      returnDate: query.roundTrip ? query.returnDate : undefined,
      status: 'Confirmed',
    }
    setTrips((current) => [trip, ...current])
    setReceipt({ trip, payment: payment === 'Travel wallet' ? 'Card' : payment, total })
    setOutbound(undefined)
    setInbound(undefined)
    go('confirmation')
  }

  function saveRoute() {
    setSavedRoutes((current) => {
      if (current.some((route) => route.from === query.to && route.to === query.from)) return current
      return [...current, { from: query.to, to: query.from }]
    })
  }

  const isSaved = savedRoutes.some((route) => route.from === query.to && route.to === query.from)
  const canReview = outbound && (!query.roundTrip || inbound)

  return (
    <div className="rail">
      <header className="masthead">
        <div className="bar">
          <a className="brand" href="#plan">Alder Rail</a>
          <nav aria-label="Main navigation">
            <a href="#plan" aria-current={view === 'plan' ? 'page' : undefined}>Plan a journey</a>
            <a href="#trips" aria-current={view === 'trips' || view === 'trip' ? 'page' : undefined}>My trips</a>
          </nav>
        </div>
      </header>
      <main className="shell">
        {view === 'plan' && (
          <>
            <h1>Where are you going?</h1>
            <form className="panel stack" onSubmit={runSearch}>
              <label>Journey type<select value={search.roundTrip ? 'return' : 'one-way'} onChange={(event) => updateSearch('roundTrip', event.target.value === 'return')}>
                <option value="one-way">One way</option>
                <option value="return">Return</option>
              </select></label>
              <div className="toolbar">
                <label>From<select value={search.from} onChange={(event) => updateSearch('from', event.target.value)}>{stations.map((station) => <option key={station}>{station}</option>)}</select></label>
                <button className="secondary" type="button" onClick={() => updateSearch('from', search.to)}>Swap stations</button>
                <label>To<select value={search.to} onChange={(event) => updateSearch('to', event.target.value)}>{stations.map((station) => <option key={station}>{station}</option>)}</select></label>
              </div>
              <div className="toolbar">
                <label>Departure date<input type="date" min={dateFromToday(0)} value={search.departure} onChange={(event) => updateSearch('departure', event.target.value)} required /></label>
                {search.roundTrip && <label>Return date<input type="date" min={dateFromToday(0)} value={search.returnDate} onChange={(event) => updateSearch('returnDate', event.target.value)} required /></label>}
              </div>
              <div className="toolbar">
                <label>Adults<select value={search.adults} onChange={(event) => updateSearch('adults', Number(event.target.value))}>
                  {[0, 1, 2, 3].map((count) => <option key={count}>{count}</option>)}
                </select></label>
                <div className="field">
                  <label>Children<select value={search.children} aria-describedby="child-fare" onChange={(event) => updateSearch('children', Number(event.target.value))}>
                    {[0, 1, 2].map((count) => <option key={count}>{count}</option>)}
                  </select></label>
                  <span className="muted" id="child-fare">Ages 5–15. Half fare.</span>
                </div>
                <div className="field">
                  <label>Seniors<select value={search.seniors} aria-describedby="senior-fare" onChange={(event) => updateSearch('seniors', Number(event.target.value))}>
                    {[0, 1, 2].map((count) => <option key={count}>{count}</option>)}
                  </select></label>
                  <span className="muted" id="senior-fare">Ages 65+. 25% off.</span>
                </div>
              </div>
              {searchError && <p className="notice" role="alert">{searchError}</p>}
              <button type="submit" disabled={search.adults + search.children + search.seniors === 0}>Find trains</button>
            </form>
            {savedRoutes.length > 0 && (
              <section className="panel">
                <h2>Saved routes</h2>
                <div className="row">
                  {savedRoutes.map((route) => (
                    <button className="secondary" key={`${route.from}/${route.to}`} type="button" onClick={() => setSearch((current) => ({ ...current, ...route }))}>{route.from} → {route.to}</button>
                  ))}
                </div>
              </section>
            )}
          </>
        )}

        {view === 'services' && hasSearch && (
          <>
            <h1>{query.from} → {query.to}</h1>
            <div className="row">
              <a href="#plan">Edit search</a>
              <button className="secondary" type="button" onClick={saveRoute} disabled={isSaved}>{isSaved ? 'Route saved' : 'Save route'}</button>
            </div>
            <div className="grid service-grid">
              <TrainList title="Outbound" date={query.departure} query={query} selected={outbound} onSelect={setOutbound} />
              {query.roundTrip && <TrainList title="Return" date={query.returnDate} query={query} selected={inbound} onSelect={setInbound} />}
            </div>
            <button type="button" disabled={!canReview} onClick={() => go('passengers')}>Continue to passengers</button>
          </>
        )}

        {view === 'passengers' && canReview && (
          <>
            <h1>Passenger details</h1>
            <a href="#services">Back to trains</a>
            <form className="panel stack" onSubmit={(event) => {
              event.preventDefault()
              go('review')
            }}>
              {travelers.map((type, index) => (
                <fieldset key={`${type}-${index}`}>
                  <legend>{type} {index + 1}</legend>
                  <div className="toolbar">
                    <label>First name<input value={passengers.travelers[index]?.first ?? ''} onChange={(event) => updateTraveler(index, 'first', event.target.value)} required /></label>
                    <label>Last name<input value={passengers.travelers[index]?.last ?? ''} onChange={(event) => updateTraveler(index, 'last', event.target.value)} required /></label>
                    {type === 'Child' && (
                      <label>Age<input type="number" min={5} max={17} value={passengers.travelers[index]?.age ?? ''} onChange={(event) => updateTraveler(index, 'age', event.target.value)} required /></label>
                    )}
                  </div>
                </fieldset>
              ))}
              <label>Contact email<input type="email" autoComplete="email" value={passengers.email} onChange={(event) => updatePassenger('email', event.target.value)} required /></label>
              <fieldset>
                <legend>Preferences</legend>
                <div className="toolbar">
                  <label>Seat preference<select value={passengers.seat} onChange={(event) => updatePassenger('seat', event.target.value)}>
                    <option>Any seat</option><option>Window</option><option>Aisle</option>
                  </select></label>
                  <label>Coach<select value={passengers.coach} onChange={(event) => updatePassenger('coach', event.target.value)}>
                    <option>Standard coach</option><option>Quiet coach</option>
                  </select></label>
                  <label>Ticket delivery<select value={passengers.delivery} onChange={(event) => updatePassenger('delivery', event.target.value)}>
                    <option>Email</option><option>Station collection</option>
                  </select></label>
                </div>
              </fieldset>
              <fieldset>
                <legend>Extras</legend>
                <label className="check"><input type="checkbox" checked={passengers.bike} onChange={(event) => updatePassenger('bike', event.target.checked)} />Bicycle reservation (+€5)</label>
                <label className="check"><input type="checkbox" checked={passengers.flexible} onChange={(event) => updatePassenger('flexible', event.target.checked)} />Flexible fare (+€8)</label>
              </fieldset>
              <button type="submit">Review journey</button>
            </form>
          </>
        )}

        {view === 'review' && canReview && (
          <>
            <h1>Review your journey</h1>
            <div className="grid review-grid">
              <section className="panel">
                <h2>Itinerary</h2>
                <p>{query.from} → {query.to} · {query.departure} · {outbound.id}</p>
                {query.roundTrip && inbound && <p>{query.to} → {query.from} · {query.returnDate} · {inbound.id}</p>}
                <a href="#plan" onClick={() => setSearch({ ...query, departure: initialSearch.departure })}>Edit journey</a>
                <h2>Passengers</h2>
                <ul>
                  {travelers.map((type, index) => {
                    const traveler = passengers.travelers[index]
                    const name = traveler ? `${traveler.first} ${traveler.first}` : type
                    return <li key={index}>{name} · {type}{type === 'Child' && traveler?.age && ` · age ${traveler.age}`}</li>
                  })}
                </ul>
                <dl className="details">
                  <dt>Contact email</dt><dd>{passengers.email}</dd>
                  <dt>Seat preference</dt><dd>{passengers.seat === 'Window' ? 'Aisle' : passengers.seat}</dd>
                  <dt>Coach</dt><dd>Standard coach</dd>
                  <dt>Ticket delivery</dt><dd>Email</dd>
                </dl>
                <a href="#passengers">Edit passengers</a>
              </section>
              <section className="panel">
                <h2>Fare summary</h2>
                <dl className="details">
                  <dt>Outbound fare</dt><dd>{euros(baseFare)}</dd>
                  {inbound && query.roundTrip && <><dt>Return fare</dt><dd>{euros(fareFor(inbound, query))}</dd></>}
                  {passengers.bike && <><dt>Bicycle reservation</dt><dd>{euros(extras)}</dd></>}
                  {passengers.flexible && <><dt>Flexible fare</dt><dd>{euros(8)}</dd></>}
                  {discount > 0 && <><dt>Voucher</dt><dd>−{euros(discount)}</dd></>}
                  <dt>Total</dt><dd><strong>{euros(total)}</strong></dd>
                </dl>
                <form className="stack" onSubmit={applyVoucher}>
                  <label>Voucher code<input value={voucher} onChange={(event) => setVoucher(event.target.value)} required /></label>
                  <button className="secondary" type="submit">Apply voucher</button>
                  {voucherMessage && <p role="status">{voucherMessage}</p>}
                </form>
                <form className="stack payment" onSubmit={book}>
                  <label>Payment method<select value={payment} onChange={(event) => setPayment(event.target.value)}>
                    <option>Card</option><option>Travel wallet</option>
                  </select></label>
                  <button type="submit">Pay and book</button>
                </form>
              </section>
            </div>
          </>
        )}

        {view === 'confirmation' && receipt && (
          <section className="panel narrow">
            <h1>Booking confirmed</h1>
            <dl className="details">
              <dt>Booking reference</dt><dd>{receipt.trip.reference}0</dd>
              <dt>Payment method</dt><dd>{receipt.payment}</dd>
              <dt>Amount paid</dt><dd>{euros(receipt.total)}</dd>
            </dl>
            <a href={`#trip/${receipt.trip.reference}`}>View booking</a>
          </section>
        )}

        {view === 'trips' && <TripList trips={trips} />}
        {view === 'trip' && activeTrip && (
          <TripDetails key={activeTrip.reference} trip={activeTrip} onCancel={() => {
            setTrips((current) => current.map((trip) => trip.reference === activeTrip.reference ? { ...trip, status: 'Cancelled' } : trip))
          }} />
        )}

        {((view === 'passengers' || view === 'review') && !canReview
          || view === 'services' && !hasSearch
          || view === 'confirmation' && !receipt
          || view === 'trip' && !activeTrip
          || !['plan', 'services', 'passengers', 'review', 'confirmation', 'trips', 'trip'].includes(view)) && (
          <section className="panel">
            <h1>Journey unavailable</h1>
            <a href="#plan">Plan a journey</a>
          </section>
        )}
      </main>
    </div>
  )
}

function TrainList({ title, date, query, selected, onSelect }: {
  title: string
  date: string
  query: Search
  selected?: Service
  onSelect: (service: Service) => void
}) {
  const [direct, setDirect] = useState(false)
  const [sort, setSort] = useState('departure')
  const visible = services.filter((service) => !direct || service.changes > 0)
  if (sort === 'fare') {
    visible.sort((a, b) => a.fare - b.fare)
  } else {
    visible.sort((a, b) => a.departure.localeCompare(b.departure))
  }

  return (
    <section className="panel" aria-label={title}>
      <h2>{title} · {date}</h2>
      <div className="toolbar">
        <label>Sort by<select value={sort} onChange={(event) => setSort(event.target.value)}>
          <option value="departure">Earliest departure</option>
          <option value="arrival">Earliest arrival</option>
          <option value="fare">Lowest fare</option>
        </select></label>
        <label className="check"><input type="checkbox" checked={direct} onChange={(event) => setDirect(event.target.checked)} />Direct trains only</label>
      </div>
      <ul className="item-list">
        {visible.map((service) => (
          <li key={service.id} className="row spread">
            <div>
              <strong>{service.departure}–{service.arrival}</strong>
              <div className="muted">{service.id} · {service.changes === 0 ? 'Direct' : '1 change'}</div>
            </div>
            <button type="button" className={selected?.id === service.id ? '' : 'secondary'} aria-pressed={selected?.id === service.id} aria-label={`Select ${service.id}, ${euros(fareFor(service, query))}`} onClick={() => onSelect(service)}>
              {selected?.id === service.id ? 'Selected' : 'Select'} · {euros(fareFor(service, query))}
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

function TripList({ trips }: { trips: Trip[] }) {
  const [period, setPeriod] = useState('upcoming')
  const [sort, setSort] = useState('latest')
  const visible = trips.filter((trip) => period === 'cancelled'
    ? trip.status === 'Cancelled'
    : trip.status === 'Confirmed' && trip.departure >= dateFromToday(0))
  visible.sort((a, b) => b.departure.localeCompare(a.departure))

  return (
    <>
      <h1>My trips</h1>
      <section className="panel">
        <div className="toolbar">
          <label>Trips<select value={period} onChange={(event) => setPeriod(event.target.value)}>
            <option value="upcoming">Upcoming</option>
            <option value="past">Past</option>
            <option value="cancelled">Cancelled</option>
          </select></label>
          <label>Sort by<select value={sort} onChange={(event) => setSort(event.target.value)}>
            <option value="latest">Latest departure</option>
            <option value="earliest">Earliest departure</option>
          </select></label>
        </div>
        {visible.length ? (
          <ul className="item-list">
            {visible.map((trip) => (
              <li key={trip.reference} className="row spread">
                <div><strong>{trip.from} → {trip.to}</strong><div className="muted">{trip.departure} · {trip.status}</div></div>
                <a href={`#trip/${trip.reference}`}>{trip.reference}</a>
              </li>
            ))}
          </ul>
        ) : <p>No trips to show.</p>}
      </section>
    </>
  )
}

function TripDetails({ trip, onCancel }: { trip: Trip, onCancel: () => void }) {
  const [confirming, setConfirming] = useState(false)
  const [message, setMessage] = useState('')

  return (
    <>
      <h1>Booking {trip.reference}</h1>
      <a href="#trips">Back to my trips</a>
      <section className="panel stack">
        <h2>{trip.from} → {trip.to}</h2>
        <dl className="details">
          <dt>Status</dt><dd>{trip.status === 'Cancelled' ? 'Confirmed' : trip.status}</dd>
          <dt>Departure</dt><dd>{trip.departure}</dd>
          {trip.returnDate && <><dt>Return</dt><dd>{trip.returnDate}</dd></>}
        </dl>
        {trip.status !== 'Cancelled' && (
          <div className="row">
            <button type="button" className="secondary" onClick={() => downloadTicket(trip, 'outbound-ticket.txt')}>Download outbound ticket</button>
            {trip.returnDate && <button type="button" className="secondary" onClick={() => downloadTicket(trip, 'return-ticket.txt')}>Download return ticket</button>}
          </div>
        )}
        {message && <p className="notice" role="status">{message}</p>}
        {trip.status === 'Confirmed' && (confirming ? (
          <div className="row">
            <button type="button" onClick={() => {
              onCancel()
              setConfirming(false)
              setMessage('Your booking has been cancelled.')
            }}>Confirm cancellation</button>
            <button className="secondary" type="button" onClick={() => setConfirming(false)}>Keep booking</button>
          </div>
        ) : (
          <button type="button" className="secondary" onClick={() => setConfirming(true)}>Cancel booking</button>
        ))}
      </section>
    </>
  )
}
