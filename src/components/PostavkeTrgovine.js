import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

const WP_URL =
  "https://front6.edukacija.online/backend/wp-json/wp/v2";

const PRIVATNI_API = `${WP_URL}/ms_postavke/796`;
const JAVNI_API = `${WP_URL}/ms_javne_postavke/806`;

const PRIVATNA_POLJA = [
  "naziv_trgovine",
  "slogan_trgovine",
  "kontakt_email",
  "kontakt_telefon",
];

const JAVNA_POLJA = [
  "cijena_dostave",
  "besplatna_dostava",
  "obavijest_kupcima",
  "narucivanje_aktivno",
];

const POLJA = [
  {
    naziv: "Naziv trgovine",
    kljuc: "naziv_trgovine",
    tip: "text",
  },
  {
    naziv: "Slogan trgovine",
    kljuc: "slogan_trgovine",
    tip: "text",
  },
  {
    naziv: "Kontakt e-mail",
    kljuc: "kontakt_email",
    tip: "email",
  },
  {
    naziv: "Kontakt telefon",
    kljuc: "kontakt_telefon",
    tip: "tel",
  },
  {
    naziv: "Cijena dostave (€)",
    kljuc: "cijena_dostave",
    tip: "number",
  },
  {
    naziv: "Besplatna dostava iznad (€)",
    kljuc: "besplatna_dostava",
    tip: "number",
  },
];

const stilGumba = {
  backgroundColor: "#b88f7c",
  color: "#ffffff",
  borderRadius: "25px",
  padding: "12px 24px",
  fontWeight: "700",
  border: "none",
};

async function provjeriAdministratora(token, signal) {
  if (!token) {
    throw new Error("Potrebno je prijaviti se.");
  }

  const response = await fetch(
    `${WP_URL}/users/me?context=edit`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      signal,
      cache: "no-store",
    }
  );

  if (!response.ok) {
    throw new Error("Nije moguće provjeriti ovlasti.");
  }

  const korisnik = await response.json();

  if (!korisnik.roles?.includes("administrator")) {
    throw new Error("Pristup postavkama nije dopušten.");
  }
}

async function dohvatiZapis(
  url,
  id,
  status,
  polja,
  token,
  signal
) {
  const response = await fetch(
    `${url}?context=edit`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      signal,
      cache: "no-store",
    }
  );

  if (!response.ok) {
    throw new Error(
      `Učitavanje zapisa ${id} nije uspjelo (${response.status}).`
    );
  }

  const data = await response.json();

  if (
    data.id !== id ||
    data.status !== status ||
    !data.acf
  ) {
    throw new Error(
      `Podaci zapisa ${id} nisu ispravni.`
    );
  }

  const nedostaju = polja.filter(
    (kljuc) =>
      !Object.prototype.hasOwnProperty.call(
        data.acf,
        kljuc
      )
  );

  if (nedostaju.length > 0) {
    throw new Error(
      `Nedostaju ACF polja: ${nedostaju.join(", ")}`
    );
  }

  return Object.fromEntries(
    polja.map((kljuc) => [
      kljuc,
      data.acf[kljuc],
    ])
  );
}

function jednakeVrijednosti(a, b) {
  if (typeof b === "number") {
    return (
      a !== null &&
      a !== undefined &&
      a !== "" &&
      Number(a) === b
    );
  }

  if (typeof b === "string") {
    return (a ?? "") === b;
  }

  return a === b;
}

async function spremiZapis(
  url,
  id,
  status,
  acf,
  token
) {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ acf }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        `Spremanje zapisa ${id} nije uspjelo.`
    );
  }

  const spremljeno = await dohvatiZapis(
    url,
    id,
    status,
    Object.keys(acf),
    token
  );

  const sveSpremljeno = Object.keys(acf).every(
    (kljuc) =>
      jednakeVrijednosti(
        spremljeno[kljuc],
        acf[kljuc]
      )
  );

  if (!sveSpremljeno) {
    throw new Error(
      `Nije moguće potvrditi sve promjene zapisa ${id}.`
    );
  }

  return spremljeno;
}

