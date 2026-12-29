/* Sıralama algoritmaları: adım üreticileri ve kod metinleri.
   Her algoritma, dizinin bir kopyası üzerinde çalışır ve her adımı bir "kare" (frame) olarak kaydeder.
   Kare alanları:
     a    : o andaki dizi (kopya)
     L    : vurgulanacak kod satırlarının anahtarları
     m    : adımın Türkçe açıklaması
     h    : {indis: rol}  rol = c (karşılaştırılan), x (takas/yazma), p (pivot), k (en küçük / anahtar), i (konum)
     s    : yerine oturmuş (kesin sıralı) indisler
     c,w,y: karşılaştırma, takas, diziye yazma sayaçları (bu adımdan sonra)
     r    : etkin aralık [alt, üst] (dışı soluk gösterilir)
     hole : eklemeli sıralamada anahtarın çıkarıldığı boş yer
     key  : eklemeli sıralamada elde tutulan anahtar değer
     aux  : birleştirmeli sıralamada geçici diziler {L, R, i, j}
   Sayaç tanımları: karşılaştırma = iki dizi elemanının (ya da pivot/anahtarın) karşılaştırılması;
   takas = iki elemanın yer değiştirmesi (TMP ile, 7. hafta); diziye yazma = diziye yapılan her atama
   (bir takas 2 yazmadır). */
