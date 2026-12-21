#!/bin/zsh
set -e
cd -- "$(dirname -- "$0")"
if /usr/bin/curl --silent --fail http://localhost:4173/navigation.json >/dev/null 2>&1; then
  /usr/bin/open http://localhost:4173
  exit 0
fi
wiki_node="$(command -v node || true)"
if [[ -z "$wiki_node" && -x /Applications/ChatGPT.app/Contents/Resources/node ]]; then
  wiki_node=/Applications/ChatGPT.app/Contents/Resources/node
fi
if [[ -z "$wiki_node" ]]; then
  echo 'Для запуска нужен Node.js.'
  read -k 1
  exit 1
fi
echo 'Wiki Trivio: http://localhost:4173'
echo 'Для остановки нажмите Ctrl+C.'
"$wiki_node" server.mjs
