import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import StrelicaPovratak from "../components/StrelicaPovratak";
import "./Kosarica.css";

const FORMSPREE_URL =
  "https://formspree.io/f/mwlolqvw";

const POSTAVKE_API =
  "https://front6.edukacija.online/backend/wp-json/wp/v2/ms_javne_postavke/806";

async function dohvatiPostavke(signal) {
  const response = await fetch(POSTAVKE_API, {
    signal,
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(
      "Trenutačno nije moguće učitati postavke dostave."
    );
  }

  const data = await response.json();
  const acf = data.acf;

  if (
    data.id !== 806 ||
    data.status !== "publish" ||
    !acf ||
    typeof acf.cijena_dostave !== "number" ||
    typeof acf.besplatna_dostava !== "number" ||
    !Number.isFinite(acf.cijena_dostave) ||
    !Number.isFinite(acf.besplatna_dostava) ||
    acf.cijena_dostave < 0 ||
    acf.besplatna_dostava < 0 ||
    typeof acf.narucivanje_aktivno !== "boolean"
  ) {
    throw new Error(
      "Postavke trgovine trenutačno nisu dostupne."
    );
  }

  return {
    cijena_dostave: acf.cijena_dostave,
    besplatna_dostava: acf.besplatna_dostava,
    obavijest_kupcima:
      acf.obavijest_kupcima || "",
    narucivanje_aktivno:
      acf.narucivanje_aktivno,
  };
}

function procitajKosaricu() {
  try {
    const spremljeno = JSON.parse(
      localStorage.getItem("maliSvijetKosarica") || "[]"
    );

    return Array.isArray(spremljeno)
      ? spremljeno
      : [];
  } catch {
    return [];
  }
}

function cijenaUBroj(cijena) {
  const tekst = String(cijena ?? "").trim();

  if (!tekst || /\d\s*[-–]\s*\d/.test(tekst)) {
    return null;
  }

  const ocisceno = tekst
    .replace(/\s/g, "")
    .replace(/[^\d,.]/g, "");

  if (!ocisceno) return null;

  const zadnjiZarez = ocisceno.lastIndexOf(",");
  const zadnjaTocka = ocisceno.lastIndexOf(".");

  const pozicijaDecimale = Math.max(
    zadnjiZarez,
    zadnjaTocka
  );

  let broj;

  if (pozicijaDecimale >= 0) {
    const cijeliDio = ocisceno
      .slice(0, pozicijaDecimale)
      .replace(/[,.]/g, "");

    const decimalniDio = ocisceno.slice(
      pozicijaDecimale + 1
    );

    broj = Number(
      cijeliDio + "." + decimalniDio
    );
  } else {
    broj = Number(ocisceno);
  }

  return Number.isFinite(broj) ? broj : null;
}

const prazniPodaci = {
  ime: "",
  email: "",
  telefon: "",
  adresa: "",
  postanskiBroj: "",
  grad: "",
  poruka: "",
};

const stilSazetka = {
  background: "#fffaf5",
  border: "1px solid #ead6c8",
  borderRadius: "24px",
  padding: "24px",
  marginTop: "30px",
  color: "#79563f",
};

const stilReda = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  gap: "15px",
  marginBottom: "12px",
};

