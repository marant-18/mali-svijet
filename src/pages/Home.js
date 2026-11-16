
import { Link } from "react-router-dom";
import SwiperPaketi from "../components/SwiperPaketi";
import "./Home.css";

function Home() {
  return (
    <main className="home-page">

      {/* UVODNA SEKCIJA */}
      <section className="home-welcome">
        <div className="container">
          <div className="home-hero-layout">

            {/* TEKST LIJEVO */}
            <div className="home-hero-text">
              <p className="home-label">
                DOBRO DOŠLI U
              </p>

              <h1 className="home-brand-title">
                Mali svijet
              </h1>

              <div
                className="home-heart-divider"
                aria-hidden="true"
              >
                <svg
                  viewBox="0 0 420 76"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M25 51 C78 31 117 49 159 53 C181 55 199 51 210 43 C196 36 194 22 201 18 C207 14 213 22 215 28 C220 17 230 15 235 22 C244 35 223 46 210 43 C224 53 241 55 261 53 C303 49 342 31 395 51" />
                </svg>
              </div>

              <p className="home-intro">
                Posebni poklon-paketi za bebe, mame
                i sve najljepše trenutke koje želimo
                zauvijek pamtiti.
              </p>
            </div>

            {/* FOTOGRAFIJA DESNO */}
            <div className="home-hero-image">
              <img
                src="/images/mali-svijet-konjic.png"
                alt="Drveni konjić i pleteni medvjedić"
              />
            </div>

          </div>
        </div>
      </section>

      {/* KATEGORIJE PAKETA */}
      <section className="home-categories">
        <div className="container">
          <div className="home-section-heading">
          </div>

          <div className="row g-4">

            <div className="col-md-6">
              <div className="home-category-card standard">
                <div className="home-category-icon">
                  ♡
                </div>

                <h3>Standard paketi</h3>

                <p>
                  Nježni, praktični i pažljivo
                  odabrani pokloni za bebe i mame.
                </p>

                <Link to="/paketi?vrsta=standard">
                  Pogledaj standard pakete
                </Link>
              </div>
            </div>

            <div className="col-md-6">
              <div className="home-category-card premium">
                <div className="home-category-icon">
                  ✿
                </div>

                <h3>Premium paketi</h3>

                <p>
                  Bogatiji poklon-paketi za posebne
                  trenutke koji zaslužuju nešto više.
                </p>

                <Link to="/paketi?vrsta=premium">
                  Pogledaj premium pakete
                </Link>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* SWIPER POKLON-PAKETA */}
      <SwiperPaketi />

      {/* POSEBNOST BRENDA */}
      <section className="home-story">
        <div className="container">
          <div className="home-story-content">

            <p className="home-label">
              NAŠA MALA ČAROLIJA
            </p>

            <h2>
              Poklon koji se otvara poput cvijeta
            </h2>

            <p>
              Na prvi pogled poklon-kutija,
              a otvaranjem nešto sasvim drugačije.
              Naše cvjetne kutije spajaju
              zanimljiv dizajn i pažljivo
              odabrane proizvode za najmlađe.
            </p>

            <p>
              Poklon u kojem je svaki detalj
              promišljen.
            </p>

            <Link
              to="/paketi?namjena=za-bebu&izvor=naslovnica"
              className="home-btn"
            >
              Otkrij cvjetne kutije
            </Link>

          </div>
        </div>
      </section>

      {/* ZA MAME */}
      <section className="home-moms">
        <div className="container">

          <div className="home-section-heading">
            <p>
              JER I MAMA ZASLUŽUJE PAŽNJU
            </p>

            <h2>
              Mali trenutak samo za mamu
            </h2>
          </div>

          <p>
            Uz poklone za najmlađe, u Malom
            svijetu posebno mjesto imaju i mame.
            Za njih smo pripremili pažljivo
            odabrane pakete koji su mali znak
            pažnje u velikom životnom trenutku.
          </p>

          <Link
            to="/paketi?namjena=za-mamu&izvor=naslovnica"
            className="home-btn"
          >
            Pogledaj poklone za mame
          </Link>

        </div>
      </section>

    </main>
  );
}

export default Home;
