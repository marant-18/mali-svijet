
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import WpImage from "../components/WpImage";
import "./PaketDetalji.css";

const API_URL =
  "https://front6.edukacija.online/backend/wp-json/wp/v2/paket";

// Svi dogovoreni odabiri za poklon-pakete
const OPCIJE_PAKETA = {
  "mala-oaza": {
    cijene: {
      dnevnik: 119,
      tretman: 139,
      masaza: 159,
    },
    grupe: [
      {
        id: "poklon",
        pitanje: "Odaberi sadržaj poklona za mamu ♡",
        opcije: [
          {
            vrijednost: "dnevnik",
            naziv: "Dnevnik za mamine misli i uspomene",
          },
          {
            vrijednost: "tretman",
            naziv: "Vaučer za tretman lica",
          },
          {
            vrijednost: "masaza",
            naziv: "Vaučer za masažu",
          },
        ],
      },
    ],
  },

  "ljubav-u-dvoje": {
    cijena: 129.9,
    grupe: [
      {
        id: "maliPoklon",
        pitanje: "Odaberi mali znak pažnje za mamu ♡",
        opcije: [
          {
            vrijednost: "carape",
            naziv: "Mekane čarape",
          },
          {
            vrijednost: "traka",
            naziv: "Mekana traka za kosu",
          },
        ],
      },
      {
        id: "uspomena",
        pitanje: "Odaberi poseban poklon za mamu ♡",
        opcije: [
          {
            vrijednost: "salica",
            naziv: "Šalica",
          },
          {
            vrijednost: "dnevnik",
            naziv: "Dnevnik uspomena",
          },
        ],
      },
    ],
  },

  "mama-i-beba": {
    cijena: 129,
    grupe: [
      {
        id: "poklon",
        pitanje: "Odaberi poklon za mamu ♡",
        opcije: [
          {
            vrijednost: "salica",
            naziv: "Šalica",
          },
          {
            vrijednost: "dnevnik",
            naziv: "Mali dnevnik",
          },
        ],
      },
    ],
  },

  "prvi-zagrljaj": {
    cijena: 49.9,
    grupe: [
      {
        id: "igracka",
        pitanje: "Odaberi poklon za bebu ♡",
        opcije: [
          {
            vrijednost: "grickalica",
            naziv: "Grickalica",
          },
          {
            vrijednost: "zvecka",
            naziv: "Zvečka",
          },
        ],
      },
    ],
  },
};

function pocetniOdabiri(konfiguracija) {
  const rezultat = {};

  konfiguracija?.grupe.forEach((grupa) => {
    rezultat[grupa.id] = grupa.opcije[0].vrijednost;
  });

  return rezultat;
}

