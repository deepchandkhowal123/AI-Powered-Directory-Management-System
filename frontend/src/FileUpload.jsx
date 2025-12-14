import axios from "axios";
import { useState } from "react";

function Search() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);

  const searchFiles = async () => {
    const res = await axios.get(
      `http://127.0.0.1:8000/search/?q=${query}`
    );
    setResults(res.data);
  };

  return (
    <div>
      <h3>Search Files</h3>
      <input
        type="text"
        placeholder="Search filename..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <button onClick={searchFiles}>Search</button>

      <ul>
        {results.map((f) => (
          <li key={f.id}>
            {f.filename} — <b>{f.category}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Search;
