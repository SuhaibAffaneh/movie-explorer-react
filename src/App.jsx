import { useEffect, useState } from "react";
import "./index.css";

const API_KEY = import.meta.env.VITE_TMDB_KEY;
const IMG = "https://image.tmdb.org/t/p/w500";

export default function App() {
  const [movies, setMovies] = useState([]);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  async function fetchMovies(p = 1, q = "", s = "") {
    const url = q.trim()
      ? `https://api.themoviedb.org/3/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(q)}&page=${p}`
      : `https://api.themoviedb.org/3/movie/popular?api_key=${API_KEY}&page=${p}`;
    const res = await fetch(url);
    const data = await res.json();
    let results = Array.isArray(data.results) ? data.results : [];
    if (s === "date-asc") results.sort((a, b) => new Date(a.release_date || 0) - new Date(b.release_date || 0));
    if (s === "date-desc") results.sort((a, b) => new Date(b.release_date || 0) - new Date(a.release_date || 0));
    if (s === "rating-asc") results.sort((a, b) => (a.vote_average ?? 0) - (b.vote_average ?? 0));
    if (s === "rating-desc") results.sort((a, b) => (b.vote_average ?? 0) - (a.vote_average ?? 0));
    setMovies(results);
    setTotalPages(Math.min(data.total_pages || 1, 500));
    setPage(p);
  }

  useEffect(() => { fetchMovies(1, "", ""); }, []);

  function handleSearch() {
    fetchMovies(1, query, sort);
  }

  return (
    <>
      <header className="hero">
        <h1>Movie Explorer</h1>
      </header>

      <div className="controls">
        <input
          placeholder="Search for a movie..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
        />
        <button onClick={handleSearch}>Search</button>
        <select
          value={sort}
          onChange={(e) => { setSort(e.target.value); fetchMovies(page, query, e.target.value); }}
        >
          <option value="">Sort By</option>
          <option value="date-asc">Release Date (Asc)</option>
          <option value="date-desc">Release Date (Desc)</option>
          <option value="rating-asc">Rating (Asc)</option>
          <option value="rating-desc">Rating (Desc)</option>
        </select>
      </div>

      <main className="grid">
        {movies.slice(0, 20).map((m) => (
          <article key={m.id} className="card">
            <img
              className="poster"
              src={m.poster_path ? `${IMG}${m.poster_path}` : "/vite.svg"}
              alt={m.title}
            />
            <div className="body">
              <h3 className="title">{m.title}</h3>
              <p className="meta">Release Date: {m.release_date || "—"}</p>
              <p className="meta">Rating: {m.vote_average?.toFixed(1) || "—"}</p>
            </div>
          </article>
        ))}
      </main>

      <div className="pagination">
        <button disabled={page === 1} onClick={() => fetchMovies(page - 1, query, sort)}>Previous</button>
        <span>Page {page} of {totalPages}</span>
        <button
          disabled={page >= totalPages || page >= 500}
          onClick={() => fetchMovies(page + 1, query, sort)}
        >
          Next
        </button>
      </div>
    </>
  );
}
