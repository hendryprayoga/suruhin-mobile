#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${YELLOW}=== Suruhin Flutter Phase 2A - GitHub Setup ===${NC}\n"

# Step 1: Check if gh CLI is installed
if ! command -v gh &> /dev/null; then
    echo -e "${RED}GitHub CLI (gh) not found!${NC}"
    echo "Install it from: https://cli.github.com/"
    echo ""
    echo "Quick install:"
    echo "  Windows (Chocolatey): choco install gh"
    echo "  Windows (Scoop): scoop install gh"
    echo "  macOS (Homebrew): brew install gh"
    echo "  Linux: See https://github.com/cli/cli/blob/trunk/docs/install_linux.md"
    exit 1
fi

echo -e "${GREEN}✓ GitHub CLI found${NC}\n"

# Step 2: Authenticate with GitHub
echo "Checking GitHub authentication..."
if ! gh auth status &> /dev/null; then
    echo -e "${YELLOW}Not authenticated with GitHub. Starting auth flow...${NC}"
    gh auth login
    if ! gh auth status &> /dev/null; then
        echo -e "${RED}GitHub authentication failed${NC}"
        exit 1
    fi
fi
echo -e "${GREEN}✓ GitHub authenticated${NC}\n"

# Step 3: Set project paths
PROJECT_DIR="${1:-.}"
REPO_NAME="${2:-suruhin-flutter}"

# Check if pubspec.yaml exists
if [ ! -f "$PROJECT_DIR/pubspec.yaml" ]; then
    echo -e "${RED}Error: pubspec.yaml not found in $PROJECT_DIR${NC}"
    echo "Make sure you're in the Flutter project root folder"
    exit 1
fi

echo -e "${GREEN}✓ Flutter project detected${NC}\n"

# Step 4: Initialize git repo
cd "$PROJECT_DIR"

if [ -d ".git" ]; then
    echo -e "${YELLOW}Git repo already exists, skipping init${NC}"
else
    echo "Initializing git repository..."
    git init
    git config user.name "Suruhin Developer"
    git config user.email "dev@suruhin.local"
    git add .
    git commit -m "Initial commit: Suruhin Flutter Phase 2A"
    echo -e "${GREEN}✓ Git repo initialized${NC}\n"
fi

# Step 5: Create GitHub repo
echo "Creating GitHub repository: $REPO_NAME"
if gh repo create "$REPO_NAME" --public --source=. --remote=origin --push 2>&1 | tee /tmp/gh_create.log; then
    REPO_URL=$(gh repo view "$REPO_NAME" --json url -q .url)
    echo -e "${GREEN}✓ Repository created: $REPO_URL${NC}\n"
else
    if grep -q "already exists" /tmp/gh_create.log; then
        echo -e "${YELLOW}Repository already exists${NC}"
        REPO_URL=$(gh repo view "$REPO_NAME" --json url -q .url)
    else
        echo -e "${RED}Failed to create repository${NC}"
        exit 1
    fi
fi

# Step 6: Get Actions tab URL
ACTIONS_URL="$REPO_URL/actions"
RELEASES_URL="$REPO_URL/releases"

# Step 7: Output success message
echo -e "${GREEN}=== Setup Complete! ===${NC}\n"
echo "Your Flutter app is now connected to GitHub with automated APK building!"
echo ""
echo -e "📍 Repository: ${GREEN}$REPO_URL${NC}"
echo -e "📍 Actions Tab: ${GREEN}$ACTIONS_URL${NC}"
echo ""
echo "🔄 Build Status:"
echo "   1. Workflow should start automatically within 1-2 minutes"
echo "   2. Watch progress at: $ACTIONS_URL"
echo "   3. Build typically takes 10-15 minutes"
echo ""
echo "📥 Download APK:"
echo -e "   Once build completes, download from: ${GREEN}$RELEASES_URL${NC}"
echo "   Or check Artifacts in the Actions run"
echo ""
echo -e "${YELLOW}Next steps:${NC}"
echo "   • Visit $ACTIONS_URL to watch the first build"
echo "   • Make code changes and push: git push origin main"
echo "   • Each push triggers automatic APK build"
echo ""
