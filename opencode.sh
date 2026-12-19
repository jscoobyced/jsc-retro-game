#!/usr/bin/env bash

set -Eeuo pipefail

# ─────────────────────────────────────────────
# 🎨 Console helpers
# ─────────────────────────────────────────────

GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
CYAN='\033[0;36m'
BOLD='\033[1m'
RESET='\033[0m'

info()    { echo -e "${BLUE}ℹ️  $1${RESET}"; }
success() { echo -e "${GREEN}✅ $1${RESET}"; }
warning() { echo -e "${YELLOW}⚠️  $1${RESET}"; }
error()   { echo -e "${RED}❌ $1${RESET}" >&2; }
step()    { echo -e "\n${CYAN}${BOLD}🚀 $1${RESET}"; }

PROJECT_NAME=$(basename "$PWD")

# ─────────────────────────────────────────────
# 🚨 Error handling
# ─────────────────────────────────────────────

trap 'error "Something went wrong at line $LINENO. Exiting."' ERR

# ─────────────────────────────────────────────
# 📁 Project setup
# ─────────────────────────────────────────────

echo ""
echo -e "${BOLD}✨ OpenCode Development Environment Setup${RESET}"
echo -e "${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${RESET}"

step "Preparing OpenCode directory"

mkdir -p ./opencode/db

success "OpenCode directory is ready."

# ─────────────────────────────────────────────
# ⚙️ OpenCode configuration
# ─────────────────────────────────────────────

step "Checking OpenCode configuration"

if [ ! -f ./opencode/opencode.jsonc ]; then
  cat <<'EOF' > ./opencode/opencode.jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "update": "auto",
  "plugins": ["@dietrichgebert/ponytail"],
  "policies": [
    { "action": "provider.use", "resource": "*", "effect": "deny" },
    { "action": "provider.use", "resource": "llama.cpp", "effect": "allow" }
  ],
  "compaction": {
    "auto": true,
    "keep": {
      "tokens": 14000
    },
    "buffer": "20%"
  },
  "mcp": {
    "servers": {}
  },
  "providers": {
    "llama.cpp": {
      "name": "llama-server",
      "package": "aisdk:@ai-sdk/openai-compatible",
      "settings": {
        "baseURL": "http://127.0.0.1:8080/v1"
      },
      "models": {
        "qwen-3-8": {
          "name": "Qwen-3-8",
          "limit": {
            "context": 131072,
            "output": 16384
          }
        }
      }
    }
  }
}
EOF

  success "Created default opencode.jsonc configuration."
  warning "Please review and customize the configuration if needed."
else
  info "Configuration already exists. Skipping."
fi

# ─────────────────────────────────────────────
# 🐳 Docker Compose configuration
# ─────────────────────────────────────────────

step "Checking Docker Compose configuration"

if [ ! -f ./opencode/docker-compose.yml ]; then
  cat <<EOF > ./opencode/docker-compose.yml
services:
  jsc-opencode-dev:
    image: jscdroiddev/jsc-opencode-dev:latest
    container_name: jsc-opencode-dev
    hostname: jsc-opencode-dev
    network_mode: "host"
    stdin_open: true
    tty: true
    environment:
      GITHUB_TOKEN: \${GITHUB_TOKEN:-}
    volumes:
      - \${LOCAL_WORKSPACE_FOLDER:-.}/db:/home/node/.local/share/opencode
      - \${LOCAL_WORKSPACE_FOLDER:-..}:/home/node/workspace
      - \${LOCAL_WORKSPACE_FOLDER:-.}/opencode.jsonc:/home/node/.config/opencode/opencode.jsonc
EOF

  success "Created default docker-compose.yml configuration."
else
  info "Docker Compose configuration already exists. Skipping."
fi

# ─────────────────────────────────────────────
# 🙈 Git ignore
# ─────────────────────────────────────────────

step "Updating .gitignore"

touch .gitignore

if grep -Fxq "opencode" .gitignore; then
  info "opencode is already in .gitignore."
else
  echo "opencode" >> .gitignore
  success "Added opencode to .gitignore."
fi

# ─────────────────────────────────────────────
# 🔐 Permissions
# ─────────────────────────────────────────────

step "Checking script permissions"

if [ -f opencode.sh ]; then
  chmod u+x opencode.sh
  success "Made opencode.sh executable."
fi

# ─────────────────────────────────────────────
# 🐳 Docker startup
# ─────────────────────────────────────────────

step "Preparing Docker environment"

DOCKERCOMPOSEFILE="./opencode/docker-compose.yml"

if [ -f "${DOCKERCOMPOSEFILE}.local" ]; then
  DOCKERCOMPOSEFILE="${DOCKERCOMPOSEFILE}.local"
  info "Using local Docker Compose override."
fi

if [ ! -f "$DOCKERCOMPOSEFILE" ]; then
  error "Docker Compose file not found: $DOCKERCOMPOSEFILE"
  exit 1
fi

# ─────────────────────────────────────────────
# 📦 Pull Docker image
# ─────────────────────────────────────────────

step "Pulling latest Docker image"

docker pull jscdroiddev/jsc-opencode-dev:latest

success "Docker image is ready."

# ─────────────────────────────────────────────
# 🚀 Start container
# ─────────────────────────────────────────────

step "Starting OpenCode development container"

COMPOSE_ARGS=(-f "$DOCKERCOMPOSEFILE" -p "$PROJECT_NAME")

if [ -f .env ]; then
  COMPOSE_ARGS+=(--env-file .env)
fi

docker compose "${COMPOSE_ARGS[@]}" up -d

success "OpenCode container started successfully!"

# ─────────────────────────────────────────────
# 💻 Interactive session
# ─────────────────────────────────────────────

step "Entering OpenCode development environment"

echo -e "${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${RESET}"
echo -e "${GREEN}🎉 Welcome to your OpenCode environment!${RESET}"
echo -e "${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${RESET}"
echo ""

docker compose "${COMPOSE_ARGS[@]}" exec jsc-opencode-dev bash

# ─────────────────────────────────────────────
# 🧹 Cleanup
# ─────────────────────────────────────────────

step "Shutting down OpenCode container"

docker compose "${COMPOSE_ARGS[@]}" down

success "OpenCode environment stopped."
echo ""
echo -e "${BOLD}👋 Thanks for coding! Happy hacking! 🚀${RESET}"
echo ""