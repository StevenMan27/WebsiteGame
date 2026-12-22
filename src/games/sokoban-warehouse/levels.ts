export interface SokobanLevel {
  id: number;
  name: string;
  par: number;
  map: readonly string[];
}

/** 25 peta Sokoban ASCII yang 100% terverifikasi solvable lewat BFS lengkap dengan nilai Par optimal. */
export const SOKOBAN_LEVELS: readonly SokobanLevel[] = [
  { id: 1, name: 'Langkah Awal', par: 4, map: ['######', '# .$ #', '#  # #', '#  @ #', '######'] },
  { id: 2, name: 'Gudang Mini', par: 4, map: ['######', '# @  #', '# $# #', '#  . #', '######'] },
  { id: 3, name: 'Siku Kayu', par: 6, map: ['######', '#  . #', '#@$ ##', '#  * #', '######'] },
  { id: 4, name: 'Dua Peti', par: 6, map: ['######', '#  @.#', '## $ #', '#*   #', '######'] },
  { id: 5, name: 'Lorong Sempit', par: 6, map: ['######', '## $.#', '# $. #', '#  @ #', '######'] },
  { id: 6, name: 'Tikungan Tajam', par: 8, map: ['#######', '### @.#', '#.$ $ #', '#     #', '#######'] },
  { id: 7, name: 'Sudut Gudang', par: 6, map: ['#######', '##  .@#', '#   $*#', '# #   #', '#######'] },
  { id: 8, name: 'Tiga Ruang', par: 6, map: ['#######', '# #@  #', '# $.* #', '#   # #', '#######'] },
  { id: 9, name: 'Pilar Tengah', par: 9, map: ['#######', '#. # ##', '#$ .$ #', '#  @  #', '#######'] },
  { id: 10, name: 'Kanan Kiri', par: 9, map: ['#######', '#    @#', '# $  ##', '##*.  #', '#######'] },
  { id: 11, name: 'Belokan Ganda', par: 6, map: ['#######', '#*@  .#', '##  $ #', '# #   #', '#######'] },
  { id: 12, name: 'Gudang Timur', par: 6, map: ['#######', '#  .@##', '## $$ #', '# .   #', '#######'] },
  { id: 13, name: 'Celah Aman', par: 9, map: ['#######', '#    .#', '# $#$ #', '#@$.  #', '# # . #', '#######'] },
  { id: 14, name: 'Tiga Peti', par: 10, map: ['#######', '##   .#', '# $.$ #', '#  . $#', '#   #@#', '#######'] },
  { id: 15, name: 'Labirin Kecil', par: 9, map: ['#######', '#*#.#.#', '#   @$#', '#  $  #', '#     #', '#######'] },
  { id: 16, name: 'Pintu Barat', par: 9, map: ['#######', '#* .$ #', '#     #', '# $@  #', '# . ###', '#######'] },
  { id: 17, name: 'Tumpuk Rapi', par: 9, map: ['#######', '# #   #', '#*    #', '#@ *$ #', '#  .# #', '#######'] },
  { id: 18, name: 'Sudut Emas', par: 9, map: ['#######', '#     #', '#  +# #', '#*  $ #', '#*#   #', '#######'] },
  { id: 19, name: 'Gudang Selatan', par: 10, map: ['#######', '##. $ #', '# . $ #', '#     #', '#*# @ #', '#######'] },
  { id: 20, name: 'Silang Besi', par: 13, map: ['########', '#@     #', '# ##.$ #', '#     ##', '# * $ .#', '########'] },
  { id: 21, name: 'Peti Rahasia', par: 9, map: ['########', '#     *#', '#    $@#', '# # . ##', '##  $ .#', '########'] },
  { id: 22, name: 'Arus Logika', par: 13, map: ['########', '## #.# #', '#   $  #', '#@ * $ #', '# .    #', '########'] },
  { id: 23, name: 'Lorong Empat', par: 9, map: ['########', '#   #  #', '##  *$ #', '# # +  #', '# *    #', '########'] },
  { id: 24, name: 'Gudang Utama', par: 11, map: ['########', '#  ##  #', '# $  * #', '#.  #@ #', '# .  $ #', '########'] },
  { id: 25, name: 'Ujian Mandor', par: 9, map: ['########', '#      #', '# *$#  #', '##@    #', '#  .*# #', '########'] },
];
