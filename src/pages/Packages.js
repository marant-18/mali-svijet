import { useEffect, useState } from 'react';
import './Packages.css';

const API_URL =
  'https://front6.edukacija.online/backend/wp-json/wp/v2/paket?per_page=100&_embed';

function Packages() {
  const [packages, setPackages] = useState([]);
  const [filter, setFilter] = useState('svi');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(API_URL)
      .then((response) => {
        if (!response.ok) {
          throw new Error('Podatke trenutno nije moguće dohvatiti.');
        }
        return response.json();
      })
      .then((data) => {
        setPackages(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  const getPackageType = (item) => {
    const type = (item.acf?.vrsta_paketa || '').trim().toLowerCase();

    return type === 'premium' ? 'premium' : 'standard';
  };

  const filteredPackages = packages.filter((item) => {
    if (filter === 'svi') return true;
    return getPackageType(item) === filter;
  });

  const getImage = (item) => {
    return item._embedded?.['wp:featuredmedia']?.[0]?.source_url || null;
  };

  if (loading) {
    return (
      <div className="packages-message">
        Učitavam naše pakete...
      </div>
    );
  }

  if (error) {
    return (
      <div className="packages-message">
        {error}
      </div>
    );
  }

  return (
    <main className="packages-page">
      <section className="packages-heading">
        <p className="packages-eyebrow">MALI SVIJET</p>

        <h1>Naši poklon-paketi</h1>

        <p>
          Pažljivo odabrani pokloni za najljepše trenutke,
          male junake i njihove mame.
        </p>
      </section>

      <section className="packages-content">
        <div className="packages-filters">
          <button
            className={filter === 'svi' ? 'active' : ''}
            onClick={() => setFilter('svi')}
          >
            Svi paketi
          </button>

          <button
            className={filter === 'standard' ? 'active' : ''}
            onClick={() => setFilter('standard')}
          >
            Standard paketi
          </button>

          <button
            className={filter === 'premium' ? 'active' : ''}
            onClick={() => setFilter('premium')}
          >
            Premium paketi
          </button>
        </div>

        <div className="packages-grid">
          {filteredPackages.map((item) => {
            const type = getPackageType(item);
            const image = getImage(item);

            return (
              <article className="package-card" key={item.id}>
                <div className="package-image">
                  {image ? (
                    <img
                      src={image}
                      alt={item.title.rendered}
                    />
                  ) : (
                    <div className="package-image-placeholder">
                      <span>♡</span>
                      <p>Mali svijet</p>
                    </div>
                  )}

                  <span className={`package-badge ${type}`}>
                    {type === 'premium' ? 'Premium' : 'Standard'}
                  </span>
                </div>

                <div className="package-card-content">
                  <h2
                    dangerouslySetInnerHTML={{
                      __html: item.title.rendered,
                    }}
                  />

                  <div
                    className="package-description"
                    dangerouslySetInnerHTML={{
                      __html: item.content.rendered,
                    }}
                  />

                  <div className="package-card-footer">
                    <span className="package-price">
                      {item.acf?.cijena || 'Cijena na upit'}
                    </span>

                    <a
                      href={item.link}
                      target="_blank"
                      rel="noreferrer"
                      className="package-button"
                    >
                      Saznaj više
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {filteredPackages.length === 0 && (
          <p className="packages-message">
            Trenutno nema paketa u ovoj kategoriji.
          </p>
        )}
      </section>
    </main>
  );
}

export default Packages;