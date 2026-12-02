import { useEffect, useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL;

export default function SpaceBookingPage() {
  const [spaces, setSpaces] = useState([]);
  const [spaceId, setSpaceId] = useState('');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadSpaces() {
      try {
        const response = await fetch(`${API_URL}/spaces`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error('Could not load spaces.');

        const data = await response.json();
        const items = Array.isArray(data) ? data : data.items ?? [];
        setSpaces(items);
        if (items.length) setSpaceId(String(items[0].id));
      } catch (requestError) {
        if (requestError.name !== 'AbortError') setError(requestError.message);
      }
    }

    loadSpaces();
    return () => controller.abort();
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setMessage('');
    setSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({ spaceId, date, startTime, endTime }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.message || 'Could not submit the booking.');
      }

      setMessage('Your booking request has been submitted.');
      setDate('');
      setStartTime('');
      setEndTime('');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="booking-page">
      <h1>Book a space</h1>
      <form onSubmit={handleSubmit}>
        <label>
          Space
          <select
            required
            value={spaceId}
            onChange={(event) => setSpaceId(event.target.value)}
            disabled={!spaces.length}
          >
            {spaces.length === 0 && <option value="">No spaces available</option>}
            {spaces.map((space) => (
              <option key={space.id} value={space.id}>
                {space.name}
              </option>
            ))}
          </select>
        </label>

        <label>
          Date
          <input
            type="date"
            required
            value={date}
            onChange={(event) => setDate(event.target.value)}
          />
        </label>

        <label>
          Start time
          <input
            type="time"
            required
            value={startTime}
            onChange={(event) => setStartTime(event.target.value)}
          />
        </label>

        <label>
          End time
          <input
            type="time"
            required
            value={endTime}
            onChange={(event) => setEndTime(event.target.value)}
          />
        </label>

        {error && <p role="alert">{error}</p>}
        {message && <p role="status">{message}</p>}

        <button type="submit" disabled={submitting || !spaces.length}>
          {submitting ? 'Submitting…' : 'Submit booking'}
        </button>
      </form>
    </main>
  );
}
