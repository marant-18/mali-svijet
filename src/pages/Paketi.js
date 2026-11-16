
import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import WpImage from "../components/WpImage";
import "./Paketi.css";
import StrelicaPovratak from "../components/StrelicaPovratak";

const API_URL =
  "https://front6.edukacija.online/backend/wp-json/wp/v2/paket";

const VRSTE_PAKETA = {
  standard: 122,
  premium: 123,
};
const NAMJENE_PAKETA = {
  "za-bebu": 162,
  "za-mamu": 163,
  "za-mamu-i-bebu": 164,
};

function Paketi() {
  const [searchParams, setSearchParams] = useSearchParams();

  const vrstaIzAdrese = searchParams.get("vrsta");
  const vrsta =
    vrstaIzAdrese === "standard" ||
    vrstaIzAdrese === "premium"
      ? vrstaIzAdrese
      : "svi";
const namjenaIzAdrese = searchParams.get("namjena");

  const namjena = NAMJENE_PAKETA[namjenaIzAdrese]
    ? namjenaIzAdrese
    : "sve";
const dolazakSNaslovnice =
  searchParams.get("izvor") === "naslovnica";

const prikaziOdabir =
  !dolazakSNaslovnice &&
  !searchParams.has("vrsta");

const prikaziVrste =
  prikaziOdabir &&
  searchParams.has("namjena");
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function dohvatiPakete() {
      setLoading(true);
      setError("");

      try {
        const url = new URL(API_URL);
        url.searchParams.set("per_page", "100");
url.searchParams.set("_embed", "wp:featuredmedia");
        if (VRSTE_PAKETA[vrsta]) {
          url.searchParams.set(
            "vrsta-paketa",
            String(VRSTE_PAKETA[vrsta])
          );
        }
if (NAMJENE_PAKETA[namjena]) {
  url.searchParams.set(
    "namjena-paketa",
    String(NAMJENE_PAKETA[namjena])
  );
}

        const response = await fetch(url.toString(), {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Nije moguće dohvatiti pakete.");
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
          throw new Error(
            "WordPress nije vratio popis paketa."
          );
        }

        setPosts(data);
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error(err);
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    dohvatiPakete();

    return () => controller.abort();
 }, [vrsta, namjena]);

  
function promijeniVrstu(novaVrsta) {
  const noviParametri = new URLSearchParams(searchParams);

  if (novaVrsta === "svi") {
    noviParametri.delete("vrsta");
  } else {
    noviParametri.set("vrsta", novaVrsta);
  }

  setSearchParams(noviParametri);
}


function promijeniNamjenu(novaNamjena) {
  const noviParametri = new URLSearchParams(searchParams);

  if (namjena === novaNamjena) {
    noviParametri.delete("namjena");
  } else {
    noviParametri.set("namjena", novaNamjena);
  }

  setSearchParams(noviParametri);
}


return (
  <div className="container py-5">
<StrelicaPovratak />
    <p
      className="text-center mb-2"
      style={{
        color: "#b88f7c",
        letterSpacing: "3px",
        fontSize: "0.8rem",
      }}
    >
    </p>

    <h1 className="paketi-naslov">
      Naši poklon-paketi
    </h1>




{prikaziOdabir && (
  <>
    <p className="paketi-pitanje">
  Za koga biraš poklon? ♡
</p>

    <div className="d-flex flex-wrap gap-2 justify-content-center mb-4">
      <button
        type="button"
        className={
  namjena === "za-bebu"
    ? "paketi-filter-btn aktivan"
    : "paketi-filter-btn"
}
        onClick={() => promijeniNamjenu("za-bebu")}
      >
        Za bebu
      </button>

      <button
        type="button"
        className={
  namjena === "za-mamu"
    ? "paketi-filter-btn aktivan"
    : "paketi-filter-btn"
}
        onClick={() => promijeniNamjenu("za-mamu")}
      >
        Za mamu
      </button>

      <button
        type="button"
        className={
  namjena === "za-mamu-i-bebu"
    ? "paketi-filter-btn aktivan"
    : "paketi-filter-btn"
}
        onClick={() => promijeniNamjenu("za-mamu-i-bebu")}
      >
        Za mamu i bebu
      </button>
    </div>
{prikaziVrste && (
  <>
    <p className="paketi-pitanje">
  Odaberi vrstu paketa ♡
</p>

    <div className="d-flex flex-wrap gap-2 justify-content-center mb-5">
      <button
        type="button"
        className={
  vrsta === "svi"
    ? "paketi-filter-btn aktivan"
    : "paketi-filter-btn"
}
        onClick={() => promijeniVrstu("svi")}
      >
        Svi paketi
      </button>

      <button
        type="button"
        className={
  vrsta === "standard"
    ? "paketi-filter-btn aktivan"
    : "paketi-filter-btn"
}
        onClick={() => promijeniVrstu("standard")}
      >
        ♡ Standard
      </button>

      <button
        type="button"
        className={
  vrsta === "premium"
    ? "paketi-filter-btn aktivan"
    : "paketi-filter-btn"
}
        onClick={() => promijeniVrstu("premium")}
      >
        ✿ Premium
      </button>
    </div>
      </>
)}
  </>
)}


      {loading ? (
        <p className="text-center">
          Učitavanje paketa...
        </p>
      ) : error ? (
        <p className="text-center">{error}</p>
      ) : (
        <>
          <div className="row g-4 paketi-grid">
            {posts.map((post) => (
              <div className="col-md-4" key={post.id}>
                <div className="card paket-card">
                    <WpImage post={post} />
                  <div className="card-body">
                    <h2
                      className="h4"
                      dangerouslySetInnerHTML={{
                        __html: post.title.rendered,
                      }}
                    />

                    

                    {post.acf?.cijena && (
                      <p className="fw-bold mt-3">
                        {post.acf.cijena} 
                      </p>
                    )}

                    <Link
                      className="btn btn-outline-secondary mt-3"
                      to={`/paketi/${post.slug}`}
                    >
                      Saznaj više
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {posts.length === 0 && (
            <p className="text-center">
              Trenutno nema dostupnih paketa
              u odabranoj kategoriji.
            </p>
          )}
        </>
      )}
    </div>
  );
}

export default Paketi;
