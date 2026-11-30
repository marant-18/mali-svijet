
import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import StrelicaPovratak from "../components/StrelicaPovratak";
import "./Upravljanje.css";

function Prijava() {
  const [korisnickoIme, setKorisnickoIme] = useState("");
  const [lozinka, setLozinka] = useState("");
  const [greska, setGreska] = useState("");
  const [loading, setLoading] = useState(false);

  const {
    login,
    logout,
    isAuthenticated,
    isAdmin,
    isKupac,
    provjeraPrijave,
    greskaProvjere,
  } = useAuth();

  const navigate = useNavigate();

  // PREUSMJERAVANJE PREMA KORISNIČKOJ ULOZI

  useEffect(() => {
    if (!isAuthenticated) return;

    if (isAdmin) {
      navigate("/upravljanje", { replace: true });
    } else if (isKupac) {
      navigate("/moj-mali-svijet", { replace: true });
    }
  }, [isAuthenticated, isAdmin, isKupac, navigate]);

  // PRIJAVA KORISNIKA

  async function handleSubmit(e) {
    e.preventDefault();

    if (loading || provjeraPrijave) return;

    setGreska("");
    setLoading(true);

    try {
      const response = await fetch(
        "https://front6.edukacija.online/backend/wp-json/jwt-auth/v1/token",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            username: korisnickoIme.trim(),
            password: lozinka,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.token) {
        throw new Error(
          "Prijava nije uspjela. Provjeri korisničko ime i lozinku."
        );
      }

      login(
        data.token,
        data.user_display_name || korisnickoIme
      );

      setLozinka("");

    } catch (error) {
      setGreska(
        error.message ||
          "Došlo je do greške prilikom prijave."
      );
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
  };

  const zauzeto = loading || provjeraPrijave;

  const nepoznataUloga =
    isAuthenticated && !isAdmin && !isKupac;

  return (
    <main className="upravljanje-stranica py-5">
      <div className="container">

        <StrelicaPovratak to="/" />

        <div
          className="card mx-auto p-4 p-md-5 mt-4"
          style={{ maxWidth: "500px" }}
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

            <h2>Dobro nam došli!</h2>

            <p style={{ color: "#967565" }}>
              Tvoj mali kutak sreće čeka na tebe. 🌷
            </p>

          </div>

          {greska && (
            <div
              className="alert alert-danger"
              role="alert"
            >
              {greska}
            </div>
          )}

          {greskaProvjere || nepoznataUloga ? (
            <div className="text-center">

              <div
                className="alert alert-danger"
                role="alert"
              >
                {greskaProvjere ||
                  "Tvoj račun nema odgovarajuću korisničku ulogu."}
              </div>

              <button
                type="button"
                className="btn"
                style={stilGumba}
                onClick={logout}
              >
                Pokušaj ponovno ♡
              </button>

            </div>
          ) : isAuthenticated ? (
            <p className="text-center" role="status">
              Otvaramo tvoj Mali svijet... ♡
            </p>
          ) : (
            <form onSubmit={handleSubmit}>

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
                  placeholder="Unesi svoje korisničko ime"
                  value={korisnickoIme}
                  onChange={(e) =>
                    setKorisnickoIme(e.target.value)
                  }
                  style={stilPolja}
                  disabled={zauzeto}
                  autoComplete="username"
                  required
                />

              </div>

              <div className="mb-4">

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
                  placeholder="Unesi svoju lozinku"
                  value={lozinka}
                  onChange={(e) =>
                    setLozinka(e.target.value)
                  }
                  style={stilPolja}
                  disabled={zauzeto}
                  autoComplete="current-password"
                  required
                />

              </div>

              <button
                type="submit"
                className="btn w-100"
                style={stilGumba}
                disabled={zauzeto}
              >
                {provjeraPrijave
                  ? "Provjeravamo prijavu..."
                  : loading
                  ? "Prijava u tijeku..."
                  : "Prijavi se ♡"}
              </button>

              <p className="text-center mt-4 mb-2">
                Još nemaš svoj račun?
              </p>

              <div className="text-center">

                <Link
                  to="/registracija"
                  style={{
                    color: "#79563f",
                    fontWeight: "700",
                    textDecoration: "none",
                  }}
                >
                  Registriraj se ♡
                </Link>

              </div>

            </form>
          )}

        </div>
      </div>
    </main>
  );
}

export default Prijava;
