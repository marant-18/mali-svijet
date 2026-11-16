
import { useState } from "react";
import { Link } from "react-router-dom";
import StrelicaPovratak from "../components/StrelicaPovratak";
import "./Kosarica.css";

const FORMSPREE_URL =
  "https://formspree.io/f/mwlolqvw";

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

    broj = Number(cijeliDio + "." + decimalniDio);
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
      cijenaUBroj(stavka.cijena) === null
  );

  const ukupno = stavke.reduce(
    (zbroj, stavka) => {
      const cijena = cijenaUBroj(stavka.cijena);

      if (cijena === null) return zbroj;

      return (
        zbroj +
        cijena * stavka.kolicina
      );
    },
    0
  );

  async function posaljiNarudzbu(e) {
    e.preventDefault();

    if (
      saljem ||
      stavke.length === 0 ||
      imaNeispravnihCijena
    ) {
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
      ukupna_cijena: formatCijene(ukupno),
      privatnost_prihvacena: "Da",
    };

    try {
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
                  <h2
                    dangerouslySetInnerHTML={{
                      __html: stavka.naziv,
                    }}
                  />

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

          <div className="kosarica-ukupno">
            <span>Ukupno:</span>

            <strong>
              {imaNeispravnihCijena
                ? "Potrebna provjera cijene"
                : formatCijene(ukupno)}
            </strong>
          </div>

          {imaNeispravnihCijena && (
            <p className="kosarica-napomena">
              Jedan od paketa ima neodređenu
              cijenu. Ukloni staru stavku i
              ponovno dodaj paket.
            </p>
          )}

          {!prikaziObrazac ? (
            <div className="text-center mt-4">
              <button
                type="button"
                className="kosarica-gumb"
                disabled={imaNeispravnihCijena}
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
                      imaNeispravnihCijena
                    }
                  >
                    {saljem
                      ? "Šaljem narudžbu..."
                      : "Pošalji narudžbu ♡"}
                  </button>

                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    disabled={saljem}
                    onClick={() => {
                      setPrikaziObrazac(false);
                      setGreska("");
                    }}
                  >
                    Natrag na košaricu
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
