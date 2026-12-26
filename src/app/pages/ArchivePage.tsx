import { GAMES } from '../../registry/gamesRegistry';
import { SoonPage } from '../../components/layout/SoonPage';

export function ArchivePage() {
  const ready = GAMES.filter((game) => game.load).length;
  return (
    <SoonPage title="Arsip">
      Tabel lengkap {GAMES.length} potongan dengan pencarian dan urutan akan dibangun di tahap integrasi. Saat ini{' '}
      {ready} dari {GAMES.length} permainan sudah bisa dimainkan dari Meja.
    </SoonPage>
  );
}
