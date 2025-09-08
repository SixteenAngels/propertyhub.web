#!/bin/bash

# PropertyHub - Verify Stable Setup Script
# Quick verification script to check if stable versions are properly installed

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

echo "================================================"
echo "PropertyHub - Stable Setup Verification"
echo "================================================"
echo ""

# Check Node.js and npm versions
log_info "Checking system requirements..."
echo "Node.js version: $(node -v)"
echo "npm version: $(npm -v)"

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -ge 18 ]; then
    log_success "Node.js version is compatible ✓"
else
    log_error "Node.js 18+ required"
fi
echo ""

# Check main project dependencies
log_info "Checking main project dependencies..."

if [ ! -f "package.json" ]; then
    log_error "package.json not found. Are you in the PropertyHub root directory?"
    exit 1
fi

# Key version checks
check_version() {
    local package_name=$1
    local expected_version=$2
    local display_name=${3:-$package_name}
    
    local installed_version=$(npm list $package_name --depth=0 2>/dev/null | grep "$package_name@" | sed "s/.*$package_name@//" | cut -d' ' -f1)
    
    if [ -n "$installed_version" ]; then
        if [[ "$installed_version" == "$expected_version" ]]; then
            log_success "$display_name: $installed_version ✓"
        else
            log_warning "$display_name: $installed_version (expected $expected_version)"
        fi
    else
        log_error "$display_name: Not installed"
    fi
}

check_version "react" "18.2.0" "React"
check_version "react-dom" "18.2.0" "React DOM"
check_version "typescript" "5.2.2" "TypeScript"
check_version "vite" "5.1.4" "Vite"
check_version "@supabase/supabase-js" "2.39.3" "Supabase"
echo ""

# Check mobile project if it exists
if [ -d "mobile" ]; then
    log_info "Checking mobile project dependencies..."
    cd mobile
    
    check_version "react" "18.2.0" "Mobile React"
    check_version "react-native" "0.73.6" "React Native"
    
    # Check Expo version (allow any 53.x.x version)
    EXPO_VERSION=$(npm list expo --depth=0 2>/dev/null | grep "expo@" | sed 's/.*expo@//' | cut -d' ' -f1)
    if [ -n "$EXPO_VERSION" ]; then
        if [[ "$EXPO_VERSION" =~ ^53\. ]]; then
            log_success "Expo SDK: $EXPO_VERSION ✓"
        else
            log_warning "Expo SDK: $EXPO_VERSION (expected ~53.0.0)"
        fi
    else
        log_error "Expo SDK: Not installed"
    fi
    
    check_version "@supabase/supabase-js" "2.39.3" "Mobile Supabase"
    check_version "typescript" "5.2.2" "Mobile TypeScript"
    
    cd ..
    echo ""
fi

# Check backend project if it exists
if [ -d "backend/websocket-server" ]; then
    log_info "Checking backend project dependencies..."
    cd backend/websocket-server
    
    check_version "@supabase/supabase-js" "2.39.3" "Backend Supabase"
    check_version "typescript" "5.2.2" "Backend TypeScript"
    
    cd ../..
    echo ""
fi

# Check TypeScript configuration
log_info "Checking TypeScript configuration..."
if npm run type-check &> /dev/null; then
    log_success "TypeScript configuration is valid ✓"
else
    log_warning "TypeScript configuration has issues"
fi
echo ""

# Check build process
log_info "Testing build process..."
if npm run build &> /dev/null; then
    log_success "Build process works correctly ✓"
    # Clean up build artifacts
    rm -rf dist
else
    log_error "Build process failed"
fi
echo ""

# Check environment files
log_info "Checking environment files..."
if [ -f ".env.local" ] || [ -f ".env" ]; then
    log_success "Main environment file exists ✓"
else
    log_warning "No environment file found (.env.local or .env)"
fi

if [ -d "mobile" ]; then
    if [ -f "mobile/.env" ]; then
        log_success "Mobile environment file exists ✓"
    else
        log_warning "Mobile environment file not found (mobile/.env)"
    fi
fi

if [ -d "backend/websocket-server" ]; then
    if [ -f "backend/websocket-server/.env" ]; then
        log_success "Backend environment file exists ✓"
    else
        log_warning "Backend environment file not found"
    fi
fi
echo ""

# Quick development server test
log_info "Testing development server startup..."
timeout 10s npm run dev &> /dev/null &
DEV_PID=$!
sleep 5

if kill -0 $DEV_PID 2>/dev/null; then
    log_success "Development server starts correctly ✓"
    kill $DEV_PID 2>/dev/null || true
    wait $DEV_PID 2>/dev/null || true
else
    log_warning "Development server startup test inconclusive"
fi
echo ""

# Final summary
echo "================================================"
log_success "VERIFICATION COMPLETED"
echo "================================================"
echo ""
echo "Quick Start Commands:"
echo "  Web Development:    npm run dev"
echo "  Mobile Development: cd mobile && npx expo start (SDK 53)"
echo "  Backend Server:     cd backend/websocket-server && npm run dev"
echo ""
echo "For detailed setup information, see:"
echo "  - STABLE_VERSIONS_UPDATE.md"
echo "  - README.md"
echo "  - mobile/README.md"
echo "  - mobile/EXPO_SDK_53_UPDATE.md"
echo ""

log_success "PropertyHub stable setup verification complete!"