(function (root) {
  'use strict';

  function Rec(input) {
    const a = input.slice();
    const F = [];
    const S = new Set();
    const st = { c: 0, w: 0, y: 0 };
    function push(L, m, h, o) {
      o = o || {};
      F.push({
        a: a.slice(), L: L, m: m, h: h || {}, s: Array.from(S),
        c: st.c, w: st.w, y: st.y,
        r: o.r || null, hole: o.hole === undefined ? null : o.hole,
        key: o.key === undefined ? null : o.key, aux: o.aux || null
      });
    }
    function swap(i, j) { const t = a[i]; a[i] = a[j]; a[j] = t; st.w++; st.y += 2; }
    return { a, F, S, st, push, swap };
  }

  function done(R, n) {
    for (let i = 0; i < n; i++) R.S.add(i);
    R.push(['end'], 'Dizi sıralandı. Karşılaştırma: ' + R.st.c + ', takas: ' + R.st.w + ', diziye yazma: ' + R.st.y + '.', {});
  }

  /* ---------- Kabarcık (bubble) ---------- */
  function bubble(input) {
    const R = Rec(input), a = R.a, n = a.length;
    R.push(['start'], 'Başlangıç dizisi: ' + n + ' eleman. Komşu elemanlar karşılaştırılır; büyük olan sağa taşınır.');
    for (let i = 0; i < n - 1; i++) {
      R.push(['fi', 'f0'], 'Tur ' + (i + 1) + ' (i = ' + i + '): takasOldu = YANLIŞ.', {}, { r: [0, n - 1 - i] });
      let sw = false;
      for (let j = 0; j < n - 1 - i; j++) {
        R.st.c++;
        const gt = a[j] > a[j + 1];
        R.push(['fj', 'if'], 'j = ' + j + ': A[' + j + '] = ' + a[j] + ' > A[' + (j + 1) + '] = ' + a[j + 1] + ' mi? ' + (gt ? 'Evet.' : 'Hayır, yerlerinde kalırlar.'),
          { [j]: 'c', [j + 1]: 'c' }, { r: [0, n - 1 - i] });
        if (gt) {
          R.swap(j, j + 1); sw = true;
          R.push(['sw', 't1'], 'Takas: A[' + j + '] ile A[' + (j + 1) + '] yer değiştirdi. takasOldu = DOĞRU.',
            { [j]: 'x', [j + 1]: 'x' }, { r: [0, n - 1 - i] });
        }
      }
      R.S.add(n - 1 - i);
      if (!sw) {
        for (let k = 0; k < n; k++) R.S.add(k);
        R.push(['br'], 'Bu turda hiç takas olmadı: dizi zaten sıralı, döngüden çıkılır.', {});
        break;
      }
      R.push(['br'], 'Tur bitti: en büyük eleman A[' + (n - 1 - i) + '] konumuna yerleşti. Takas olduğu için devam.', { [n - 1 - i]: 'i' });
    }
    done(R, n);
    return R.F;
  }

  /* ---------- Seçmeli (selection) ---------- */
  function selection(input) {
    const R = Rec(input), a = R.a, n = a.length;
    R.push(['start'], 'Başlangıç dizisi: ' + n + ' eleman. Her turda sıralanmamış bölümün en küçüğü bulunur ve başa alınır.');
    for (let i = 0; i < n - 1; i++) {
      let mn = i;
      R.push(['fi', 'm0'], 'Tur ' + (i + 1) + ' (i = ' + i + '): şimdilik en küçük A[' + i + '] = ' + a[i] + ' kabul edilir.', { [i]: 'k' }, { r: [i, n - 1] });
      for (let j = i + 1; j < n; j++) {
        R.st.c++;
        const lt = a[j] < a[mn];
        R.push(['fj', 'if'], 'A[' + j + '] = ' + a[j] + ' < en küçük A[' + mn + '] = ' + a[mn] + ' mi? ' + (lt ? 'Evet.' : 'Hayır.'),
          { [i]: 'i', [mn]: 'k', [j]: 'c' }, { r: [i, n - 1] });
        if (lt) {
          mn = j;
          R.push(['m1'], 'Yeni en küçük: A[' + j + '] = ' + a[j] + ' (enk = ' + j + ').', { [i]: 'i', [mn]: 'k' }, { r: [i, n - 1] });
        }
      }
      if (mn !== i) {
        R.swap(i, mn);
        R.S.add(i);
        R.push(['ck', 'sw'], 'enk = ' + mn + ' ≠ i = ' + i + ': A[' + i + '] ile A[' + mn + '] takas edildi. A[' + i + '] artık yerinde.', { [i]: 'x', [mn]: 'x' }, { r: [i, n - 1] });
      } else {
        R.S.add(i);
        R.push(['ck'], 'enk = i: en küçük zaten başta, takas gerekmez. A[' + i + '] yerinde.', { [i]: 'i' }, { r: [i, n - 1] });
      }
    }
    done(R, n);
    return R.F;
  }

  /* ---------- Eklemeli (insertion) ---------- */
  function insertion(input) {
    const R = Rec(input), a = R.a, n = a.length;
    R.push(['start'], 'Başlangıç dizisi: ' + n + ' eleman. Soldaki bölüm sıralı tutulur; her yeni eleman bu bölümde yerine eklenir.', {}, { r: [0, 0] });
    for (let i = 1; i < n; i++) {
      const key = a[i];
      let j = i - 1;
      R.push(['fi', 'e1', 'e2'], 'i = ' + i + ': anahtar = A[' + i + '] = ' + key + ' elde tutulur, j = ' + j + '.', {}, { r: [0, i], hole: i, key: key });
      while (true) {
        if (j < 0) {
          R.push(['e3'], 'j = −1: dizinin başına gelindi, döngü biter.', {}, { r: [0, i], hole: 0, key: key });
          break;
        }
        R.st.c++;
        const gt = a[j] > key;
        R.push(['e3'], 'A[' + j + '] = ' + a[j] + ' > anahtar = ' + key + ' mi? ' + (gt ? 'Evet, sağa kaydırılır.' : 'Hayır, döngü biter.'),
          { [j]: 'c' }, { r: [0, i], hole: j + 1, key: key });
        if (!gt) break;
        a[j + 1] = a[j]; R.st.y++;
        R.push(['e4', 'e5'], 'A[' + (j + 1) + '] = A[' + j + '] = ' + a[j] + ' (bir sağa kaydı), j = ' + (j - 1) + '.',
          { [j + 1]: 'x' }, { r: [0, i], hole: j, key: key });
        j--;
      }
      a[j + 1] = key; R.st.y++;
      R.push(['e6'], 'A[' + (j + 1) + '] = anahtar = ' + key + '. İlk ' + (i + 1) + ' eleman kendi arasında sıralı.', { [j + 1]: 'x' }, { r: [0, i] });
    }
    done(R, n);
    return R.F;
  }

  /* ---------- Birleştirmeli (merge) ---------- */
  function merge(input) {
    const R = Rec(input), a = R.a, n = a.length;
    R.push(['start'], 'Başlangıç dizisi: ' + n + ' eleman. Dizi tek elemanlı parçalara kadar ikiye bölünür, sonra parçalar sıralı biçimde birleştirilir.');
    function ms(lo, hi) {
      if (lo >= hi) {
        if (n > 1) R.push(['m0', 'm1'], 'Parça A[' + lo + '..' + hi + '] tek elemanlı: zaten sıralı, geri dönülür.', { [lo]: 'i' }, { r: [lo, hi] });
        return;
      }
      const mid = Math.floor((lo + hi) / 2);
      R.push(['m0', 'm2'], 'Parça A[' + lo + '..' + hi + '] ikiye bölünür: orta = ' + mid + ' → A[' + lo + '..' + mid + '] ve A[' + (mid + 1) + '..' + hi + '].', {}, { r: [lo, hi] });
      ms(lo, mid);
      ms(mid + 1, hi);
      R.push(['m5'], 'A[' + lo + '..' + mid + '] ve A[' + (mid + 1) + '..' + hi + '] sıralı. Şimdi birleştirilir.', {}, { r: [lo, hi] });
      const Lp = a.slice(lo, mid + 1), Rp = a.slice(mid + 1, hi + 1);
      let i = 0, j = 0, k = lo;
      R.push(['g1', 'g2'], 'Geçici diziler: L = [' + Lp.join(', ') + '], R = [' + Rp.join(', ') + ']. k = ' + lo + '.', {}, { r: [lo, hi], aux: { L: Lp, R: Rp, i: 0, j: 0 } });
      while (i < Lp.length && j < Rp.length) {
        R.st.c++;
        if (Lp[i] <= Rp[j]) {
          a[k] = Lp[i]; R.st.y++;
          R.push(['g3', 'g4'], 'L[' + i + '] = ' + Lp[i] + ' ≤ R[' + j + '] = ' + Rp[j] + ' → A[' + k + '] = ' + Lp[i] + '.', { [k]: 'x' }, { r: [lo, hi], aux: { L: Lp, R: Rp, i: i, j: j, t: 'L' } });
          i++;
        } else {
          a[k] = Rp[j]; R.st.y++;
          R.push(['g3', 'g5'], 'L[' + i + '] = ' + Lp[i] + ' > R[' + j + '] = ' + Rp[j] + ' → A[' + k + '] = ' + Rp[j] + '.', { [k]: 'x' }, { r: [lo, hi], aux: { L: Lp, R: Rp, i: i, j: j, t: 'R' } });
          j++;
        }
        k++;
      }
      while (i < Lp.length) {
        a[k] = Lp[i]; R.st.y++;
        R.push(['g6'], 'R bitti; kalan L[' + i + '] = ' + Lp[i] + ' → A[' + k + '].', { [k]: 'x' }, { r: [lo, hi], aux: { L: Lp, R: Rp, i: i, j: j, t: 'L' } });
        i++; k++;
      }
      while (j < Rp.length) {
        a[k] = Rp[j]; R.st.y++;
        R.push(['g7'], 'L bitti; kalan R[' + j + '] = ' + Rp[j] + ' → A[' + k + '].', { [k]: 'x' }, { r: [lo, hi], aux: { L: Lp, R: Rp, i: i, j: j, t: 'R' } });
        j++; k++;
      }
      R.push(['m5'], 'A[' + lo + '..' + hi + '] artık sıralı: [' + a.slice(lo, hi + 1).join(', ') + '].', {}, { r: [lo, hi] });
    }
    ms(0, n - 1);
    done(R, n);
    return R.F;
  }

  /* ---------- Hızlı (quick, Lomuto bölmesi, pivot = son eleman) ---------- */
  function quick(input) {
    const R = Rec(input), a = R.a, n = a.length;
    R.push(['start'], 'Başlangıç dizisi: ' + n + ' eleman. Son eleman pivot seçilir; küçükler sola, büyükler sağa toplanır ve pivot yerine oturur.');
    function part(lo, hi) {
      const pv = a[hi];
      let i = lo - 1;
      R.push(['b0', 'b1', 'b2'], 'Bölme A[' + lo + '..' + hi + ']: pivot = A[' + hi + '] = ' + pv + ', i = ' + i + '.', { [hi]: 'p' }, { r: [lo, hi] });
      for (let j = lo; j < hi; j++) {
        R.st.c++;
        const lt = a[j] < pv;
        const h = { [hi]: 'p', [j]: 'c' };
        if (i >= lo) h[i] = h[i] || 'i';
        R.push(['b3', 'b4'], 'j = ' + j + ': A[' + j + '] = ' + a[j] + ' < pivot = ' + pv + ' mi? ' + (lt ? 'Evet.' : 'Hayır, sağ tarafta kalır.'), h, { r: [lo, hi] });
        if (lt) {
          i++;
          R.swap(i, j);
          R.push(['b5', 'b6'], 'i = ' + i + '; A[' + i + '] ile A[' + j + '] takas edildi' + (i === j ? ' (aynı konum, değer değişmez).' : '.'), { [hi]: 'p', [i]: 'x', [j]: 'x' }, { r: [lo, hi] });
        }
      }
      R.swap(i + 1, hi);
      R.S.add(i + 1);
      R.push(['b7', 'b8'], 'Pivot A[' + (i + 1) + '] konumuna takas edildi ve yerine oturdu. Solunda küçükler, sağında büyük ya da eşitler var.', { [i + 1]: 'x', [hi]: 'x' }, { r: [lo, hi] });
      return i + 1;
    }
    function qs(lo, hi) {
      if (lo < hi) {
        R.push(['h0', 'h1'], 'hızlıSırala(alt = ' + lo + ', üst = ' + hi + '): alt < üst, parça bölünecek.', {}, { r: [lo, hi] });
        const p = part(lo, hi);
        qs(lo, p - 1);
        qs(p + 1, hi);
      } else if (lo === hi) {
        R.S.add(lo);
        R.push(['h0', 'h1'], 'hızlıSırala(alt = ' + lo + ', üst = ' + hi + '): tek eleman, zaten yerinde.', { [lo]: 'i' }, { r: [lo, hi] });
      }
    }
    qs(0, n - 1);
    done(R, n);
    return R.F;
  }

  /* ---------- Kod metinleri: [anahtar, metin]; anahtar '' ise vurgulanmaz ---------- */
  const CODE = {
    bubble: {
      tr: [
        ['start', 'KABARCIK_SIRALA(A, n)'],
        ['fi', '  i = 0’dan n−2’ye kadar tekrarla'],
        ['f0', '    takasOldu = YANLIŞ'],
        ['fj', '    j = 0’dan n−2−i’ye kadar tekrarla'],
        ['if', '      EĞER A[j] > A[j+1] İSE'],
        ['sw', '        A[j] ↔ A[j+1]   (TMP ile takas)'],
        ['t1', '        takasOldu = DOĞRU'],
        ['br', '    EĞER takasOldu = YANLIŞ İSE döngüden çık'],
        ['end', 'SON']
      ],
      cs: [
        ['start', 'static void KabarcikSirala(int[] a)'],
        ['', '{'],
        ['', '    int n = a.Length;'],
        ['fi', '    for (int i = 0; i < n - 1; i++)'],
        ['', '    {'],
        ['f0', '        bool takasOldu = false;'],
        ['fj', '        for (int j = 0; j < n - 1 - i; j++)'],
        ['', '        {'],
        ['if', '            if (a[j] > a[j + 1])'],
        ['', '            {'],
        ['sw', '                int tmp = a[j]; a[j] = a[j + 1]; a[j + 1] = tmp;'],
        ['t1', '                takasOldu = true;'],
        ['', '            }'],
        ['', '        }'],
        ['br', '        if (!takasOldu) break;'],
        ['', '    }'],
        ['end', '}']
      ]
    },
    selection: {
      tr: [
        ['start', 'SEÇMELİ_SIRALA(A, n)'],
        ['fi', '  i = 0’dan n−2’ye kadar tekrarla'],
        ['m0', '    enk = i'],
        ['fj', '    j = i+1’den n−1’e kadar tekrarla'],
        ['if', '      EĞER A[j] < A[enk] İSE'],
        ['m1', '        enk = j'],
        ['ck', '    EĞER enk ≠ i İSE'],
        ['sw', '      A[i] ↔ A[enk]   (TMP ile takas)'],
        ['end', 'SON']
      ],
      cs: [
        ['start', 'static void SecmeliSirala(int[] a)'],
        ['', '{'],
        ['', '    int n = a.Length;'],
        ['fi', '    for (int i = 0; i < n - 1; i++)'],
        ['', '    {'],
        ['m0', '        int enk = i;'],
        ['fj', '        for (int j = i + 1; j < n; j++)'],
        ['if', '            if (a[j] < a[enk])'],
        ['m1', '                enk = j;'],
        ['ck', '        if (enk != i)'],
        ['', '        {'],
        ['sw', '            int tmp = a[i]; a[i] = a[enk]; a[enk] = tmp;'],
        ['', '        }'],
        ['', '    }'],
        ['end', '}']
      ]
    },
    insertion: {
      tr: [
        ['start', 'EKLEMELİ_SIRALA(A, n)'],
        ['fi', '  i = 1’den n−1’e kadar tekrarla'],
        ['e1', '    anahtar = A[i]'],
        ['e2', '    j = i − 1'],
        ['e3', '    j ≥ 0 VE A[j] > anahtar OLDUKÇA tekrarla'],
        ['e4', '      A[j+1] = A[j]'],
        ['e5', '      j = j − 1'],
        ['e6', '    A[j+1] = anahtar'],
        ['end', 'SON']
      ],
      cs: [
        ['start', 'static void EklemeliSirala(int[] a)'],
        ['', '{'],
        ['fi', '    for (int i = 1; i < a.Length; i++)'],
        ['', '    {'],
        ['e1', '        int anahtar = a[i];'],
        ['e2', '        int j = i - 1;'],
        ['e3', '        while (j >= 0 && a[j] > anahtar)'],
        ['', '        {'],
        ['e4', '            a[j + 1] = a[j];'],
        ['e5', '            j--;'],
        ['', '        }'],
        ['e6', '        a[j + 1] = anahtar;'],
        ['', '    }'],
        ['end', '}']
      ]
    },
    merge: {
      tr: [
        ['start', 'BİRLEŞTİREREK_SIRALA(A, 0, n−1)'],
        ['m0', 'BİRLEŞTİREREK_SIRALA(A, sol, sağ)'],
        ['m1', '  EĞER sol ≥ sağ İSE geri dön'],
        ['m2', '  orta = (sol + sağ) / 2   (tam bölme)'],
        ['m3', '  BİRLEŞTİREREK_SIRALA(A, sol, orta)'],
        ['m4', '  BİRLEŞTİREREK_SIRALA(A, orta+1, sağ)'],
        ['m5', '  BİRLEŞTİR(A, sol, orta, sağ)'],
        ['g0', 'BİRLEŞTİR(A, sol, orta, sağ)'],
        ['g1', '  L = A[sol..orta],  R = A[orta+1..sağ]'],
        ['g2', '  i = 0,  j = 0,  k = sol'],
        ['g3', '  i < |L| VE j < |R| OLDUKÇA tekrarla'],
        ['g4', '    EĞER L[i] ≤ R[j] İSE A[k] = L[i], i = i+1'],
        ['g5', '    DEĞİLSE A[k] = R[j], j = j+1'],
        ['', '    k = k + 1'],
        ['g6', '  kalan L elemanlarını A’ya sırayla yaz'],
        ['g7', '  kalan R elemanlarını A’ya sırayla yaz'],
        ['end', 'SON']
      ],
      cs: [
        ['m0', 'static void BirlestirerekSirala(int[] a, int sol, int sag)'],
        ['', '{'],
        ['m1', '    if (sol >= sag) return;'],
        ['m2', '    int orta = (sol + sag) / 2;'],
        ['m3', '    BirlestirerekSirala(a, sol, orta);'],
        ['m4', '    BirlestirerekSirala(a, orta + 1, sag);'],
        ['m5', '    Birlestir(a, sol, orta, sag);'],
        ['', '}'],
        ['g0', 'static void Birlestir(int[] a, int sol, int orta, int sag)'],
        ['', '{'],
        ['g1', '    int[] L = a[sol..(orta + 1)], R = a[(orta + 1)..(sag + 1)];'],
        ['g2', '    int i = 0, j = 0, k = sol;'],
        ['g3', '    while (i < L.Length && j < R.Length)'],
        ['g4', '        if (L[i] <= R[j]) a[k++] = L[i++];'],
        ['g5', '        else a[k++] = R[j++];'],
        ['g6', '    while (i < L.Length) a[k++] = L[i++];'],
        ['g7', '    while (j < R.Length) a[k++] = R[j++];'],
        ['end', '}']
      ]
    },
    quick: {
      tr: [
        ['start', 'HIZLI_SIRALA(A, 0, n−1)'],
        ['h0', 'HIZLI_SIRALA(A, alt, üst)'],
        ['h1', '  EĞER alt < üst İSE'],
        ['h2', '    p = BÖL(A, alt, üst)'],
        ['h3', '    HIZLI_SIRALA(A, alt, p−1)'],
        ['h4', '    HIZLI_SIRALA(A, p+1, üst)'],
        ['b0', 'BÖL(A, alt, üst)'],
        ['b1', '  pivot = A[üst]'],
        ['b2', '  i = alt − 1'],
        ['b3', '  j = alt’tan üst−1’e kadar tekrarla'],
        ['b4', '    EĞER A[j] < pivot İSE'],
        ['b5', '      i = i + 1'],
        ['b6', '      A[i] ↔ A[j]   (TMP ile takas)'],
        ['b7', '  A[i+1] ↔ A[üst]   (pivot yerine)'],
        ['b8', '  döndür i + 1'],
        ['end', 'SON']
      ],
      cs: [
        ['h0', 'static void HizliSirala(int[] a, int alt, int ust)'],
        ['', '{'],
        ['h1', '    if (alt < ust)'],
        ['', '    {'],
        ['h2', '        int p = Bol(a, alt, ust);'],
        ['h3', '        HizliSirala(a, alt, p - 1);'],
        ['h4', '        HizliSirala(a, p + 1, ust);'],
        ['', '    }'],
        ['', '}'],
        ['b0', 'static int Bol(int[] a, int alt, int ust)'],
        ['', '{'],
        ['b1', '    int pivot = a[ust];'],
        ['b2', '    int i = alt - 1;'],
        ['b3', '    for (int j = alt; j < ust; j++)'],
        ['b4', '        if (a[j] < pivot)'],
        ['', '        {'],
        ['b5', '            i++;'],
        ['b6', '            int tmp = a[i]; a[i] = a[j]; a[j] = tmp;'],
        ['', '        }'],
        ['b7', '    int t = a[i + 1]; a[i + 1] = a[ust]; a[ust] = t;'],
        ['b8', '    return i + 1;'],
        ['end', '}']
      ]
    }
  };

  const ALGS = {
    bubble: { ad: 'Kabarcık', tam: 'Kabarcık sıralama (bubble sort)', run: bubble, kar: 'O(n²)', en: 'O(n), dizi zaten sıralıysa', bilgi: 'Komşu elemanlar karşılaştırılır, büyük olan sağa kayar. Her turun sonunda en büyük eleman en sağa yerleşir; hiç takas olmayan turda durur.' },
    selection: { ad: 'Seçmeli', tam: 'Seçmeli sıralama (selection sort)', run: selection, kar: 'O(n²)', en: 'O(n²), karşılaştırma sayısı hep aynı', bilgi: 'Sıralanmamış bölümün en küçüğü bulunur ve bölümün başına takas edilir. Takas sayısı en fazla n−1’dir.' },
    insertion: { ad: 'Eklemeli', tam: 'Eklemeli sıralama (insertion sort)', run: insertion, kar: 'O(n²)', en: 'O(n), neredeyse sıralı dizide çok hızlı', bilgi: 'Elinizdeki iskambil kartlarını sıralar gibi: her yeni eleman, soldaki sıralı bölümde büyükler sağa kaydırılarak yerine eklenir.' },
    merge: { ad: 'Birleştirmeli', tam: 'Birleştirmeli sıralama (merge sort)', run: merge, kar: 'O(n log n)', en: 'O(n log n), her durumda', bilgi: 'Böl ve yönet: dizi tek elemanlı parçalara kadar ikiye bölünür, sonra sıralı parçalar karşılaştırılarak birleştirilir. Ek bellek (geçici dizi) kullanır.' },
    quick: { ad: 'Hızlı', tam: 'Hızlı sıralama (quick sort)', run: quick, kar: 'Ortalama O(n log n), en kötü O(n²)', en: 'O(n log n)', bilgi: 'Bir pivot seçilir (burada son eleman). Pivottan küçükler sola toplanır, pivot araya yerleşir; iki yan ayrı ayrı aynı yolla sıralanır. Sıralı dizide pivot hep en büyük olduğu için yavaşlar.' }
  };

  const api = { ALGS: ALGS, CODE: CODE, ORDER: ['bubble', 'selection', 'insertion', 'merge', 'quick'] };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SIRALA = api;
})(this);
