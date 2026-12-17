set shell := ["sh", "-eu", "-c"]

web_tools := env_var_or_default("WEB_KNOWHOW_TOOLS", "")

default: check

fmt:
  kizu fmt --write tools/sitegen lessons

check-sitegen:
  kizu fmt --check tools/sitegen
  kizu lint tools/sitegen
  kizu test tools/sitegen

verify:
  kizu run tools/sitegen -- verify

build-playground:
  node tools/build-playground-wasm.mjs dist/assets/wasm

build:
  rm -rf dist
  kizu run tools/sitegen -- build
  node tools/build-playground-wasm.mjs dist/assets/wasm

check-wasm:
  node tools/verify-wasm.mjs dist

check: check-sitegen verify build check-wasm
  if [ -n "{{web_tools}}" ] && [ -f "{{web_tools}}/check-comments.mjs" ]; then \
    node "{{web_tools}}/check-comments.mjs" tools web lessons dist; \
    node "{{web_tools}}/check-web.mjs" dist --allow-vertical-scroll --require-og --check-idle --entry /; \
    node "{{web_tools}}/check-web.mjs" dist --allow-vertical-scroll --require-og --check-idle --entry /ja/; \
    node "{{web_tools}}/check-web.mjs" dist --allow-vertical-scroll --require-og --check-idle --entry /guide/; \
    node "{{web_tools}}/check-web.mjs" dist --allow-vertical-scroll --require-og --check-idle --entry /ja/guide/; \
    node "{{web_tools}}/check-web.mjs" dist --allow-vertical-scroll --require-og --check-idle --entry /guide/hello/; \
    node "{{web_tools}}/check-web.mjs" dist --allow-vertical-scroll --require-og --check-idle --entry /ja/guide/hello/; \
    node "{{web_tools}}/check-web.mjs" dist --allow-vertical-scroll --require-og --check-idle --entry /playground/; \
    node "{{web_tools}}/check-web.mjs" dist --allow-vertical-scroll --require-og --check-idle --entry /ja/playground/; \
  fi

serve port="4173": build
  python3 -m http.server {{port}} --bind 127.0.0.1 --directory dist
