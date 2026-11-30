
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Upravljanje.css";
import "./MojMaliSvijet.css";

const API_URL =
  "https://front6.edukacija.online/backend/wp-json/wp/v2/paket";

function MojMaliSvijet() {
  const { korisnik, nadimak, logout } = useAuth();
  const navigate = useNavigate();

  const [paketi, setPaketi] = useState([]);
  const [kosarica, setKosarica] = useState([]);
  const [loading, setLoading] = useState(true);
  const [greska, setGreska] = useState("");

  // DOHVAĆANJE PAKETA IZ WORDPRESSA

  useEffect(() => {
    const controller = new AbortController();

    async function dohvatiPakete() {
      try {
        const response = await fetch(
          `${API_URL}?per_page=100`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error(
            "Nije moguće dohvatiti poklon-pakete."
          );
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
          throw new Error(
            "Podaci o paketima nisu dostupni."
          );
        }

        if (!controller.signal.aborted) {
          setPaketi(data);
        }

      } catch (error) {
        if (!controller.signal.aborted) {
          setGreska(error.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    dohvatiPakete();

    return () => controller.abort();
  }, []);

  // DOHVAĆANJE KOŠARICE

  useEffect(() => {
    function osvjeziKosaricu() {
      try {
        const data = JSON.parse(
          localStorage.getItem(
            "maliSvijetKosarica"
          ) || "[]"
        );

        setKosarica(
          Array.isArray(data) ? data : []
        );

      } catch {
        setKosarica([]);
      }
    }

    osvjeziKosaricu();

    window.addEventListener(
      "kosaricaPromijenjena",
      osvjeziKosaricu
    );

    window.addEventListener(
      "storage",
      osvjeziKosaricu
    );

    return () => {
      window.removeEventListener(
        "kosaricaPromijenjena",
        osvjeziKosaricu
      );

      window.removeEventListener(
        "storage",
        osvjeziKosaricu
      );
    };
  }, []);

  // STATISTIKA PAKETA

  const brojPaketa = paketi.length;

  const standard = paketi.filter(
    (paket) =>
      paket["vrsta-paketa"]?.includes(122) &&
      !paket["vrsta-paketa"]?.includes(123)
  ).length;

  const premium = paketi.filter(
    (paket) =>
      paket["vrsta-paketa"]?.includes(123) &&
      !paket["vrsta-paketa"]?.includes(122)
  ).length;

  const ostali = brojPaketa - standard - premium;

  const standardPostotak =
    brojPaketa > 0
      ? (standard / brojPaketa) * 100
      : 0;

  const premiumPostotak =
    brojPaketa > 0
      ? (premium / brojPaketa) * 100
      : 0;

  const zaBebu = paketi.filter(
    (paket) =>
      paket["namjena-paketa"]?.includes(162)
  ).length;

  const zaMamu = paketi.filter(
    (paket) =>
      paket["namjena-paketa"]?.includes(163)
  ).length;

  const zaMamuIBebu = paketi.filter(
    (paket) =>
      paket["namjena-paketa"]?.includes(164)
  ).length;

  // STATISTIKA KOŠARICE

  const brojPoklona = kosarica.reduce(
    (zbroj, stavka) =>
      zbroj + (Number(stavka.kolicina) || 0),
    0
  );

  function pretvoriCijenu(cijena) {
    if (typeof cijena === "number") {
      return cijena;
    }

    const tekst = String(cijena ?? "")
      .replace(/[^\d,.-]/g, "");

    if (!tekst) return NaN;

    return Number(
      tekst.includes(",")
        ? tekst.replace(/\./g, "").replace(",", ".")
        : tekst
    );
  }

  const cijeneDostupne = kosarica.every(
    (stavka) =>
      Number.isFinite(
        pretvoriCijenu(stavka.cijena)
      )
  );

  const ukupnaCijena = kosarica.reduce(
    (zbroj, stavka) =>
      zbroj +
      (pretvoriCijenu(stavka.cijena) || 0) *
      (Number(stavka.kolicina) || 0),
    0
  );

  function formatirajCijenu(iznos) {
    return new Intl.NumberFormat("hr-HR", {
      style: "currency",
      currency: "EUR",
    }).format(iznos);
  }

  function handleLogout() {
    logout();
    navigate("/", { replace: true });
  }

  const kategorije = [
    {
      naziv: "Za bebu",
      broj: zaBebu,
      boja: "#d9b9ae",
    },
    {
      naziv: "Za mamu",
      broj: zaMamu,
      boja: "#b6bca1",
    },
    {
      naziv: "Za mamu i bebu",
      broj: zaMamuIBebu,
      boja: "#d9c3a7",
    },
  ];

  return (
    <main className="upravljanje-stranica moj-svijet py-5">
      <div className="container">

        {/* POZDRAV KORISNIKU */}

        <section className="ms-dobrodoslica mb-4">

          <div>
            <span className="ms-mali-naslov">
              MOJ OSOBNI KUTAK
            </span>

            <h1>Moj mali svijet ♡</h1>

            <h2>
              Dobro došli,{" "}
              {korisnik?.ime || nadimak || "dragi kupče"}! 🌷
            </h2>

            <p>
              Tvoj mali kutak za male čarolije
              i velike ljubavi.
            </p>
          </div>

          <button
            type="button"
            className="ms-dashboard-gumb"
            onClick={handleLogout}
          >
            Odjavi se ♡
          </button>

        </section>

        {/* STATISTIČKE KARTICE */}

        <div className="row g-4 mb-4">

          <div className="col-md-4">
            <div className="card ms-statistika h-100">

              <span className="ms-statistika-ikona">
                🎁
              </span>

              <h2>Dostupni paketi</h2>

              <strong>
                {greska
                  ? "—"
                  : loading
                  ? "..."
                  : brojPaketa}
              </strong>

              <p>Pokloni pripremljeni s ljubavlju</p>

            </div>
          </div>

          <div className="col-md-4">
            <div className="card ms-statistika h-100">

              <span className="ms-statistika-ikona">
                🛍️
              </span>

              <h2>Moja košarica</h2>

              <strong>{brojPoklona}</strong>

              <p>Pokloni u trenutačnoj košarici</p>

            </div>
          </div>

          <div className="col-md-4">
            <div className="card ms-statistika h-100">

              <span className="ms-statistika-ikona">
                ♡
              </span>

              <h2>Vrijednost košarice</h2>

              <strong>
                {cijeneDostupne
                  ? formatirajCijenu(ukupnaCijena)
                  : "—"}
              </strong>

              <p>Ukupna vrijednost odabranih poklona</p>

            </div>
          </div>

        </div>

        {/* GRAFIKONI */}

        {greska && (
          <div className="alert alert-danger">
            {greska}
          </div>
        )}

        <div className="row g-4 mb-4">

          <div className="col-lg-6">

            <div className="card ms-grafikon h-100 p-4">

              <h2>Naša ponuda poklon-paketa ♡</h2>

              <p>Raspodjela prema vrsti paketa</p>

              {loading ? (
                <p>Učitavanje statistike...</p>
              ) : greska ? (
                <p>Statistika nije dostupna.</p>
              ) : brojPaketa === 0 ? (
                <p>Trenutačno nema paketa.</p>
              ) : (
                <div className="ms-kruzni-red">

                  <div
                    className="ms-kruzni-grafikon"
                    role="img"
                    aria-label={
                      `Standard: ${standard}, ` +
                      `Premium: ${premium}, ` +
                      `Ostali: ${ostali}`
                    }
                    style={{
                      background: `conic-gradient(
                        #b6bca1 0% ${standardPostotak}%,
                        #b88f7c ${standardPostotak}%
                        ${standardPostotak + premiumPostotak}%,
                        #e6d8c9
                        ${standardPostotak + premiumPostotak}% 100%
                      )`,
                    }}
                  >

                    <div className="ms-sredina-grafikona">

                      <strong>{brojPaketa}</strong>

                      <span>paketa</span>

                    </div>

                  </div>

                  <div className="ms-legenda">

                    <div>
                      <span
                        style={{
                          background: "#b6bca1",
                        }}
                      />
                      Standard – {standard}
                    </div>

                    <div>
                      <span
                        style={{
                          background: "#b88f7c",
                        }}
                      />
                      Premium – {premium}
                    </div>

                    {ostali > 0 && (
                      <div>
                        <span
                          style={{
                            background: "#e6d8c9",
                          }}
                        />
                        Ostali – {ostali}
                      </div>
                    )}

                  </div>

                </div>
              )}

            </div>

          </div>

          <div className="col-lg-6">

            <div className="card ms-grafikon h-100 p-4">

              <h2>Pokloni za posebne trenutke 🌷</h2>

              <p>Raspodjela prema namjeni paketa</p>

              {loading ? (
                <p>Učitavanje statistike...</p>
              ) : greska ? (
                <p>Statistika nije dostupna.</p>
              ) : (
                <div className="ms-stupcasti-grafikon">

                  {kategorije.map((kategorija) => (
                    <div
                      className="ms-stupac-red"
                      key={kategorija.naziv}
                    >

                      <div className="ms-stupac-naslov">

                        <span>{kategorija.naziv}</span>

                        <strong>
                          {kategorija.broj}
                        </strong>

                      </div>

                      <div className="ms-stupac-pozadina">

                        <div
                          className="ms-stupac"
                          style={{
                            backgroundColor:
                              kategorija.boja,
                            width: `${
                              brojPaketa > 0
                                ? (kategorija.broj /
                                    brojPaketa) *
                                  100
                                : 0
                            }%`,
                          }}
                        />

                      </div>

                    </div>
                  ))}

                </div>
              )}

            </div>

          </div>

        </div>

        {/* OSOBNI PODACI */}

        <div className="row g-4 mb-4">

          <div className="col-lg-6">

            <div className="card ms-profil h-100 p-4">

              <h2>🌷 Moj profil</h2>

              <p>Tvoji osobni podaci</p>

              <div className="ms-profil-podatak">

                <span>Ime i prezime</span>

                <strong>
                  {[
                    korisnik?.ime,
                    korisnik?.prezime,
                  ]
                    .filter(Boolean)
                    .join(" ") || "Nije uneseno"}
                </strong>

              </div>

              <div className="ms-profil-podatak">

                <span>Korisničko ime</span>

                <strong>
                  {korisnik?.korisnickoIme ||
                    nadimak ||
                    "Nije dostupno"}
                </strong>

              </div>

              <div className="ms-profil-podatak">

                <span>E-mail adresa</span>

                <strong>
                  {korisnik?.email || "Nije dostupno"}
                </strong>

              </div>

              <div className="ms-profil-podatak">

                <span>Vrsta računa</span>

                <strong>Kupac ♡</strong>

              </div>

            </div>

          </div>

          {/* NARUDŽBE */}

          <div className="col-lg-6">

            <div className="card ms-profil h-100 p-4">

              <h2>💌 Moje narudžbe</h2>

              <p>
                Svi tvoji mali znakovi pažnje
                na jednom mjestu.
              </p>

              <div className="ms-prazne-narudzbe">

                <span>♡</span>

                <h3>Povijest narudžbi</h3>

                <p>
                  Pregled prethodnih narudžbi
                  trenutačno je u pripremi.
                </p>

                <Link
                  to="/kosarica"
                  className="ms-dashboard-gumb"
                >
                  Pogledaj košaricu ♡
                </Link>

              </div>

            </div>

          </div>

        </div>

        {/* POZIV NA KUPOVINU */}

        <section className="ms-dashboard-zavrsetak">

          <h2>Mali pokloni, velika ljubav ♡</h2>

          <p>
            Pronađi nešto posebno za one
            koje najviše voliš.
          </p>

          <Link
            to="/paketi"
            className="ms-dashboard-gumb"
          >
            Istraži naše poklon-pakete ♡
          </Link>

        </section>

      </div>
    </main>
  );
}

export default MojMaliSvijet;