function formatCijene(iznos) {
  return (
    new Intl.NumberFormat("hr-HR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(iznos) + " Eur"
  );
}

function PaketDetalji() {
  const { slug } = useParams();

  const [paket, setPaket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [kolicina, setKolicina] = useState(1);
  const [odabirBebe, setOdabirBebe] =
    useState("neutralno");
  const [odabiri, setOdabiri] = useState({});

  useEffect(() => {
    const controller = new AbortController();

    async function dohvatiPaket() {
      setLoading(true);
      setError("");
      setPaket(null);

      try {
        const url = new URL(API_URL);
        url.searchParams.set("slug", slug);
        url.searchParams.set(
          "_embed",
          "wp:featuredmedia"
        );

        const response = await fetch(url.toString(), {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(
            "Nije moguće dohvatiti paket."
          );
        }

        const data = await response.json();

        if (!Array.isArray(data) || data.length === 0) {
          throw new Error("Paket nije pronađen.");
        }

        if (!controller.signal.aborted) {
          const noviPaket = data[0];

          setPaket(noviPaket);
          setKolicina(1);
          setOdabirBebe("neutralno");
          setOdabiri(
            pocetniOdabiri(
              OPCIJE_PAKETA[noviPaket.slug]
            )
          );
        }
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    dohvatiPaket();

    return () => controller.abort();
  }, [slug]);

  if (loading) {
    return (
      <p className="text-center py-5">
        Učitavanje paketa...
      </p>
    );
  }

  if (error) {
    return (
      <p className="text-center py-5">
        {error}
      </p>
    );
  }

  if (!paket) return null;

  const konfiguracija = OPCIJE_PAKETA[paket.slug];

  const prikaziOdabirBebe =
    paket["namjena-paketa"]?.some((id) =>
      [162, 164].includes(Number(id))
    ) ?? false;

  // Prikupljamo sve odabrane opcije i njihove nazive.
  const odabraneOpcije =
    konfiguracija?.grupe.map((grupa) => {
      const vrijednost =
        odabiri[grupa.id] ??
        grupa.opcije[0].vrijednost;

      const opcija = grupa.opcije.find(
        (stavka) =>
          stavka.vrijednost === vrijednost
      );

      return {
        grupa: grupa.id,
        vrijednost,
        naziv: opcija?.naziv || "",
      };
    }) || [];

  // Mala oaza ima različite cijene.
  // Ostali dogovoreni paketi imaju stalnu cijenu.
  let cijenaZaKosaricu =
    paket.acf?.cijena || "";

  if (paket.slug === "mala-oaza") {
    const odabir =
      odabraneOpcije[0]?.vrijednost || "dnevnik";

    cijenaZaKosaricu = formatCijene(
      konfiguracija.cijene[odabir]
    );
  } else if (
    konfiguracija &&
    typeof konfiguracija.cijena === "number"
  ) {
    cijenaZaKosaricu = formatCijene(
      konfiguracija.cijena
    );
  }

  // Različite kombinacije ostaju odvojene u košarici.
  const kljucOpcije = odabraneOpcije
    .map(
      (opcija) =>
        `${opcija.grupa}:${opcija.vrijednost}`
    )
    .join("|");

  function dodajUKosaricu() {
    let postojecaKosarica;

    try {
      const spremljeno = JSON.parse(
        localStorage.getItem(
          "maliSvijetKosarica"
        ) || "[]"
      );

      postojecaKosarica = Array.isArray(spremljeno)
        ? spremljeno
        : [];
    } catch {
      postojecaKosarica = [];
    }

    const novaStavka = {
      id: paket.id,
      naziv: paket.title?.rendered || "",
      cijena: cijenaZaKosaricu,
      slika:
        paket._embedded?.["wp:featuredmedia"]?.[0]
          ?.source_url || "",
      kolicina,
      odabirBebe: prikaziOdabirBebe
        ? odabirBebe
        : null,

      // Zadržavamo postojeće nazive polja
      // kako bi košarica ostala kompatibilna.
      odabirOpcije: kljucOpcije || null,
      nazivOpcije:
        odabraneOpcije
          .map((opcija) => opcija.naziv)
          .join(" + ") || null,

      odabraneOpcije,
    };

    const postojecaStavka =
      postojecaKosarica.find(
        (stavka) =>
          stavka.id === novaStavka.id &&
          stavka.odabirBebe ===
            novaStavka.odabirBebe &&
          (stavka.odabirOpcije ?? null) ===
            novaStavka.odabirOpcije
      );

    if (postojecaStavka) {
      postojecaStavka.kolicina += kolicina;
      postojecaStavka.cijena =
        novaStavka.cijena;
      postojecaStavka.nazivOpcije =
        novaStavka.nazivOpcije;
      postojecaStavka.odabraneOpcije =
        novaStavka.odabraneOpcije;
    } else {
      postojecaKosarica.push(novaStavka);
    }

    localStorage.setItem(
      "maliSvijetKosarica",
      JSON.stringify(postojecaKosarica)
    );

    window.dispatchEvent(
      new Event("kosaricaPromijenjena")
    );

    alert(
      "Poklon-paket je dodan u košaricu! ♡"
    );
  }

  return (
    <main className="container py-5">
      {/* Strelica za povratak */}
      <Link
        to="/paketi"
        className="paket-povratak"
        aria-label="Povratak na pakete"
        title="Povratak na pakete"
      >
        <span aria-hidden="true">←</span>
      </Link>

      <div className="row g-5 align-items-start paket-detalji">
        {/* Fotografija */}
        <div className="col-md-6 paket-detalji-slika">
          <WpImage post={paket} />
        </div>

        {/* Podaci o paketu */}
        <div className="col-md-6">
          <h1
            className="paket-detalji-naslov"
            dangerouslySetInnerHTML={{
              __html:
                paket.title?.rendered || "",
            }}
          />

          <h2 className="paket-detalji-podnaslov">
            Što se nalazi u paketu?
          </h2>

          <div
            className="paket-detalji-sadrzaj"
            dangerouslySetInnerHTML={{
              __html:
                paket.content?.rendered || "",
            }}
          />

          {/* Cijena */}
          <div className="paket-detalji-cijene">
            {!konfiguracija &&
              paket.acf?.sidrena_cijena && (
                <span className="paket-sidrena-cijena">
                  {paket.acf.sidrena_cijena}
                </span>
              )}

            {cijenaZaKosaricu && (
              <span className="paket-nova-cijena">
                {cijenaZaKosaricu}
              </span>
            )}
          </div>

          {/* Novi odabiri za pakete */}
          {konfiguracija?.grupe.map((grupa) => (
            <div
              className="paket-odabir-bebe"
              key={grupa.id}
            >
              <label
                htmlFor={`odabir-${grupa.id}`}
              >
                {grupa.pitanje}
              </label>

              <select
                id={`odabir-${grupa.id}`}
                value={
                  odabiri[grupa.id] ??
                  grupa.opcije[0].vrijednost
                }
                onChange={(e) =>
                  setOdabiri((prethodni) => ({
                    ...prethodni,
                    [grupa.id]: e.target.value,
                  }))
                }
              >
                {grupa.opcije.map((opcija) => (
                  <option
                    key={opcija.vrijednost}
                    value={opcija.vrijednost}
                  >
                    {opcija.naziv}
                    {paket.slug === "mala-oaza"
                      ? ` — ${formatCijene(
                          konfiguracija.cijene[
                            opcija.vrijednost
                          ]
                        )}`
                      : ""}
                  </option>
                ))}
              </select>
            </div>
          ))}

          {/* Postojeći odabir za bebu */}
          {prikaziOdabirBebe && (
            <div className="paket-odabir-bebe">
              <label htmlFor="odabir-bebe">
                Za koga pripremamo poklon? ♡
              </label>

              <select
                id="odabir-bebe"
                value={odabirBebe}
                onChange={(e) =>
                  setOdabirBebe(e.target.value)
                }
              >
                <option value="neutralno">
                  Neutralno 🤍
                </option>
                <option value="djevojcica">
                  Za djevojčicu 🎀
                </option>
                <option value="djecak">
                  Za dječaka 🧸
                </option>
              </select>
            </div>
          )}

          {/* Količina */}
          <div className="paket-detalji-kolicina">
            <label htmlFor="kolicina">
              Količina:
            </label>

            <input
              id="kolicina"
              type="number"
              min="1"
              step="1"
              value={kolicina}
              onChange={(e) =>
                setKolicina(
                  Math.max(
                    1,
                    Math.floor(
                      Number(e.target.value) || 1
                    )
                  )
                )
              }
            />
          </div>

          <button
            type="button"
            className="paket-detalji-kosarica"
            onClick={dodajUKosaricu}
          >
            Dodaj u košaricu ♡
          </button>

          <p className="mt-3 text-muted small">
            Tvoj odabrani poklon čuvamo u košarici. ♡
          </p>
        </div>
      </div>
    </main>
  );
}

export default PaketDetalji;
