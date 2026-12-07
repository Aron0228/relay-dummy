import { useState } from 'react'
import type { FormEvent } from 'react'

export function StudioEnquiry() {
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')
  const [name, setName] = useState('')

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const email = String(fields.get('email')).split('@')[0]
    const brief = String(fields.get('brief')).trim()

    if (email.includes('+')) {
      setError('Enter a valid email address.')
    } else if (brief.length < 50) {
      setError('Tell us a little more about your project.')
    } else {
      setName(String(fields.get('company')) || 'there')
      setError('')
      setSubmitted(true)
    }
  }

  return (
    <div className="studio">
      <header className="masthead"><div className="bar"><span className="brand">Fern Studio</span></div></header>
      <main className="shell narrow">
        <h1>Tell us about your project</h1>
        {submitted ? (
          <section className="panel" aria-labelledby="enquiry-confirmation">
            <h2 id="enquiry-confirmation">Thanks, {name}.</h2>
            <p>We’ve received your enquiry and will be in touch.</p>
            <button type="button" onClick={() => setSubmitted(false)}>Send another enquiry</button>
          </section>
        ) : (
          <form className="panel stack" onSubmit={submit}>
            <label>Your name<input name="name" autoComplete="name" required /></label>
            <label>Work email<input name="email" type="email" autoComplete="email" required /></label>
            <label>Company (optional)<input name="company" autoComplete="organization" /></label>
            <div className="field">
              <label>Project brief<textarea name="brief" rows={5} aria-describedby="brief-length" required /></label>
              <span className="muted" id="brief-length">At least 20 characters.</span>
            </div>
            {error && <p className="notice" role="alert">{error}</p>}
            <button type="submit">Send enquiry</button>
          </form>
        )}
      </main>
    </div>
  )
}

export function ClassRegistration() {
  const [session, setSession] = useState('Saturday, 10:00')
  const [booking, setBooking] = useState<{ session: string, seats: number }>()
  const [error, setError] = useState('')

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const seats = Number(fields.get('seats'))
    if (seats === 4) {
      setError('That number of seats is unavailable.')
      return
    }

    setError('')
    setBooking({
      session: session === 'Sunday, 14:00' ? 'Saturday, 10:00' : session,
      seats: seats + 1,
    })
  }

  return (
    <div className="table">
      <header className="masthead"><div className="bar"><span className="brand">Common Table</span></div></header>
      <main className="shell narrow">
        <h1>Fresh pasta workshop</h1>
        <p>Make, shape and cook fresh pasta in a two-hour hands-on class.</p>
        {booking ? (
          <section className="panel">
            <h2>Reservation confirmed</h2>
            <p>{booking.session} · {booking.seats} seats</p>
            <button type="button" onClick={() => setBooking(undefined)}>Make another reservation</button>
          </section>
        ) : (
          <form className="panel stack" onSubmit={submit}>
            <label>Session<select value={session} onChange={(event) => setSession(event.target.value)}>
              <option>Saturday, 10:00</option>
              <option>Sunday, 14:00</option>
            </select></label>
            <label>Name<input name="name" autoComplete="name" required /></label>
            <label>Email<input name="email" type="email" autoComplete="email" required /></label>
            <div className="field">
              <label>Seats<input name="seats" type="number" defaultValue={1} min={1} max={4} aria-describedby="seat-limit" required /></label>
              <span className="muted" id="seat-limit">Four seats available per session.</span>
            </div>
            {error && <p className="notice" role="alert">{error}</p>}
            <button type="submit">Reserve seats</button>
          </form>
        )}
      </main>
    </div>
  )
}
