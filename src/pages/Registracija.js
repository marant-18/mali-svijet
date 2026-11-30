
import { useState } from "react";
import { Link } from "react-router-dom";
import StrelicaPovratak from "../components/StrelicaPovratak";
import "./Upravljanje.css";

const API_URL =
  "https://front6.edukacija.online/backend/wp-json/custom/v1/register";

function Registracija() {
  const [ime, setIme] = useState("");
  const [prezime, setPrezime] = useState("");
  const [korisnickoIme, setKorisnickoIme] = useState("");
  const [email, setEmail] = useState("");
  const [lozinka, setLozinka] = useState("");
  const [potvrdaLozinke, setPotvrdaLozinke] = useState("");
  const [privatnost, setPrivatnost] = useState(false);

  const [loading, setLoading] = useState(false);
  const [greska, setGreska] = useState("");
  const [uspjeh, setUspjeh] = useState(false);

  async function handleRegistracija(e) {
    e.preventDefault();

    if (loading) return;

    setGreska("");

    if (lozinka.length < 8) {
      setGreska(
        "Lozinka mora sadržavati najmanje 8 znakova."
      );
      return;
    }

    if (lozinka !== potvrdaLozinke) {
      setGreska("Lozinke se ne podudaraju.");
      return;
    }

    if (!privatnost) {
      setGreska(
        "Molimo potvrdi da si pročitala pravila privatnosti."
      );
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          first_name: ime.trim(),
          last_name: prezime.trim(),
          username: korisnickoIme.trim(),
          email: email.trim(),
          password: lozinka,
        }),
      });

      const data = await response.json();

      if (!response.ok || data.success === false) {
        throw new Error(
          data.message || "Registracija nije uspjela."
        );
      }

      setUspjeh(true);
      setLozinka("");
      setPotvrdaLozinke("");

    } catch (error) {
      setGreska(error.message);
    } finally {
      setLoading(false);
    }
  }

  const stilPolja = {
    borderRadius: "15px",
    border: "1px solid #ead6c8",
    padding: "12px 15px",
  };

  const stilGumba = {
    backgroundColor: "#b88f7c",
    color: "#ffffff",
    borderRadius: "25px",
    padding: "12px 24px",
    fontWeight: "700",
    border: "none",
    textDecoration: "none",
  };

  return (
    <main className="upravljanje-stranica py-5">
      <div className="container">

        <StrelicaPovratak to="/" />

        <div
          className="card mx-auto p-4 p-md-5 mt-4"
          style={{
            maxWidth: "580px",
          }}
        >

          <div className="text-center mb-4">
            <h1
              style={{
                fontFamily: "Allura, cursive",
                fontSize: "60px",
                color: "#79563f",
              }}
            >
              Mali svijet ♡
            </h1>

            <h2>Stvori svoj račun</h2>

            <p style={{ color: "#967565" }}>
              Dobro došla u svoj mali kutak sreće! 🌷
            </p>
          </div>

          {uspjeh ? (
            <div className="text-center">

              <div
                className="alert"
                style={{
                  backgroundColor: "#edf1e7",
                  color: "#637052",
                  borderRadius: "15px",
                }}
                role="status"
              >
                Tvoj račun uspješno je registriran! ♡
              </div>

              <p>
                Tvoj mali kutak sreće čeka na tebe.
              </p>

              <Link
                to="/prijava"
                className="btn"
                style={stilGumba}
              >
                Prijavi se ♡
              </Link>

            </div>
          ) : (
            <form onSubmit={handleRegistracija}>

              <div className="row g-3 mb-3">

                <div className="col-md-6">

                  <label
                    htmlFor="ime"
                    className="form-label"
                  >
                    Ime
                  </label>

                  <input
                    type="text"
                    id="ime"
                    className="form-control"
                    placeholder="Tvoje ime"
                    value={ime}
                    onChange={(e) =>
                      setIme(e.target.value)
                    }
                    style={stilPolja}
                    autoComplete="given-name"
                    required
                  />

                </div>

                <div className="col-md-6">

                  <label
                    htmlFor="prezime"
                    className="form-label"
                  >
                    Prezime
                  </label>

                  <input
                    type="text"
                    id="prezime"
                    className="form-control"
                    placeholder="Tvoje prezime"
                    value={prezime}
                    onChange={(e) =>
                      setPrezime(e.target.value)
                    }
                    style={stilPolja}
                    autoComplete="family-name"
                    required
                  />

                </div>

              </div>

              <div className="mb-3">

                <label
                  htmlFor="korisnickoIme"
                  className="form-label"
                >
                  Korisničko ime
                </label>

                <input
                  type="text"
                  id="korisnickoIme"
                  className="form-control"
                  placeholder="Odaberi korisničko ime"
                  value={korisnickoIme}
                  onChange={(e) =>
                    setKorisnickoIme(e.target.value)
                  }
                  style={stilPolja}
                  autoComplete="username"
                  required
                />

              </div>

              <div className="mb-3">

                <label
                  htmlFor="email"
                  className="form-label"
                >
                  E-mail adresa
                </label>

                <input
                  type="email"
                  id="email"
                  className="form-control"
                  placeholder="Tvoja e-mail adresa"
                  value={email}
                  onChange={(e) =>
                    setEmail(e.target.value)
                  }
                  style={stilPolja}
                  autoComplete="email"
                  required
                />

              </div>

              <div className="mb-3">

                <label
                  htmlFor="lozinka"
                  className="form-label"
                >
                  Lozinka
                </label>

                <input
                  type="password"
                  id="lozinka"
                  className="form-control"
                  placeholder="Odaberi lozinku"
                  value={lozinka}
                  onChange={(e) =>
                    setLozinka(e.target.value)
                  }
                  style={stilPolja}
                  autoComplete="new-password"
                  minLength={8}
                  required
                />

                <small className="text-muted">
                  Najmanje 8 znakova.
                </small>

              </div>

              <div className="mb-4">

                <label
                  htmlFor="potvrdaLozinke"
                  className="form-label"
                >
                  Ponovi lozinku
                </label>

                <input
                  type="password"
                  id="potvrdaLozinke"
                  className="form-control"
                  placeholder="Potvrdi svoju lozinku"
                  value={potvrdaLozinke}
                  onChange={(e) =>
                    setPotvrdaLozinke(e.target.value)
                  }
                  style={stilPolja}
                  autoComplete="new-password"
                  required
                />

              </div>

              <div className="form-check mb-4">

                <input
                  type="checkbox"
                  id="privatnost"
                  className="form-check-input"
                  checked={privatnost}
                  onChange={(e) =>
                    setPrivatnost(e.target.checked)
                  }
                  required
                />

                <label
                  htmlFor="privatnost"
                  className="form-check-label"
                >
                  Pročitala/o sam{" "}
                  <Link
                    to="/pravila-privatnosti"
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: "#79563f" }}
                  >
                    pravila privatnosti
                  </Link>
                  .
                </label>

              </div>

              {greska && (
                <div
                  className="alert alert-danger"
                  role="alert"
                >
                  {greska}
                </div>
              )}

              <button
                type="submit"
                className="btn w-100"
                style={stilGumba}
                disabled={loading}
              >
                {loading
                  ? "Stvaramo tvoj račun..."
                  : "Registriraj se ♡"}
              </button>

              <p className="text-center mt-4 mb-0">
                Već imaš račun?{" "}
                <Link
                  to="/prijava"
                  style={{
                    color: "#79563f",
                    fontWeight: "700",
                  }}
                >
                  Prijavi se ♡
                </Link>
              </p>

            </form>
          )}

        </div>
      </div>
    </main>
  );
}

export default Registracija;
