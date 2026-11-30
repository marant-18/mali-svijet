
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { Swiper, SwiperSlide } from "swiper/react";
import {
  Navigation,
  Pagination,
  A11y,
} from "swiper/modules";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

import "./SwiperPaketi.css";

const API_URL =
  "https://front6.edukacija.online/backend/wp-json/wp/v2/paket";

function SwiperPaketi() {
  const [paketi, setPaketi] = useState([]);
  const [loading, setLoading] = useState(true);
  const [greska, setGreska] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function dohvatiPakete() {
      try {
        const response = await fetch(
          `${API_URL}?_embed=wp:featuredmedia&per_page=100`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error(
            "Poklon-paketi trenutačno nisu dostupni."
          );
        }

        const podaci = await response.json();

        if (!controller.signal.aborted) {
          setPaketi(
            Array.isArray(podaci) ? podaci : []
          );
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

    dohvatiPakete();

    return () => controller.abort();
  }, []);

 return (
  <>
    <svg
      width="0"
      height="0"
      aria-hidden="true"
      focusable="false"
      style={{ position: "absolute" }}
    >
      <defs>
        <clipPath
          id="mali-svijet-oblak"
          clipPathUnits="objectBoundingBox"
        >
          <path
            d="
              M 0.18 0.30
              C 0.18 0.16, 0.30 0.10, 0.39 0.17
              C 0.45 0.02, 0.65 0.02, 0.71 0.17
              C 0.83 0.12, 0.93 0.23, 0.90 0.35
              C 1.03 0.43, 1.01 0.66, 0.88 0.72
              C 0.85 0.89, 0.69 0.94, 0.58 0.84
              C 0.49 0.98, 0.33 0.94, 0.27 0.83
              C 0.11 0.89, 0.01 0.76, 0.05 0.62
              C -0.02 0.49, 0.05 0.33, 0.18 0.30
              Z
            "
          />
        </clipPath>
      </defs>
    </svg>

    <section className="swiper-paketi-sekcija">
      <div className="container">

        {/* NASLOV SEKCIJE */}
        <div className="swiper-paketi-uvod">
          <p className="home-label">
            ODABRANO S LJUBAVLJU
          </p>

          <h2>
            Poklon-paketi koje volimo
          </h2>

          <div
            className="swiper-paketi-srce"
            aria-hidden="true"
          >
            <svg
              viewBox="0 0 420 76"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M25 51 C78 31 117 49 159 53 C181 55 199 51 210 43 C196 36 194 22 201 18 C207 14 213 22 215 28 C220 17 230 15 235 22 C244 35 223 46 210 43 C224 53 241 55 261 53 C303 49 342 31 395 51" />
            </svg>
          </div>

          <p className="swiper-paketi-opis">
            Mali znakovi pažnje za velike
            životne trenutke. Pronađi poklon
            koji će nekome uljepšati dan.
          </p>
        </div>

        {loading && (
          <p className="text-center">
            Pripremamo naše poklone... ♡
          </p>
        )}

        {greska && (
          <p className="text-center">
            {greska}
          </p>
        )}

        {!loading &&
          !greska &&
          paketi.length === 0 && (
            <p className="text-center">
              Naši poklon-paketi uskoro stižu. ♡
            </p>
          )}

        {!loading &&
          !greska &&
          paketi.length > 0 && (
            <Swiper
              modules={[
                Navigation,
                Pagination,
                A11y,
              ]}
              navigation
              pagination={{
                clickable: true,
              }}
              spaceBetween={24}
              slidesPerView={1}
              watchOverflow
              breakpoints={{
                576: {
                  slidesPerView: 2,
                  spaceBetween: 20,
                },
                992: {
                  slidesPerView: 3,
                  spaceBetween: 24,
                },
              }}
              className="swiper-paketi"
            >
              {paketi.map((paket) => {
                const slika =
                  paket._embedded?.[
                    "wp:featuredmedia"
                  ]?.[0]?.source_url;

                const naziv =
                  paket.title?.rendered
                    ?.replace(/<[^>]*>/g, "") ||
                  "Poklon-paket";

                return (
                  <SwiperSlide key={paket.id}>
                    <article className="swiper-paket-kartica">

                      {/* FOTOGRAFIJA */}
                      <Link
                        to={`/paketi/${paket.slug}`}
                        className="swiper-paket-slika-link"
                        aria-label={`Pogledaj paket ${naziv}`}
                      >
                        {slika ? (
                          <img
                            src={slika}
                            alt={naziv}
                            className="swiper-paket-slika"
                            loading="lazy"
                          />
                        ) : (
                          <div className="swiper-paket-bez-slike">
                            ♡
                          </div>
                        )}
                      </Link>

                      {/* SADRŽAJ KARTICE */}
                      <div className="swiper-paket-sadrzaj">
                        <span
                          className="swiper-paket-mala-oznaka"
                          aria-hidden="true"
                        >
                          ✿
                        </span>

                        <h3
                          dangerouslySetInnerHTML={{
                            __html:
                              paket.title?.rendered ||
                              "",
                          }}
                        />

                        {paket.acf?.cijena && (
                          <p className="swiper-paket-cijena">
                            {paket.acf.cijena}
                          </p>
                        )}

                        <Link
                          to={`/paketi/${paket.slug}`}
                          className="swiper-paket-gumb"
                        >
                          Pogledaj paket ♡
                        </Link>
                      </div>
                    </article>
                  </SwiperSlide>
                );
              })}
            </Swiper>
          )}

        <div className="swiper-paketi-svi">
          <Link
            to="/paketi"
            className="home-btn"
          >
            Istraži sve poklon-pakete
          </Link>
        </div>

      </div>
        </section>
  </>
  );
}
export default SwiperPaketi;
