import { Link } from 'react-router-dom';
import { SoonPage } from '../../components/layout/SoonPage';

export function AboutPage() {
  return (
    <SoonPage title="Tentang Fragmen">
      Fragmen adalah koleksi kecil permainan dan eksperimen web yang dibuat oleh StevenMan27. Tidak ada iklan, tidak
      ada akun, tidak ada yang perlu diunduh. Lihat juga <Link to="/tentang/kredit">kredit aset</Link>.
    </SoonPage>
  );
}
