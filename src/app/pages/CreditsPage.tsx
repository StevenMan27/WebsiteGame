import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { loadCredits, licenseRows, type CreditsData } from '../../lib/credits';

function UnsplashList({ data }: { data: CreditsData }) {
  return (
    <section className="credits-block">
      <h2 className="credits-heading">Foto Unsplash</h2>
      <p className="credits-note">
        Semua foto dipakai lewat hotlink resmi Unsplash. Klik nama fotografer untuk membuka profil mereka. Unduhan
        dicatat ke Unsplash sesuai ketentuan API.
      </p>
      <ul className="credits-list">
        {data.unsplashGames.map((game) => (
          <li key={game.slug} className="credits-row">
            <Link to={`/g/${game.slug}`} className="credits-game">
              {game.name}
            </Link>
            <ul className="credits-shots">
              {game.images.map((image) => (
                <li key={`${game.slug}-${image.slot}`}>
                  <a href={image.credit.profile} target="_blank" rel="noopener noreferrer">
                    {image.credit.name}
                  </a>
                  <span className="credits-meta"> {image.alt}</span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  );
}

function CommonsList({ data }: { data: CreditsData }) {
  return (
    <section className="credits-block">
      <h2 className="credits-heading">Wikimedia Commons dan NASA</h2>
      <p className="credits-note">
        Gambar ini disimpan sendiri sebagai WebP. Lisensinya CC0, domain publik, CC BY, atau CC BY-SA. Tidak ada
        karya berlisensi NC atau ND.
      </p>
      <ul className="credits-list">
        {data.commonsGames.map((game) => (
          <li key={game.slug} className="credits-row">
            <Link to={`/g/${game.slug}`} className="credits-game">
              {game.name}
            </Link>
            <ul className="credits-shots">
              {game.files.map((file) => (
                <li key={file.slot}>
                  {file.page ? (
                    <a href={file.page} target="_blank" rel="noopener noreferrer">
                      {file.title}
                    </a>
                  ) : (
                    <span>{file.title}</span>
                  )}
                  <span className="credits-meta">
                    {' '}
                    {file.artist}, {file.license}
                  </span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  );
}

function LicenseList({ data }: { data: CreditsData }) {
  const rows = licenseRows(data.summary);
  return (
    <section className="credits-block">
      <h2 className="credits-heading">Ringkasan lisensi</h2>
      <dl className="credits-licenses">
        <div>
          <dt>Foto Unsplash</dt>
          <dd>
            {data.summary.unsplashImages} foto oleh {data.summary.unsplashPhotographers} fotografer
          </dd>
        </div>
        <div>
          <dt>Berkas Commons dan NASA</dt>
          <dd>{data.summary.commonsFiles} berkas</dd>
        </div>
        {rows.map((row) => (
          <div key={row.license}>
            <dt>{row.license}</dt>
            <dd>{row.count} berkas</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function CreditsPage() {
  const [data, setData] = useState<CreditsData | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    void loadCredits().then((value) => {
      if (!alive) return;
      if (value) setData(value);
      else setFailed(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <div className="page credits">
      <header className="credits-header">
        <p className="eyebrow">Tentang Fragmen</p>
        <h1 className="credits-title">Kredit</h1>
        <p className="credits-lede">
          Setiap foto dan gambar di sini berasal dari sumber yang mengizinkan pemakaian ulang. Nama pembuat dan
          lisensi selalu tercantum.
        </p>
      </header>

      {failed ? (
        <p className="credits-note">Daftar kredit belum bisa dimuat. Coba muat ulang halaman ini.</p>
      ) : null}

      {data ? (
        <>
          <LicenseList data={data} />
          <UnsplashList data={data} />
          <CommonsList data={data} />
        </>
      ) : null}

      <Link to="/tentang" className="btn btn-ghost credits-back">
        <ArrowLeft size={20} aria-hidden="true" />
        Tentang Fragmen
      </Link>
    </div>
  );
}
