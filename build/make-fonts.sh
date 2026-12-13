set -e
cd "$(dirname "$0")/fonts"
OUT=../../public/fonts
mkdir -p $OUT
U="U+0020-007E,U+00A0,U+060C,U+061B,U+061F,U+0621-063A,U+0640-064A,U+0651,U+0652,U+0660-0669,U+066A-066D,U+0670-06D3,U+06F0-06F9,U+200C-200F,U+2018,U+2019,U+201C,U+201D,U+2026,U+2190-2193,U+25CF"
sub() { pyftsubset "$1" --unicodes="$U" --flavor=woff2 --output-file="$OUT/$2" --layout-features='*' --no-hinting 2>/dev/null; echo "$2 $(stat -c%s $OUT/$2)"; }
sub "Alexandria[wght].ttf" alexandria.woff2
sub "ReadexPro[HEXP,wght].ttf" readex.woff2
sub "Almarai-Regular.ttf" almarai-400.woff2
sub "Almarai-Bold.ttf" almarai-700.woff2
sub "NotoKufiArabic[wght].ttf" kufi.woff2
sub "Amiri-Regular.ttf" amiri-400.woff2
sub "Amiri-Bold.ttf" amiri-700.woff2
sub "IBMPlexSansArabic-Regular.ttf" ibmplex-400.woff2
sub "IBMPlexSansArabic-SemiBold.ttf" ibmplex-600.woff2
sub "Rubik[wght].ttf" rubik.woff2
sub "Tajawal-Regular.ttf" tajawal-400.woff2
sub "Tajawal-Bold.ttf" tajawal-700.woff2
sub "Cairo[slnt,wght].ttf" cairo.woff2
sub "NotoNaskhArabic[wght].ttf" naskh.woff2
du -sh $OUT
