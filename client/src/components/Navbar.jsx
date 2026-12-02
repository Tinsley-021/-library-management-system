import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function Navbar() {
  const { count } = useReadingList();

  return (
    <nav aria-label="Main navigation">
      <Link to="/">Catalog</Link>
      <a href="/#genres">Genres</a>
      <Link to="/bookings">Book a space</Link>
      <Link to="/login">Login</Link>
      <Link to="/register">Register</Link>
      <span aria-label={`${count} books in reading list`}>
        Reading list ({count})
      </span>
    </nav>
  );
}
