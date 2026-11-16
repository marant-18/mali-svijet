
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import WpImage from "../components/WpImage";
import StrelicaPovratak from "../components/StrelicaPovratak";
import DatumObjave from "../components/DatumObjave";
import VrijemeObjave from "../components/VrijemeObjave";

import "./Inspiracija.css";

const WP_API =
  "https://front6.edukacija.online/backend/wp-json/wp/v2";

function InspiracijaDetalji() {
  const { slug } = useParams();

  const [clanak, setClanak] = useState(null);
  const [povezani, setPovezani] = useState([]);
  const [loading, setLoading] = useState(true);
  const [greska, setGreska] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function dohvatiClanak() {
      setLoading(true);
      setGreska("");
      setClanak(null);
      setPovezani([]);

      try {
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

        const kategorijaId = kategorije[0]?.id;

        if (!kategorijaId) {
          throw new Error(
            "Kategorija Mali svijet nije pronađena."
          );
        }

        const odgovorClanak = await fetch(
          `${WP_API}/posts?slug=${encodeURIComponent(
            slug
          )}&_embed=wp:featuredmedia`,
          { signal: controller.signal }
        );

        if (!odgovorClanak.ok) {
          throw new Error(
            "Članak nije moguće učitati."
          );
        }

        const podaci = await odgovorClanak.json();

        const pronadeni = podaci.find(
          (objava) =>
            objava.categories?.includes(kategorijaId)
        );

        if (!pronadeni) {
          throw new Error("Članak nije pronađen.");
        }

        if (!controller.signal.aborted) {
          setClanak(pronadeni);
        }

        const odgovorPovezani = await fetch(
          `${WP_API}/posts?categories=${kategorijaId}&exclude=${pronadeni.id}&per_page=3&_embed=wp:featuredmedia`,
          { signal: controller.signal }
        );

        if (odgovorPovezani.ok) {
          const povezaniPodaci =
            await odgovorPovezani.json();

          if (!controller.signal.aborted) {
            setPovezani(povezaniPodaci);
          }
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

    dohvatiClanak();

    return () => controller.abort();
  }, [slug]);

  if (loading) {
    return (
      <main className="inspiracija-stranica inspiracija-ukrasna-pozadina">
        <div className="container py-5 text-center">
          Učitavamo članak... ♡
        </div>
      </main>
    );
  }

  if (greska || !clanak) {
    return (
      <main className="inspiracija-stranica inspiracija-ukrasna-pozadina">
        <div className="container py-5">
          <StrelicaPovratak />

          <p className="text-center">
            {greska || "Članak nije pronađen."}
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="inspiracija-stranica inspiracija-ukrasna-pozadina">
      <div className="container py-5">
        <StrelicaPovratak />

        <article className="inspiracija-clanak">
          <p className="inspiracija-oznaka">
            MALI SVIJET
          </p>

          <h1
            className="inspiracija-clanak-naslov"
            dangerouslySetInnerHTML={{
              __html: clanak.title?.rendered || "",
            }}
          />

          {clanak.featured_media > 0 && (
            <div className="inspiracija-glavna-slika">
              <WpImage post={clanak} />
            </div>
          )}

          <div
            className="inspiracija-tekst"
            dangerouslySetInnerHTML={{
              __html: clanak.content?.rendered || "",
            }}
          />

          <div className="inspiracija-podaci-objave">
            <span>Objavljeno:</span>

            <DatumObjave datum={clanak.date} />

            <span>u</span>

            <VrijemeObjave datum={clanak.date} />
          </div>
        </article>

        {povezani.length > 0 && (
          <section className="inspiracija-povezani">
            <h2>Još malo inspiracije ♡</h2>

            <div className="row g-4">
              {povezani.map((objava) => (
                <div
                  className="col-md-6 col-lg-4"
                  key={objava.id}
                >
                  <article className="inspiracija-kartica">
                    {objava.featured_media > 0 && (
                      <div className="inspiracija-kartica-slika">
                        <WpImage post={objava} />
                      </div>
                    )}

                    <div className="inspiracija-kartica-sadrzaj">
                      <h3
                        dangerouslySetInnerHTML={{
                          __html:
                            objava.title?.rendered || "",
                        }}
                      />

                      <Link
                        to={`/inspiracija/${objava.slug}`}
                        className="inspiracija-gumb"
                      >
                        Pročitaj više ♡
                      </Link>
                    </div>
                  </article>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

export default InspiracijaDetalji;