function PostavkeTrgovine() {
  const { token } = useAuth();

  const [postavke, setPostavke] = useState(null);
  const [original, setOriginal] = useState(null);
  const [ucitavanje, setUcitavanje] = useState(true);
  const [spremanje, setSpremanje] = useState(false);
  const [greska, setGreska] = useState("");
  const [uspjeh, setUspjeh] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    setPostavke(null);
    setOriginal(null);
    setGreska("");
    setUspjeh("");
    setUcitavanje(true);

    async function dohvatiPostavke() {
      try {
        await provjeriAdministratora(
          token,
          controller.signal
        );

        const [privatne, javne] = await Promise.all([
          dohvatiZapis(
            PRIVATNI_API,
            796,
            "private",
            PRIVATNA_POLJA,
            token,
            controller.signal
          ),
          dohvatiZapis(
            JAVNI_API,
            806,
            "publish",
            JAVNA_POLJA,
            token,
            controller.signal
          ),
        ]);

        if (!controller.signal.aborted) {
          const svePostavke = {
            ...privatne,
            ...javne,
          };

          setPostavke(svePostavke);
          setOriginal(svePostavke);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setGreska(error.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setUcitavanje(false);
        }
      }
    }

    dohvatiPostavke();

    return () => controller.abort();
  }, [token]);

  function promijeniPolje(event) {
    const { name, value, type, checked } =
      event.target;

    setPostavke((prethodne) => ({
      ...prethodne,
      [name]: type === "checkbox" ? checked : value,
    }));

    setUspjeh("");
  }

  async function spremiPostavke(event) {
    event.preventDefault();

    if (
      !token ||
      !postavke ||
      !original ||
      spremanje
    ) {
      return;
    }

    setSpremanje(true);
    setGreska("");
    setUspjeh("");

    const spremljeniDijelovi = [];

    try {
      await provjeriAdministratora(token);

      const cijenaDostave = Number(
        postavke.cijena_dostave
      );

      const besplatnaDostava = Number(
        postavke.besplatna_dostava
      );

      if (
        postavke.cijena_dostave === "" ||
        postavke.besplatna_dostava === "" ||
        postavke.cijena_dostave == null ||
        postavke.besplatna_dostava == null ||
        !Number.isFinite(cijenaDostave) ||
        !Number.isFinite(besplatnaDostava) ||
        cijenaDostave < 0 ||
        besplatnaDostava < 0
      ) {
        throw new Error(
          "Unesite ispravne iznose dostave."
        );
      }

      const privatne = {
        naziv_trgovine:
          postavke.naziv_trgovine ?? "",
        slogan_trgovine:
          postavke.slogan_trgovine ?? "",
        kontakt_email:
          postavke.kontakt_email ?? "",
        kontakt_telefon:
          postavke.kontakt_telefon ?? "",
      };

      const javne = {
        cijena_dostave: cijenaDostave,
        besplatna_dostava: besplatnaDostava,
        obavijest_kupcima:
          postavke.obavijest_kupcima ?? "",
        narucivanje_aktivno:
          postavke.narucivanje_aktivno === true,
      };

      function izdvojiPromjene(podaci) {
        return Object.fromEntries(
          Object.entries(podaci).filter(
            ([kljuc, vrijednost]) =>
              !jednakeVrijednosti(
                original[kljuc],
                vrijednost
              )
          )
        );
      }

      const privatnePromjene =
        izdvojiPromjene(privatne);

      const javnePromjene =
        izdvojiPromjene(javne);

      if (
        Object.keys(privatnePromjene).length === 0 &&
        Object.keys(javnePromjene).length === 0
      ) {
        setUspjeh(
          "Sve postavke već su spremljene. ♡"
        );
        return;
      }

      // Privatni zapis: samo podaci trgovine.

      if (Object.keys(privatnePromjene).length > 0) {
        const spremljeno = await spremiZapis(
          PRIVATNI_API,
          796,
          "private",
          privatnePromjene,
          token
        );

        spremljeniDijelovi.push("privatne postavke");

        setOriginal((prethodne) => ({
          ...prethodne,
          ...spremljeno,
        }));

        setPostavke((prethodne) => ({
          ...prethodne,
          ...spremljeno,
        }));
      }

      // Javni zapis: samo postavke košarice.

      if (Object.keys(javnePromjene).length > 0) {
        const spremljeno = await spremiZapis(
          JAVNI_API,
          806,
          "publish",
          javnePromjene,
          token
        );

        spremljeniDijelovi.push("javne postavke");

        setOriginal((prethodne) => ({
          ...prethodne,
          ...spremljeno,
        }));

        setPostavke((prethodne) => ({
          ...prethodne,
          ...spremljeno,
        }));
      }

      setUspjeh(
        "Postavke su uspješno spremljene! ♡"
      );
    } catch (error) {
      const dodatak =
        spremljeniDijelovi.length > 0
          ? ` Potvrđeno spremljeno: ${spremljeniDijelovi.join(", ")}.`
          : "";

      setGreska(
        error.message +
          dodatak +
          " Osvježite stranicu za provjeru stvarnog stanja."
      );
    } finally {
      setSpremanje(false);
    }
  }

  return (
    <section
      id="postavke-trgovine"
      className="mt-5"
    >
      <div className="card p-4">
        <h2>🌿 Postavke Malog svijeta</h2>

        <p>
          Uredi postavke naše male trgovinice
          na jednom mjestu. ♡
        </p>

        {ucitavanje && (
          <p>
            Učitavamo postavke iz WordPressa... 🌷
          </p>
        )}

        {greska && (
          <div
            className="alert alert-danger"
            role="alert"
          >
            {greska}
          </div>
        )}

        {uspjeh && (
          <div
            className="alert alert-success"
            role="status"
          >
            {uspjeh}
          </div>
        )}

        {!ucitavanje && postavke && (
          <form onSubmit={spremiPostavke}>
            <fieldset disabled={spremanje}>
              <div className="row g-3">
                {POLJA.map((polje, index) => (
                  <div
                    className="col-md-6"
                    key={polje.kljuc}
                  >
                    <label
                      className="form-label"
                      htmlFor={polje.kljuc}
                    >
                      {polje.naziv}
                    </label>

                    <input
                      id={polje.kljuc}
                      name={polje.kljuc}
                      type={polje.tip}
                      className="form-control"
                      value={
                        postavke[polje.kljuc] ?? ""
                      }
                      onChange={promijeniPolje}
                      min={
                        polje.tip === "number"
                          ? "0"
                          : undefined
                      }
                      step={
                        polje.tip === "number"
                          ? "0.01"
                          : undefined
                      }
                      required={
                        polje.kljuc !== "kontakt_telefon"
                      }
                    />

                    {index === 5 && (
                      <small className="text-muted">
                        Iznosi dostave namijenjeni su
                        javnom prikazu u košarici.
                      </small>
                    )}
                  </div>
                ))}

                <div className="col-12">
                  <label
                    htmlFor="obavijest_kupcima"
                    className="form-label"
                  >
                    💌 Obavijest kupcima
                  </label>

                  <textarea
                    id="obavijest_kupcima"
                    name="obavijest_kupcima"
                    className="form-control"
                    rows="4"
                    value={
                      postavke.obavijest_kupcima ?? ""
                    }
                    onChange={promijeniPolje}
                  />

                  <small className="text-muted">
                    Ova obavijest namijenjena je
                    svim kupcima.
                  </small>
                </div>

                <div className="col-12 mt-4">
                  <div className="form-check form-switch">
                    <input
                      type="checkbox"
                      className="form-check-input"
                      id="narucivanje_aktivno"
                      name="narucivanje_aktivno"
                      checked={
                        postavke.narucivanje_aktivno === true
                      }
                      onChange={promijeniPolje}
                    />

                    <label
                      className="form-check-label"
                      htmlFor="narucivanje_aktivno"
                    >
                      Omogućeno naručivanje
                    </label>
                  </div>

                  <small className="text-muted">
                    {postavke.narucivanje_aktivno
                      ? "Naručivanje je označeno kao aktivno."
                      : "Naručivanje je označeno kao neaktivno."}
                  </small>
                </div>

                <div className="col-12 mt-4">
                  <button
                    type="submit"
                    className="btn"
                    style={stilGumba}
                    disabled={spremanje}
                  >
                    {spremanje
                      ? "Spremanje postavki..."
                      : "Spremi postavke ♡"}
                  </button>
                </div>
              </div>
            </fieldset>
          </form>
        )}
      </div>
    </section>
  );
}

export default PostavkeTrgovine;