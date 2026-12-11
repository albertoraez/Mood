#!/bin/sh
# Sube la versión de Mood en todos los sitios a la vez: APPV (js/core.js), CACHE (sw.js) y los ?v= de index.html.
# Uso: sh tools/bump.sh   (desde la carpeta del repositorio)
set -e
old=$(sed -n 's/^const APPV="\([0-9]*\)".*/\1/p' js/core.js)
new=$((old+1))
sed -i "s/^const APPV=\"$old\"/const APPV=\"$new\"/" js/core.js
sed -i "s/mood-v$old/mood-v$new/" sw.js
sed -i "s/?v=$old\"/?v=$new\"/g" index.html
echo "Versión $old → $new"
