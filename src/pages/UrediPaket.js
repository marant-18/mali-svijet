
import { useEffect, useState, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import StrelicaPovratak from "../components/StrelicaPovratak";
import WpImage from "../components/WpImage";
import "./Upravljanje.css";

const WP_URL =
  "https://front6.edukacija.online/backend/wp-json/wp/v2";

const API_URL = `${WP_URL}/paket`;

const NASI_PAKETI = new Set([
  487, 480, 479, 474, 468, 462, 461, 447, 781
]);

const stilGumba = {
  backgroundColor: "#b88f7c",
  color: "#ffffff",
  borderRadius: "25px",
  padding: "12px 24px",
  fontWeight: "700",
};

const stilObruba = {
  border: "1px solid #b88f7c",
  color: "#79563f",
  borderRadius: "25px",
  padding: "12px 24px",
};

function siguranTekst(tekst) {
  return tekst
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function napraviSadrzaj(stavke) {
  if (stavke.length === 0) return "";

  const lista = stavke
    .map(
      (stavka) =>
        `<!-- wp:list-item -->
<li>${siguranTekst(stavka)}</li>
<!-- /wp:list-item -->`
    )
    .join("\n");

  return `<!-- wp:list -->
<ul class="wp-block-list">
${lista}
</ul>
<!-- /wp:list -->`;
}

function procitajStavke(paket) {
  const dokument = new DOMParser().parseFromString(
    paket.content?.rendered || "",
    "text/html"
  );

  const lista = Array.from(
    dokument.querySelectorAll("li")
  ).map((stavka) => stavka.textContent.trim());

  if (lista.length > 0) return lista;

  return dokument.body.textContent
    .split("\n")
    .map((tekst) => tekst.trim())
    .filter(Boolean);
}

function jednostavanSadrzaj(paket) {
  const raw = paket.content?.raw;

  if (typeof raw !== "string") return false;
  if (!raw.trim()) return true;

  const dokument = new DOMParser().parseFromString(
    raw,
    "text/html"
  );

  const elementi = Array.from(
    dokument.body.children
  );

  if (elementi.length !== 1) return false;

  const lista = elementi[0];

  if (lista.tagName !== "UL") return false;

  const samoStavke = Array.from(lista.children).every(
    (stavka) =>
      stavka.tagName === "LI" &&
      stavka.children.length === 0 &&
      stavka.attributes.length === 0
  );

  const dodatniTekst = Array.from(
    dokument.body.childNodes
  ).some(
    (node) =>
      node.nodeType === 3 &&
      node.textContent.trim() !== ""
  );

  const atributiListe = Array.from(
    lista.attributes
  ).every(
    (atribut) =>
      atribut.name === "class" &&
      atribut.value === "wp-block-list"
  );

  return samoStavke && !dodatniTekst && atributiListe;
}

function istiOdabir(prvi, drugi) {
  return (
    JSON.stringify([...prvi].sort()) ===
    JSON.stringify([...drugi].sort())
  );
}

function UrediPaket() {
  const { id } = useParams();
  const { token } = useAuth();

  const [paket, setPaket] = useState(null);
  const [korisnik, setKorisnik] = useState(null);

  const [naziv, setNaziv] = useState("");
  const [cijena, setCijena] = useState("");
  const [stavke, setStavke] = useState([]);
  const [vrsta, setVrsta] = useState([]);
  const [namjena, setNamjena] = useState([]);

  const [loading, setLoading] = useState(true);
  const [greska, setGreska] = useState("");
  const [spremanje, setSpremanje] = useState(false);
  const [poruka, setPoruka] = useState("");
  const [greskaSpremanja, setGreskaSpremanja] =
    useState("");

  const sljedeciId = useRef(0);

  const mozeUredivati = Boolean(
    paket &&
    korisnik &&
    String(paket.id) === String(id) &&
    NASI_PAKETI.has(Number(id)) &&
    korisnik.roles?.includes("administrator") &&
    ["publish", "draft"].includes(paket.status)
  );

  const mozeUredivatiSadrzaj =
    mozeUredivati && jednostavanSadrzaj(paket);

  useEffect(() => {
    const controller = new AbortController();

    async function dohvatiPaket() {
      setLoading(true);
      setGreska("");
      setPoruka("");
      setGreskaSpremanja("");
      setPaket(null);
      setKorisnik(null);

      try {
        if (!NASI_PAKETI.has(Number(id))) {
          throw new Error(
            "Paket nije na popisu Malog svijeta."
          );
        }

        const headers = {
          Authorization: `Bearer ${token}`,
        };

        const [odgovorKorisnika, odgovorPaketa] =
          await Promise.all([
            fetch(`${WP_URL}/users/me?context=edit`, {
              headers,
              signal: controller.signal,
            }),
            fetch(
              `${API_URL}/${id}?context=edit&_embed=wp:featuredmedia`,
              {
                headers,
                signal: controller.signal,
              }
            ),
          ]);

        if (!odgovorKorisnika.ok) {
          throw new Error(
            "Nije moguće provjeriti korisnika."
          );
        }

        if (!odgovorPaketa.ok) {
          throw new Error(
            "Nemate pristup uređivanju ovog paketa."
          );
        }

        const trenutniKorisnik =
          await odgovorKorisnika.json();

        const data = await odgovorPaketa.json();

        if (controller.signal.aborted) return;

        if (
          !trenutniKorisnik.roles?.includes("administrator") ||
          !NASI_PAKETI.has(data.id) ||
          String(data.id) !== String(id)
        ) {
          throw new Error(
            "Nemate administratorske ovlasti za ovaj paket."
          );
        }

        setKorisnik(trenutniKorisnik);
        setPaket(data);
        setNaziv(data.title?.raw || "");
        setCijena(String(data.acf?.cijena ?? ""));
        setVrsta(data["vrsta-paketa"] || []);
        setNamjena(data["namjena-paketa"] || []);

        setStavke(
          procitajStavke(data).map((tekst) => ({
            id: sljedeciId.current++,
            tekst,
          }))
        );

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

    dohvatiPaket();

    return () => controller.abort();
  }, [id, token]);

  function dodajStavku() {
    const novaStavka = {
      id: sljedeciId.current++,
      tekst: "",
    };

    setStavke((prethodne) => [
      ...prethodne,
      novaStavka,
    ]);
  }

  function promijeniStavku(idStavke, tekst) {
    setStavke((prethodne) =>
      prethodne.map((stavka) =>
        stavka.id === idStavke
          ? { ...stavka, tekst }
          : stavka
      )
    );
  }

  function ukloniStavku(idStavke) {
    setStavke((prethodne) =>
      prethodne.filter(
        (stavka) => stavka.id !== idStavke
      )
    );
  }

  function promijeniOdabir(vrijednost, setter) {
    setter((prethodno) =>
      prethodno.includes(vrijednost)
        ? prethodno.filter(
            (id) => id !== vrijednost
          )
        : [...prethodno, vrijednost]
    );
  }

  async function spremiPromjene(e) {
    e.preventDefault();

    if (spremanje || !mozeUredivati) return;

    setPoruka("");
    setGreskaSpremanja("");
    setSpremanje(true);

    try {
      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const provjeraKorisnika = await fetch(
        `${WP_URL}/users/me?context=edit`,
        { headers }
      );

      if (
        !provjeraKorisnika.ok ||
        !(await provjeraKorisnika.json()).roles?.includes(
          "administrator"
        )
      ) {
        throw new Error(
          "Nemate administratorske ovlasti."
        );
      }

      const provjera = await fetch(
        `${API_URL}/${id}?context=edit`,
        { headers }
      );

      if (!provjera.ok) {
        throw new Error(
          "Nije moguće potvrditi ovlasti."
        );
      }

      const trenutniPaket = await provjera.json();

      if (
        String(trenutniPaket.id) !== String(id) ||
        !NASI_PAKETI.has(trenutniPaket.id) ||
        trenutniPaket.status !== paket.status
      ) {
        throw new Error(
          "Spremanje je zaustavljeno zbog promjene podataka ili ovlasti."
        );
      }

      if (
        trenutniPaket.modified_gmt !==
        paket.modified_gmt
      ) {
        throw new Error(
          "Paket je u međuvremenu izmijenjen. Osvježi stranicu."
        );
      }

      const promjene = {};

      const noviNaziv = naziv.trim();
      const novaCijena = cijena.trim();

      const noveStavke = stavke
        .map((stavka) => stavka.tekst.trim())
        .filter(Boolean);

      if (!noviNaziv || !novaCijena) {
        throw new Error(
          "Unesi naziv i cijenu paketa."
        );
      }

      if (noviNaziv !== paket.title?.raw) {
        promjene.title = noviNaziv;
      }

      if (
        novaCijena !==
        String(paket.acf?.cijena ?? "")
      ) {
        promjene.acf = {
          cijena: novaCijena,
        };
      }

      if (
        JSON.stringify(noveStavke) !==
        JSON.stringify(procitajStavke(paket))
      ) {
        if (
          !mozeUredivatiSadrzaj ||
          !jednostavanSadrzaj(trenutniPaket)
        ) {
          throw new Error(
            "Sadržaj ima posebno oblikovanje i treba ga urediti u WordPressu."
          );
        }

        promjene.content =
          napraviSadrzaj(noveStavke);
      }

      if (
        !istiOdabir(
          vrsta,
          paket["vrsta-paketa"] || []
        )
      ) {
        promjene["vrsta-paketa"] = vrsta;
      }

      if (
        !istiOdabir(
          namjena,
          paket["namjena-paketa"] || []
        )
      ) {
        promjene["namjena-paketa"] = namjena;
      }

      if (Object.keys(promjene).length === 0) {
        setPoruka(
          "Nema novih promjena za spremanje ♡"
        );
        return;
      }

      if (paket.status === "publish") {
        const potvrda = window.confirm(
          "Ovaj paket je objavljen. Želiš li spremiti promjene na javnoj stranici?"
        );

        if (!potvrda) return;
      }

      const response = await fetch(
        `${API_URL}/${id}?context=edit&_embed=wp:featuredmedia`,
        {
          method: "POST",
          headers: {
            ...headers,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(promjene),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Spremanje nije uspjelo."
        );
      }

      const spremljeneStavke =
        procitajStavke(data);

      const sveSpremljeno =
        data.title?.raw === noviNaziv &&
        String(data.acf?.cijena ?? "") ===
          novaCijena &&
        JSON.stringify(spremljeneStavke) ===
          JSON.stringify(noveStavke) &&
        istiOdabir(
          data["vrsta-paketa"] || [],
          vrsta
        ) &&
        istiOdabir(
          data["namjena-paketa"] || [],
          namjena
        ) &&
        data.status === paket.status;

      setPaket(data);
      setNaziv(data.title?.raw || "");
      setCijena(String(data.acf?.cijena ?? ""));
      setVrsta(data["vrsta-paketa"] || []);
      setNamjena(data["namjena-paketa"] || []);

      setStavke(
        spremljeneStavke.map((tekst) => ({
          id: sljedeciId.current++,
          tekst,
        }))
      );

      if (sveSpremljeno) {
        setPoruka(
          "Sve promjene uspješno su spremljene! ♡"
        );
      } else {
        setGreskaSpremanja(
          "WordPress je prihvatio zahtjev, ali neke vrijednosti treba dodatno provjeriti."
        );
      }

    } catch (error) {
      setGreskaSpremanja(error.message);
    } finally {
      setSpremanje(false);
    }
  }

  return (
    <main className="upravljanje-stranica py-5">
      <div className="container">

        <StrelicaPovratak to="/upravljanje" />

        <div
          className="card mx-auto p-4 mt-4"
          style={{ maxWidth: "750px" }}
        >
          <h1>Uredi poklon-paket ♡</h1>

          <p>Mali paketi, velika ljubav 🌷</p>

          {loading && (
            <p>Učitavanje podataka paketa...</p>
          )}

          {greska && (
            <div className="alert alert-danger">
              {greska}
            </div>
          )}

          {!loading && !greska && paket && (
            <form onSubmit={spremiPromjene}>

              <p style={{ color: "#967565" }}>
                Status:{" "}
                <strong>
                  {paket.status === "publish"
                    ? "Objavljen"
                    : paket.status === "draft"
                    ? "Skica"
                    : paket.status}
                </strong>
              </p>

              <div className="mb-4">
                <label className="form-label">
                  Fotografija paketa
                </label>

                <div
                  className="mx-auto"
                  style={{
                    maxWidth: "320px",
                    borderRadius: "20px",
                    overflow: "hidden",
                  }}
                >
                  {paket.featured_media ? (
                    <WpImage post={paket} />
                  ) : (
                    <p className="text-muted text-center">
                      Fotografija još nije dodana ♡
                    </p>
                  )}
                </div>
              </div>

              <div className="mb-4">
                <label
                  htmlFor="naziv"
                  className="form-label"
                >
                  Naziv paketa
                </label>

                <input
                  type="text"
                  id="naziv"
                  className="form-control"
                  value={naziv}
                  onChange={(e) =>
                    setNaziv(e.target.value)
                  }
                  disabled={spremanje || !mozeUredivati}
                  required
                />
              </div>

              <div className="mb-4">
                <label
                  htmlFor="cijena"
                  className="form-label"
                >
                  Cijena paketa
                </label>

                <input
                  type="text"
                  id="cijena"
                  className="form-control"
                  value={cijena}
                  onChange={(e) =>
                    setCijena(e.target.value)
                  }
                  disabled={spremanje || !mozeUredivati}
                  required
                />
              </div>

              <fieldset
                className="mb-4"
                disabled={
                  spremanje || !mozeUredivatiSadrzaj
                }
              >
                <legend style={{ fontSize: "18px" }}>
                  Što se nalazi u paketu? ♡
                </legend>

                {!mozeUredivatiSadrzaj && (
                  <p className="text-muted">
                    Posebno oblikovani sadržaj uređuje se
                    izravno u WordPressu.
                  </p>
                )}

                {stavke.map((stavka, index) => (
                  <div
                    key={stavka.id}
                    className="d-flex align-items-center gap-2 mb-3"
                  >
                    <span
                      style={{
                        color: "#b88f7c",
                        fontSize: "22px",
                      }}
                    >
                      ♡
                    </span>

                    <input
                      type="text"
                      className="form-control"
                      aria-label={`Stavka ${index + 1}`}
                      placeholder="Unesi naziv stavke"
                      value={stavka.tekst}
                      onChange={(e) =>
                        promijeniStavku(
                          stavka.id,
                          e.target.value
                        )
                      }
                      style={{
                        borderRadius: "15px",
                        padding: "10px 15px",
                      }}
                    />

                    <button
                      type="button"
                      className="btn"
                      title="Ukloni stavku"
                      aria-label={`Ukloni stavku ${index + 1}`}
                      onClick={() =>
                        ukloniStavku(stavka.id)
                      }
                      style={{
                        border: "1px solid #ead6c8",
                        color: "#b88f7c",
                        borderRadius: "12px",
                        fontSize: "22px",
                      }}
                    >
                      ×
                    </button>
                  </div>
                ))}

                <button
                  type="button"
                  className="btn mt-2"
                  style={stilObruba}
                  onClick={dodajStavku}
                >
                  + Dodaj stavku ♡
                </button>
              </fieldset>

              <fieldset
                className="mb-4"
                disabled={spremanje || !mozeUredivati}
              >
                <legend style={{ fontSize: "18px" }}>
                  Vrsta paketa
                </legend>

                {[
                  { id: 122, naziv: "Standard" },
                  { id: 123, naziv: "Premium" },
                ].map((opcija) => (
                  <div
                    className="form-check"
                    key={opcija.id}
                  >
                    <input
                      type="checkbox"
                      id={`vrsta-${opcija.id}`}
                      className="form-check-input"
                      checked={vrsta.includes(opcija.id)}
                      onChange={() =>
                        promijeniOdabir(
                          opcija.id,
                          setVrsta
                        )
                      }
                    />

                    <label
                      htmlFor={`vrsta-${opcija.id}`}
                      className="form-check-label"
                    >
                      {opcija.naziv}
                    </label>
                  </div>
                ))}
              </fieldset>

              <fieldset
                className="mb-4"
                disabled={spremanje || !mozeUredivati}
              >
                <legend style={{ fontSize: "18px" }}>
                  Namjena paketa
                </legend>

                {[
                  { id: 162, naziv: "Za bebu" },
                  { id: 163, naziv: "Za mamu" },
                  { id: 164, naziv: "Za mamu i bebu" },
                ].map((opcija) => (
                  <div
                    className="form-check"
                    key={opcija.id}
                  >
                    <input
                      type="checkbox"
                      id={`namjena-${opcija.id}`}
                      className="form-check-input"
                      checked={namjena.includes(opcija.id)}
                      onChange={() =>
                        promijeniOdabir(
                          opcija.id,
                          setNamjena
                        )
                      }
                    />

                    <label
                      htmlFor={`namjena-${opcija.id}`}
                      className="form-check-label"
                    >
                      {opcija.naziv}
                    </label>
                  </div>
                ))}
              </fieldset>

              {poruka && (
                <div
                  role="status"
                  className="alert"
                  style={{
                    backgroundColor: "#edf1e7",
                    color: "#637052",
                    borderRadius: "15px",
                  }}
                >
                  {poruka}
                </div>
              )}

              {greskaSpremanja && (
                <div
                  role="alert"
                  className="alert alert-danger"
                >
                  {greskaSpremanja}
                </div>
              )}

              <div className="d-flex flex-wrap gap-3">
                <button
                  type="submit"
                  className="btn"
                  disabled={spremanje || !mozeUredivati}
                  style={stilGumba}
                >
                  {spremanje
                    ? "Spremanje promjena..."
                    : "Spremi promjene ♡"}
                </button>

                <Link
                  to="/upravljanje"
                  className="btn"
                  style={stilObruba}
                >
                  Odustani
                </Link>
              </div>

              <p
                className="mt-4 mb-0"
                style={{
                  fontSize: "14px",
                  color: "#967565",
                }}
              >
                S ljubavlju uređujemo naš Mali svijet ♡
              </p>

            </form>
          )}
        </div>
      </div>
    </main>
  );
}

export default UrediPaket;
