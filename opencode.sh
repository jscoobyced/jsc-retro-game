#!/bin/bash

if [ ! -f ./opencode.jsonc ]; then
  cat <<EOF > ./opencode.jsonc
{
  "\$schema": "https://opencode.ai/config.json",
  "update": "auto",
  "plugins": ["@dietrichgebert/ponytail"],
  "policies": [
    { "action": "provider.use", "resource": "*", "effect": "deny" },
    { "action": "provider.use", "resource": "llama.cpp", "effect": "allow" },
  ],
  "compaction": {
    "auto": true,
    "keep": {
      "tokens": 14000,
    },
    "buffer": "20%",
  },
  "mcp": {
    "servers": {},
  },
  "providers": {
    "llama.cpp": {
      "name": "llama-server",
      "package": "aisdk:@ai-sdk/openai-compatible",
      "settings": {
        "baseURL": "http://127.0.0.1:8080/v1",
      },
      "models": {
        "qwen-3-8": {
          "name": "Qwen-3-8",
          "limit": {
            "context": 131072,
            "output": 16384,
          },
        },
      },
    },
  },
}
EOF
  echo "Created default opencode.jsonc configuration file. Please review and customize it as needed."
fi

if [ ! -f docker-compose.yml ]; then
  cat <<EOF > docker-compose.yml
services:
  jsc-opencode-dev:
    image: jscdroiddev/jsc-opencode-dev:latest
    container_name: jsc-opencode-dev
    hostname: jsc-opencode-dev
    network_mode: "host"
    stdin_open: true
    tty: true
    environment:
      GITHUB_TOKEN: default
    volumes:
      - ${LOCAL_WORKSPACE_FOLDER:-.}:/home/node/workspace
      - ${LOCAL_WORKSPACE_FOLDER:-.}/opencode.jsonc:/home/node/.config/opencode/opencode.jsonc
EOF
  echo "Created default docker-compose.yml configuration file."
fi

if [ -f opencode.sh ]; then
  chmod u+x opencode.sh
fi

DOCKERCOMPOSEFILE=docker-compose.yml

if [ -f "$DOCKERCOMPOSEFILE.local" ]; then
  DOCKERCOMPOSEFILE="$DOCKERCOMPOSEFILE.local"
fi

if [ ! -f "$DOCKERCOMPOSEFILE" ]; then
  echo "Docker compose file $DOCKERCOMPOSEFILE not found."
  exit 1
fi

docker pull jscdroiddev/jsc-opencode-dev:latest
if [ -f .env ]; then
  docker compose --env-file .env -f "$DOCKERCOMPOSEFILE" up -d
else
  docker compose -f "$DOCKERCOMPOSEFILE" up -d
fi
docker compose -f "$DOCKERCOMPOSEFILE" exec jsc-opencode-dev bash
docker compose -f "$DOCKERCOMPOSEFILE" down