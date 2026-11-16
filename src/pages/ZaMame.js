
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const naziviPaketa = [
  "mamin-predah",
  "mamin-trenutak",
  "mala-oaza",
  "mama-i-beba",
  "ljubav-u-dvoje"
];

function ZaMame() {
  const [paketi, setPaketi] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(
      "https://front6.edukacija.online/backend/wp-json/wp/v2/paket?per_page=100"
    )
      .then((response) => {
        if (!response.ok) {
          throw new Error("Nije moguće dohvatiti pakete.");
        }
        return response.json();
      })
      .then((data) => {
        if (!Array.isArray(data)) {
          throw new Error("WordPress nije vratio popis paketa.");
        }

        const paketiZaMame = data.filter((paket) =>
          naziviPaketa.includes(paket.slug)
        );

        setPaketi(paketiZaMame);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="container py-5">
      <div className="text-center mb-5">
        <p style={{ color: "#b88f7c" }}>
          MALI SVIJET
        </p>

        <h1 style={{ color: "#79563f" }}>
          Pokloni za mame
        </h1>

        <p>
          Jer i mama zaslužuje pažnju, nježnost
          i trenutak samo za sebe.
        </p>
      </div>

      {loading && <p>Učitavanje paketa...</p>}
      {error && <p role="alert">{error}</p>}

      {!loading && !error && (
        <div className="row g-4">
          {paketi.map((paket) => (
            <div className="col-md-4" key={paket.id}>
              <div className="card h-100 shadow-sm">
                <div className="card-body">
                  <h2 className="h4">
                    {paket.title.rendered}
                  </h2>

                  <div
                    dangerouslySetInnerHTML={{
                      __html: paket.excerpt?.rendered || ""
                    }}
                  />

                  {paket.acf?.cijena && (
                    <p className="fw-bold">
                      {paket.acf.cijena} €
                    </p>
                  )}

                  <Link
                    to="/paketi"
                    className="btn btn-outline-secondary"
                  >
                    Pogledaj pakete
                  </Link>
                </div>
              </div>
            </div>
          ))}

          {paketi.length === 0 && (
            <p className="text-center">
              Trenutno nema prikazanih paketa za mame.
            </p>
          )}
        </div>
      )}
    </main>
  );
}

export default ZaMame;
