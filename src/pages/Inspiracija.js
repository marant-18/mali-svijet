
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import WpImage from "../components/WpImage";
import "./Inspiracija.css";

const WP_API =
  "https://front6.edukacija.online/backend/wp-json/wp/v2";

function Inspiracija() {
  const [clanci, setClanci] = useState([]);
  const [loading, setLoading] = useState(true);
  const [greska, setGreska] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function dohvatiClanke() {
      try {
        // Prvo pronalazimo kategoriju Mali svijet.
        const odgovorKategorije = await fetch(
          `${WP_API}/categories?slug=mali-svijet`,
          { signal: controller.signal }
        );

        if (!odgovorKategorije.ok) {
          throw new Error(
            "Nije moguće dohvatiti kategoriju."
          );
        }

        const kategorije =
          await odgovorKategorije.json();

        if (kategorije.length === 0) {
          throw new Error(
            "Kategorija Mali svijet nije pronađena."
          );
        }

        const kategorijaId = kategorije[0].id;

        // Zatim dohvaćamo samo objave te kategorije.
        const odgovorClanci = await fetch(
          `${WP_API}/posts?categories=${kategorijaId}&_embed=wp:featuredmedia&per_page=12&orderby=date&order=desc`,
          { signal: controller.signal }
        );

        if (!odgovorClanci.ok) {
          throw new Error(
            "Članci se trenutačno ne mogu učitati."
          );
        }

        const podaci = await odgovorClanci.json();

        if (!controller.signal.aborted) {
          setClanci(podaci);
        }
      } catch (error) {
        if (error.name !== "AbortError") {
          setGreska(error.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    dohvatiClanke();

    return () => controller.abort();
  }, []);

  function formatirajDatum(datum) {
    return new Intl.DateTimeFormat("hr-HR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date(datum));
  }

  return (
    <main
      className="py-5"
      style={{
        backgroundColor: "#fbf5ef",
        minHeight: "70vh",
      }}
    >
      <div className="container">
        <div className="text-center mb-5">
          <p
            style={{
              color: "#b88f7c",
              letterSpacing: "3px",
            }}
          >
            MALI SVIJET
          </p>

          <h1
            style={{
              color: "#79563f",
              fontFamily: "Georgia, serif",
            }}
          >
            Inspiracija za najljepše trenutke
          </h1>

          <p
            className="mt-4 mx-auto"
            style={{ maxWidth: "600px" }}
          >
            Dobro došli u naš mali kutak inspiracije.
            Ovdje dijelimo nježne priče, korisne savjete
            i male ideje za velike trenutke u životu
            mama i njihovih mališana. ♡
          </p>
        </div>

        {loading && (
          <p className="text-center">
            Učitavamo nježne priče... ♡
          </p>
        )}

        {greska && (
          <p className="text-center text-danger">
            {greska}
          </p>
        )}

        {!loading && !greska && clanci.length === 0 && (
          <p className="text-center">
            Naše prve priče uskoro stižu. ♡
          </p>
        )}

        {!loading && !greska && clanci.length > 0 && (
          <div className="row g-4">
            {clanci.map((clanak) => (
              <div
                className="col-md-6 col-lg-4"
                key={clanak.id}
              >
                <article
                  className="h-100 overflow-hidden"
                  style={{
                    backgroundColor: "#fff",
                    borderRadius: "18px",
                    boxShadow:
                      "0 4px 18px rgba(121, 86, 63, 0.08)",
                  }}
                >
                  <div
                    style={{
                      height: "230px",
                      overflow: "hidden",
                    }}
                  >
                    <WpImage post={clanak} />
                  </div>

                  <div className="p-4">
                    <p
                      style={{
                        color: "#b88f7c",
                        fontSize: "14px",
                      }}
                    >
                      {formatirajDatum(clanak.date)}
                    </p>

                    <h2
                      style={{
                        color: "#79563f",
                        fontFamily: "Georgia, serif",
                        fontSize: "23px",
                      }}
                      dangerouslySetInnerHTML={{
                        __html: clanak.title.rendered,
                      }}
                    />

                    <div
                      style={{
                        color: "#6f625b",
                        fontSize: "15px",
                      }}
                      dangerouslySetInnerHTML={{
                        __html: clanak.excerpt.rendered,
                      }}
                    />

                    <Link
  to={`/inspiracija/${clanak.slug}`}
  className="inspiracija-gumb"
>
  Pročitaj više ♡
</Link>
                  </div>
                </article>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

export default Inspiracija;
