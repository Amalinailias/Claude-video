set -e
cd "$(dirname "$0")/.."
rm -rf ${V15:?set V15 to the work dir}/ovl ${V15:?set V15 to the work dir}/ovl_beh
node render.js ${V15:?set V15 to the work dir}/ovl all 30 4
LIMIT=1.5 node render.js ${V15:?set V15 to the work dir}/ovl_beh all 30 4 1 behind
echo ALLDONE