function Kosarica() {
  const [stavke, setStavke] =
    useState(procitajKosaricu);

  const [prikaziObrazac, setPrikaziObrazac] =
    useState(false);

  const [podaci, setPodaci] =
    useState(prazniPodaci);

  const [privatnost, setPrivatnost] =
    useState(false);

  const [saljem, setSaljem] =
    useState(false);

  const [greska, setGreska] =
    useState("");

  const [uspjesno, setUspjesno] =
    useState(false);

  const [postavke, setPostavke] =
    useState(null);

  const [ucitavanjePostavki, setUcitavanjePostavki] =
    useState(true);

  const [greskaPostavki, setGreskaPostavki] =
    useState("");

  const [ponovniPokusaj, setPonovniPokusaj] =
    useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function ucitaj() {
      setUcitavanjePostavki(true);
      setGreskaPostavki("");
      setPostavke(null);

      try {
        const rezultat = await dohvatiPostavke(
          controller.signal
        );

        if (!controller.signal.aborted) {
          setPostavke(rezultat);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setGreskaPostavki(error.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setUcitavanjePostavki(false);
        }
      }
    }

    ucitaj();

    return () => controller.abort();
  }, [ponovniPokusaj]);

  function spremiKosaricu(noveStavke) {
    setStavke(noveStavke);

    localStorage.setItem(
      "maliSvijetKosarica",
      JSON.stringify(noveStavke)
    );

    window.dispatchEvent(
      new Event("kosaricaPromijenjena")
    );
  }

  function istaStavka(
    stavka,
    id,
    odabirBebe,
    odabirOpcije
  ) {
    return (
      stavka.id === id &&
      stavka.odabirBebe === odabirBebe &&
      (stavka.odabirOpcije ?? null) ===
        (odabirOpcije ?? null)
    );
  }

  function ukloniStavku(
    id,
    odabirBebe,
    odabirOpcije
  ) {
    spremiKosaricu(
      stavke.filter(
        (stavka) =>
          !istaStavka(
            stavka,
            id,
            odabirBebe,
            odabirOpcije
          )
      )
    );
  }

  function promijeniKolicinu(
    id,
    odabirBebe,
    odabirOpcije,
    novaKolicina
  ) {
    const kolicina = Math.max(
      1,
      Math.floor(Number(novaKolicina) || 1)
    );

    spremiKosaricu(
      stavke.map((stavka) =>
        istaStavka(
          stavka,
          id,
          odabirBebe,
          odabirOpcije
        )
          ? { ...stavka, kolicina }
          : stavka
      )
    );
  }

  function promijeniPodatak(polje, vrijednost) {
    setPodaci((prethodni) => ({
      ...prethodni,
      [polje]: vrijednost,
    }));
  }

  const formatCijene = (iznos) =>
    new Intl.NumberFormat("hr-HR", {
      style: "currency",
      currency: "EUR",
    }).format(iznos);

  const imaNeispravnihCijena = stavke.some(
    (stavka) =>
      cijenaUBroj(stavka.cijena) === null ||
      !Number.isSafeInteger(Number(stavka.kolicina)) ||
      Number(stavka.kolicina) < 1
  );

  const meduzbrojCent = stavke.reduce(
    (zbroj, stavka) => {
      const cijena = cijenaUBroj(stavka.cijena);

      if (cijena === null) return zbroj;

      return (
        zbroj +
        Math.round(cijena * 100) *
          Number(stavka.kolicina)
      );
    },
    0
  );

  const meduzbroj = meduzbrojCent / 100;

  const pragCent = postavke
    ? Math.round(postavke.besplatna_dostava * 100)
    : 0;

  const besplatnaDostava =
    postavke !== null &&
    meduzbrojCent >= pragCent;

  const dostavaCent =
    !postavke ||
    stavke.length === 0 ||
    besplatnaDostava
      ? 0
      : Math.round(postavke.cijena_dostave * 100);

  const dostava = dostavaCent / 100;

  const ukupno =
    (meduzbrojCent + dostavaCent) / 100;

  const doBesplatneDostave =
    Math.max(0, pragCent - meduzbrojCent) / 100;

  const napredak = pragCent > 0
    ? Math.min(100, (meduzbrojCent / pragCent) * 100)
    : 100;

  const narucivanjeDopusteno =
    !ucitavanjePostavki &&
    !greskaPostavki &&
    postavke?.narucivanje_aktivno === true &&
    !imaNeispravnihCijena &&
    stavke.length > 0;

  async function posaljiNarudzbu(e) {
    e.preventDefault();

    if (saljem || !narucivanjeDopusteno) {
      return;
    }

    if (!privatnost) {
      setGreska(
        "Molimo prihvati politiku privatnosti."
      );
      return;
    }

    setSaljem(true);
    setGreska("");

    try {
      // Provjera aktualnih postavki
      // neposredno prije slanja narudžbe.

      const aktualne = await dohvatiPostavke();

      setPostavke(aktualne);
      setGreskaPostavki("");

      if (!aktualne.narucivanje_aktivno) {
        throw new Error(
          "Naručivanje je trenutačno pauzirano."
        );
      }

      if (
        aktualne.cijena_dostave !==
          postavke.cijena_dostave ||
        aktualne.besplatna_dostava !==
          postavke.besplatna_dostava
      ) {
        throw new Error(
          "Postavke dostave su promijenjene. " +
          "Provjeri novi ukupni iznos i ponovno " +
          "potvrdi narudžbu."
        );
      }

      const opisStavki = stavke
        .map((stavka, index) => {
          const opcije = Array.isArray(
            stavka.odabraneOpcije
          )
            ? stavka.odabraneOpcije
                .map((opcija) => opcija.naziv)
                .join(", ")
            : stavka.nazivOpcije || "";

          const beba =
            stavka.odabirBebe === "djevojcica"
              ? "Za djevojčicu"
              : stavka.odabirBebe === "djecak"
              ? "Za dječaka"
              : stavka.odabirBebe === "neutralno"
              ? "Neutralno"
              : "";

          const naziv = String(stavka.naziv || "")
            .replace(/<[^>]*>/g, "");

          return [
            `${index + 1}. ${naziv}`,
            `Količina: ${stavka.kolicina}`,
            `Cijena: ${stavka.cijena}`,
            opcije ? `Odabrano: ${opcije}` : "",
            beba ? `Varijanta: ${beba}` : "",
          ]
            .filter(Boolean)
            .join("\n");
        })
        .join("\n\n");

      const narudzba = {
        _subject: "Nova narudžba - Mali svijet",
        ime_i_prezime: podaci.ime.trim(),
        email: podaci.email.trim(),
        telefon: podaci.telefon.trim(),
        adresa: podaci.adresa.trim(),
        postanski_broj: podaci.postanskiBroj.trim(),
        grad: podaci.grad.trim(),
        poruka_uz_poklon: podaci.poruka.trim(),
        proizvodi: opisStavki,
        meduzbroj: formatCijene(meduzbroj),
        dostava: formatCijene(dostava),
        besplatna_dostava:
          dostavaCent === 0 ? "Da" : "Ne",
        ukupna_cijena: formatCijene(ukupno),
        privatnost_prihvacena: "Da",
      };

      const response = await fetch(FORMSPREE_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(narudzba),
      });

      const rezultat = await response.json();

      if (!response.ok || rezultat.ok === false) {
        throw new Error(
          "Narudžba nije poslana. Pokušaj ponovno."
        );
      }

      spremiKosaricu([]);
      setUspjesno(true);
      setPrikaziObrazac(false);
      setPodaci(prazniPodaci);
      setPrivatnost(false);
    } catch (err) {
      setGreska(
        err.message ||
          "Došlo je do pogreške pri slanju narudžbe."
      );
    } finally {
      setSaljem(false);
    }
  }

  if (uspjesno) {
    return (
      <main className="container py-5">
        <StrelicaPovratak />

        <div className="kosarica-prazna">
          <h1 className="kosarica-naslov">
            Hvala na narudžbi! ♡
          </h1>

          <p>
            Tvoja narudžba je uspješno poslana.
          </p>

          <p>
            Uskoro ćemo ti se javiti s
            informacijama o daljnjim koracima.
          </p>

          <Link
            to="/paketi"
            className="kosarica-gumb"
          >
            Pogledaj naše poklon-pakete
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="container py-5">
      <StrelicaPovratak />

      <h1 className="kosarica-naslov">
        Moja košarica ♡
      </h1>

      {stavke.length === 0 ? (
        <div className="kosarica-prazna">
          <p>
            Tvoja košarica još je prazna. ♡
          </p>

          <Link
            to="/paketi"
            className="kosarica-gumb"
          >
            Pogledaj poklon-pakete
          </Link>
        </div>
      ) : (
        <>
          <div className="kosarica-stavke">
            {stavke.map((stavka) => (
              <div
                className="kosarica-stavka"
                key={`${stavka.id}-${stavka.odabirBebe}-${stavka.odabirOpcije ?? ""}`}
              >
                {stavka.slika && (
                  <img
                    src={stavka.slika}
                    alt=""
                    className="kosarica-slika"
                  />
                )}

                <div className="kosarica-podaci">
                  <h2>
                    {String(stavka.naziv || "")
                      .replace(/<[^>]*>/g, "")}
                  </h2>

                  {Array.isArray(
                    stavka.odabraneOpcije
                  ) &&
                  stavka.odabraneOpcije.length > 0 ? (
                    stavka.odabraneOpcije.map(
                      (opcija) => (
                        <p key={opcija.grupa}>
                          Odabrano: {opcija.naziv}
                        </p>
                      )
                    )
                  ) : (
                    stavka.nazivOpcije && (
                      <p>
                        Odabrano:{" "}
                        {stavka.nazivOpcije}
                      </p>
                    )
                  )}

                  {stavka.odabirBebe && (
                    <p>
                      Varijanta:{" "}
                      {stavka.odabirBebe ===
                      "djevojcica"
                        ? "Za djevojčicu"
                        : stavka.odabirBebe ===
                          "djecak"
                        ? "Za dječaka"
                        : "Neutralno"}
                    </p>
                  )}

                  <p>
                    Cijena: {stavka.cijena}
                  </p>

                  <label>
                    Količina:{" "}
                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={stavka.kolicina}
                      disabled={saljem}
                      onChange={(e) =>
                        promijeniKolicinu(
                          stavka.id,
                          stavka.odabirBebe,
                          stavka.odabirOpcije,
                          e.target.value
                        )
                      }
                    />
                  </label>

                  <button
                    type="button"
                    className="kosarica-ukloni"
                    disabled={saljem}
                    onClick={() =>
                      ukloniStavku(
                        stavka.id,
                        stavka.odabirBebe,
                        stavka.odabirOpcije
                      )
                    }
                  >
                    Ukloni ♡
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Učitavanje javnih postavki */}

          {ucitavanjePostavki && (
            <p className="kosarica-napomena mt-4">
              🌷 Učitavamo postavke dostave...
            </p>
          )}

          {greskaPostavki && (
            <div className="alert alert-warning mt-4">
              <p>{greskaPostavki}</p>

              <p>
                Naručivanje će biti dostupno nakon
                uspješnog učitavanja postavki.
              </p>

              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() =>
                  setPonovniPokusaj(
                    (prethodni) => prethodni + 1
                  )
                }
              >
                Pokušaj ponovno ♡
              </button>
            </div>
          )}

          {/* Dinamički sažetak košarice */}

          <div style={stilSazetka}>
            <h2
              className="paket-detalji-podnaslov mb-4"
            >
              Sažetak tvoje narudžbe ♡
            </h2>

            <div style={stilReda}>
              <span>Vrijednost proizvoda</span>

              <strong>
                {imaNeispravnihCijena
                  ? "Potrebna provjera"
                  : formatCijene(meduzbroj)}
              </strong>
            </div>

            <div style={stilReda}>
              <span>Dostava</span>

              <strong>
                {!postavke || imaNeispravnihCijena
                  ? "—"
                  : dostavaCent === 0
                  ? "Besplatna ♡"
                  : formatCijene(dostava)}
              </strong>
            </div>

            {/* Traka besplatne dostave */}

            {postavke && !imaNeispravnihCijena && (
              <div className="mt-4 mb-4">
                <div
                  style={{
                    height: "10px",
                    backgroundColor: "#ead6c8",
                    borderRadius: "20px",
                    overflow: "hidden",
                  }}
                  role="progressbar"
                  aria-label="Napredak do besplatne dostave"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(napredak)}
                >
                  <div
                    style={{
                      width: `${napredak}%`,
                      height: "100%",
                      backgroundColor: "#9ca58b",
                      borderRadius: "20px",
                      transition: "width 0.4s ease",
                    }}
                  />
                </div>

                <p
                  className="text-center mt-3 mb-0"
                  style={{
                    fontSize: "0.95rem",
                    color: "#79563f",
                  }}
                >
                  {dostavaCent === 0
                    ? "🎁 Ostvarena je besplatna dostava! ♡"
                    : `Još samo ${formatCijene(
                        doBesplatneDostave
                      )} do besplatne dostave! ♡`}
                </p>
              </div>
            )}

            <hr />

            <div className="kosarica-ukupno">
              <span>Ukupno:</span>

              <strong>
                {imaNeispravnihCijena
                  ? "Potrebna provjera cijene"
                  : !postavke
                  ? "—"
                  : formatCijene(ukupno)}
              </strong>
            </div>

            {/* Obavijest kupcima iz WordPressa */}

            {postavke?.obavijest_kupcima && (
              <div
                className="mt-4"
                style={{
                  backgroundColor: "#f5e6df",
                  borderRadius: "16px",
                  padding: "18px",
                  textAlign: "center",
                  whiteSpace: "pre-line",
                  lineHeight: "1.7",
                }}
              >
                💌 {postavke.obavijest_kupcima}
              </div>
            )}
          </div>

          {/* Status naručivanja */}

          {postavke &&
            !postavke.narucivanje_aktivno && (
              <div
                className="mt-4 text-center"
                style={{
                  backgroundColor: "#f5e6df",
                  color: "#79563f",
                  borderRadius: "20px",
                  padding: "24px",
                }}
              >
                <h3>
                  🌷 Mala pauza u našem Malom svijetu
                </h3>

                <p className="mb-0">
                  Naručivanje je trenutačno pauzirano.
                  Hvala ti na strpljenju i razumijevanju.
                  Vidimo se uskoro! ♡
                </p>
              </div>
            )}

          {imaNeispravnihCijena && (
            <p className="kosarica-napomena">
              Jedan od paketa ima neispravnu cijenu
              ili količinu. Ukloni staru stavku i
              ponovno dodaj paket.
            </p>
          )}

          {!prikaziObrazac ? (
            <div className="text-center mt-4">
              <button
                type="button"
                className="kosarica-gumb"
                disabled={!narucivanjeDopusteno}
                style={{
                  opacity: narucivanjeDopusteno
                    ? 1
                    : 0.5,
                  cursor: narucivanjeDopusteno
                    ? "pointer"
                    : "not-allowed",
                }}
                onClick={() => {
                  setGreska("");
                  setPrikaziObrazac(true);
                }}
              >
                Dovrši narudžbu ♡
              </button>
            </div>
          ) : (
            <div className="mt-5">
              <h2 className="paket-detalji-podnaslov">
                Podaci za narudžbu ♡
              </h2>

              <p className="text-muted">
                Polja označena zvjezdicom
                obavezna su.
              </p>

              <form
                onSubmit={posaljiNarudzbu}
                className="row g-3"
              >
                <div className="col-12">
                  <label
                    htmlFor="narudzba-ime"
                    className="form-label"
                  >
                    Ime i prezime *
                  </label>

                  <input
                    id="narudzba-ime"
                    className="form-control"
                    type="text"
                    required
                    maxLength="120"
                    autoComplete="name"
                    value={podaci.ime}
                    disabled={saljem}
                    onChange={(e) =>
                      promijeniPodatak(
                        "ime",
                        e.target.value
                      )
                    }
                  />
                </div>

                <div className="col-md-6">
                  <label
                    htmlFor="narudzba-email"
                    className="form-label"
                  >
                    E-mail *
                  </label>

                  <input
                    id="narudzba-email"
                    className="form-control"
                    type="email"
                    required
                    autoComplete="email"
                    value={podaci.email}
                    disabled={saljem}
                    onChange={(e) =>
                      promijeniPodatak(
                        "email",
                        e.target.value
                      )
                    }
                  />
                </div>

                <div className="col-md-6">
                  <label
                    htmlFor="narudzba-telefon"
                    className="form-label"
                  >
                    Broj telefona *
                  </label>

                  <input
                    id="narudzba-telefon"
                    className="form-control"
                    type="tel"
                    required
                    maxLength="30"
                    autoComplete="tel"
                    value={podaci.telefon}
                    disabled={saljem}
                    onChange={(e) =>
                      promijeniPodatak(
                        "telefon",
                        e.target.value
                      )
                    }
                  />
                </div>

                <div className="col-12">
                  <label
                    htmlFor="narudzba-adresa"
                    className="form-label"
                  >
                    Ulica i kućni broj *
                  </label>

                  <input
                    id="narudzba-adresa"
                    className="form-control"
                    type="text"
                    required
                    autoComplete="street-address"
                    value={podaci.adresa}
                    disabled={saljem}
                    onChange={(e) =>
                      promijeniPodatak(
                        "adresa",
                        e.target.value
                      )
                    }
                  />
                </div>

                <div className="col-md-4">
                  <label
                    htmlFor="narudzba-postanski"
                    className="form-label"
                  >
                    Poštanski broj *
                  </label>

                  <input
                    id="narudzba-postanski"
                    className="form-control"
                    type="text"
                    required
                    maxLength="12"
                    autoComplete="postal-code"
                    value={podaci.postanskiBroj}
                    disabled={saljem}
                    onChange={(e) =>
                      promijeniPodatak(
                        "postanskiBroj",
                        e.target.value
                      )
                    }
                  />
                </div>

                <div className="col-md-8">
                  <label
                    htmlFor="narudzba-grad"
                    className="form-label"
                  >
                    Grad *
                  </label>

                  <input
                    id="narudzba-grad"
                    className="form-control"
                    type="text"
                    required
                    autoComplete="address-level2"
                    value={podaci.grad}
                    disabled={saljem}
                    onChange={(e) =>
                      promijeniPodatak(
                        "grad",
                        e.target.value
                      )
                    }
                  />
                </div>

                <div className="col-12">
                  <label
                    htmlFor="narudzba-poruka"
                    className="form-label"
                  >
                    Osobna poruka uz poklon ♡
                  </label>

                  <textarea
                    id="narudzba-poruka"
                    className="form-control"
                    rows="4"
                    maxLength="1000"
                    placeholder="Napiši poruku koju želiš priložiti poklonu..."
                    value={podaci.poruka}
                    disabled={saljem}
                    onChange={(e) =>
                      promijeniPodatak(
                        "poruka",
                        e.target.value
                      )
                    }
                  />
                </div>

                <div className="col-12">
                  <label>
                    <input
                      type="checkbox"
                      required
                      checked={privatnost}
                      disabled={saljem}
                      onChange={(e) =>
                        setPrivatnost(
                          e.target.checked
                        )
                      }
                    />{" "}
                    Prihvaćam{" "}
                    <Link to="/pravila-privatnosti">
                      politiku privatnosti
                    </Link>
                    . *
                  </label>
                </div>

                {greska && (
                  <div
                    className="col-12 text-danger"
                    role="alert"
                  >
                    {greska}
                  </div>
                )}

                <div className="col-12 d-flex flex-wrap gap-3">
                  <button
                    type="submit"
                    className="kosarica-gumb"
                    disabled={
                      saljem ||
                      !narucivanjeDopusteno
                    }
                    style={{
                      opacity:
                        saljem || !narucivanjeDopusteno
                          ? 0.5
                          : 1,
                    }}
                  >
                    {saljem
                      ? "Šaljem narudžbu..."
                      : "Pošalji narudžbu ♡"}
                  </button>

                  <button
                    type="button"
                    className="kosarica-gumb-natrag"
                    disabled={saljem}
                    onClick={() => {
                      setPrikaziObrazac(false);
                      setGreska("");
                    }}
                  >
                    ← Natrag na košaricu ♡
                  </button>
                </div>
              </form>
            </div>
          )}

          <p className="kosarica-napomena mt-4">
            Online plaćanje nije omogućeno.
            Nakon slanja narudžbe javit ćemo
            ti se s informacijama o dostavi
            i plaćanju.
          </p>
        </>
      )}
    </main>
  );
}

export default Kosarica;