import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [cat, setCat] = useState(null);
  const [banList, setBanList] = useState(() => {
    // load banList from localStorage if available
    const saved = localStorage.getItem("banList");
    return saved ? JSON.parse(saved) : [];
  });
  const [history, setHistory] = useState([]);
  const [darkMode, setDarkMode] = useState(false);

  // 🐱 Fetch random cat with breed info
  const fetchCat = async () => {
    try {
      const res = await fetch(
        "https://api.thecatapi.com/v1/images/search?limit=1&has_breeds=1&include_breeds=true"
      );
      const data = await res.json();
      if (!data || data.length === 0) return;

      const catData = data[0];
      const breed = catData.breeds?.[0];

      // Skip banned breeds, origins, or temperaments
      if (
        breed &&
        (banList.includes(breed.name) ||
          banList.includes(breed.origin) ||
          breed.temperament.split(", ").some((t) => banList.includes(t)))
      ) {
        fetchCat();
        return;
      }

      setCat(
        breed
          ? catData
          : {
              url: catData.url,
              breeds: [
                {
                  name: "Unknown Breed",
                  origin: "Unknown",
                  temperament: "Mysterious and adorable",
                },
              ],
            }
      );

      // Add to history if unique
      setHistory((prev) => {
        const newCat = {
          id: catData.id,
          name: breed ? breed.name : "Unknown Breed",
          origin: breed ? breed.origin : "Unknown",
          image: catData.url,
        };
        if (!prev.find((c) => c.id === newCat.id)) {
          return [...prev, newCat];
        }
        return prev;
      });
    } catch (err) {
      console.error("Error fetching cat:", err);
    }
  };

  // 🪄 Fetch one cat when app loads
  useEffect(() => {
    fetchCat();
  }, []);

  // 🧠 Save banList to localStorage
  useEffect(() => {
    localStorage.setItem("banList", JSON.stringify(banList));
  }, [banList]);

  // 💡 Sync theme with CSS class
  useEffect(() => {
    document.body.classList.toggle("dark-mode", darkMode);
  }, [darkMode]);

  // 🧩 Add or remove attribute from ban list
  const toggleBan = (attribute) => {
    if (banList.includes(attribute)) {
      setBanList(banList.filter((item) => item !== attribute));
    } else {
      setBanList([...banList, attribute]);
    }
  };

  // 🌙 Toggle dark/light mode
  const toggleTheme = () => setDarkMode(!darkMode);

  // 🎨 UI
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
        fontFamily: "Poppins, sans-serif",
        backgroundColor: "var(--bg-color)",
        color: "var(--text-color)",
        padding: "20px",
        textAlign: "center",
        transition: "all 0.3s ease",
      }}
    >
      {/* Toggle Theme Button */}
      <button
        onClick={toggleTheme}
        style={{
          alignSelf: "flex-end",
          marginBottom: "10px",
          background: "var(--accent-color)",
          color: "#fff",
          border: "none",
          padding: "8px 14px",
          borderRadius: "8px",
          cursor: "pointer",
        }}
      >
        {darkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
      </button>

      <h1 style={{ color: "var(--text-color)" }}>
        🐱 Veni Vici 🐈
      </h1>

      {/* Cat Display */}
      {cat && cat.breeds && (
        <div
          className="card cat-fade" // Added fade-in animation here
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            borderRadius: "20px",
            padding: "20px",
            width: "90%",
            maxWidth: "420px",
            marginTop: "20px",
          }}
        >
          {/* 🪄 Hover Animation Added Here */}
          <img
            src={cat.url}
            alt="cat"
            width="350"
            className="cat-image"
            style={{
              borderRadius: "16px",
              marginBottom: "15px",
            }}
          />

          <h2>{cat.breeds[0].name}</h2>
          <p>🌍 Origin: {cat.breeds[0].origin}</p>
          <p>💬 Temperament: {cat.breeds[0].temperament}</p>

          <div style={{ marginTop: "15px" }}>
            <button
              onClick={fetchCat}
              style={{
                background: "var(--accent-color)",
                color: "white",
                border: "none",
                padding: "10px 20px",
                borderRadius: "8px",
                cursor: "pointer",
                marginRight: "10px",
              }}
            >
              Discover New Cat
            </button>
          </div>

          {/* Clickable attributes */}
          <div style={{ marginTop: "10px" }}>
            <p>Click to Ban:</p>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "8px",
                justifyContent: "center",
              }}
            >
              <button
                onClick={() => toggleBan(cat.breeds[0].name)}
                style={{
                  background: "var(--accent-color)",
                  border: "none",
                  padding: "6px 12px",
                  borderRadius: "8px",
                  cursor: "pointer",
                }}
              >
                {cat.breeds[0].name}
              </button>
              <button
                onClick={() => toggleBan(cat.breeds[0].origin)}
                style={{
                  background: "var(--accent-color)",
                  border: "none",
                  padding: "6px 12px",
                  borderRadius: "8px",
                  cursor: "pointer",
                }}
              >
                {cat.breeds[0].origin}
              </button>
              {cat.breeds[0].temperament
                .split(", ")
                .slice(0, 2)
                .map((t) => (
                  <button
                    key={t}
                    onClick={() => toggleBan(t)}
                    style={{
                      background: "var(--accent-color)",
                      border: "none",
                      padding: "6px 12px",
                      borderRadius: "8px",
                      cursor: "pointer",
                    }}
                  >
                    {t}
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* Ban List */}
      <div style={{ marginTop: "40px" }}>
        <h3>🚫 Ban List</h3>
        {banList.length === 0 ? (
          <p>No banned attributes yet 😺</p>
        ) : (
          <ul style={{ listStyle: "none", padding: 0 }}>
            {banList.map((item) => (
              <li key={item} style={{ marginBottom: "5px" }}>
                ❌ {item}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* History Section */}
      <div style={{ marginTop: "40px", maxWidth: "600px" }}>
        <h3>📜 Viewed Cats History</h3>
        {history.length === 0 ? (
          <p>No cats viewed yet 🐾</p>
        ) : (
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: "10px",
            }}
          >
            {history.map((c) => (
              <div
                key={c.id}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  width: "100px",
                }}
              >
                <img
                  src={c.image}
                  alt={c.name}
                  style={{
                    width: "80px",
                    height: "80px",
                    objectFit: "cover",
                    borderRadius: "8px",
                  }}
                />
                <small>
                  {c.name} <br /> ({c.origin})
                </small>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
