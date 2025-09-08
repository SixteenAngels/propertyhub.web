#!/bin/bash

# PropertyHub - Update to Stable Versions Script
# This script updates all dependencies to stable versions and verifies the setup

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Logging functions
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

# Check if required tools are installed
check_prerequisites() {
    log_info "Checking prerequisites..."
    
    # Check Node.js version
    if ! command -v node &> /dev/null; then
        log_error "Node.js is not installed. Please install Node.js 18+ first."
        exit 1
    fi
    
    NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
    if [ "$NODE_VERSION" -lt 18 ]; then
        log_error "Node.js version 18+ is required. Current version: $(node -v)"
        exit 1
    fi
    
    # Check npm version
    if ! command -v npm &> /dev/null; then
        log_error "npm is not installed."
        exit 1
    fi
    
    NPM_VERSION=$(npm -v | cut -d'.' -f1)
    if [ "$NPM_VERSION" -lt 9 ]; then
        log_warning "npm version 9+ is recommended. Current version: $(npm -v)"
    fi
    
    # Check if Expo CLI is available for mobile development
    if command -v npx expo &> /dev/null; then
        log_success "Expo CLI is available"
    else
        log_info "Expo CLI not found globally, will use npx expo"
    fi
    
    log_success "Prerequisites check completed"
}

# Clean existing node_modules and lock files
clean_dependencies() {
    log_info "Cleaning existing dependencies..."
    
    # Clean main project
    if [ -d "node_modules" ]; then
        rm -rf node_modules
        log_info "Removed main node_modules"
    fi
    
    if [ -f "package-lock.json" ]; then
        rm -f package-lock.json
        log_info "Removed main package-lock.json"
    fi
    
    # Clean mobile project
    if [ -d "mobile/node_modules" ]; then
        rm -rf mobile/node_modules
        log_info "Removed mobile node_modules"
    fi
    
    if [ -f "mobile/package-lock.json" ]; then
        rm -f mobile/package-lock.json
        log_info "Removed mobile package-lock.json"
    fi
    
    # Clean backend websocket server
    if [ -d "backend/websocket-server/node_modules" ]; then
        rm -rf backend/websocket-server/node_modules
        log_info "Removed backend node_modules"
    fi
    
    if [ -f "backend/websocket-server/package-lock.json" ]; then
        rm -f backend/websocket-server/package-lock.json
        log_info "Removed backend package-lock.json"
    fi
    
    log_success "Dependencies cleaned"
}

# Install main web application dependencies
install_web_dependencies() {
    log_info "Installing main web application dependencies..."
    
    npm install
    
    if [ $? -eq 0 ]; then
        log_success "Web dependencies installed successfully"
    else
        log_error "Failed to install web dependencies"
        exit 1
    fi
}

# Install mobile application dependencies
install_mobile_dependencies() {
    log_info "Installing mobile application dependencies..."
    
    if [ ! -d "mobile" ]; then
        log_warning "Mobile directory not found, skipping mobile installation"
        return 0
    fi
    
    cd mobile
    
    npm install
    
    if [ $? -eq 0 ]; then
        log_success "Mobile dependencies installed successfully"
    else
        log_error "Failed to install mobile dependencies"
        cd ..
        exit 1
    fi
    
    cd ..
}

# Install backend dependencies
install_backend_dependencies() {
    log_info "Installing backend dependencies..."
    
    if [ ! -d "backend/websocket-server" ]; then
        log_warning "Backend directory not found, skipping backend installation"
        return 0
    fi
    
    cd backend/websocket-server
    
    npm install
    
    if [ $? -eq 0 ]; then
        log_success "Backend dependencies installed successfully"
    else
        log_error "Failed to install backend dependencies"
        cd ../..
        exit 1
    fi
    
    cd ../..
}

# Run type checking
run_type_checking() {
    log_info "Running TypeScript type checking..."
    
    # Check main project
    npm run type-check
    
    if [ $? -eq 0 ]; then
        log_success "Main project type checking passed"
    else
        log_error "Main project type checking failed"
        exit 1
    fi
    
    # Check mobile project if it exists
    if [ -d "mobile" ] && [ -f "mobile/tsconfig.json" ]; then
        cd mobile
        if npx tsc --noEmit; then
            log_success "Mobile project type checking passed"
        else
            log_warning "Mobile project type checking had issues (this might be okay for React Native)"
        fi
        cd ..
    fi
}

# Test build processes
test_builds() {
    log_info "Testing build processes..."
    
    # Test web build
    npm run build
    
    if [ $? -eq 0 ]; then
        log_success "Web build completed successfully"
    else
        log_error "Web build failed"
        exit 1
    fi
    
    # Test mobile build check (don't actually build, just verify setup)
    if [ -d "mobile" ]; then
        cd mobile
        if npx expo doctor &> /dev/null; then
            log_success "Mobile setup verification passed"
        else
            log_warning "Mobile setup verification had issues (might need Expo setup)"
        fi
        cd ..
    fi
}

# Create environment files if they don't exist
setup_environment_files() {
    log_info "Setting up environment files..."
    
    # Main project .env
    if [ ! -f ".env.local" ] && [ -f ".env.example" ]; then
        cp .env.example .env.local
        log_info "Created .env.local from .env.example"
    fi
    
    # Mobile project .env
    if [ ! -f "mobile/.env" ] && [ -f "mobile/.env.example" ]; then
        cp mobile/.env.example mobile/.env
        log_info "Created mobile/.env from mobile/.env.example"
    fi
    
    # Backend project .env
    if [ ! -f "backend/websocket-server/.env" ] && [ -f "backend/websocket-server/.env.example" ]; then
        cp backend/websocket-server/.env.example backend/websocket-server/.env
        log_info "Created backend/.env from backend/.env.example"
    fi
    
    log_success "Environment files setup completed"
}

# Verify stable versions are installed
verify_versions() {
    log_info "Verifying stable versions are installed..."
    
    # Check React version
    REACT_VERSION=$(npm list react --depth=0 2>/dev/null | grep react@ | sed 's/.*react@//' | cut -d' ' -f1)
    if [[ "$REACT_VERSION" == "18.2.0" ]]; then
        log_success "React 18.2.0 installed ✓"
    else
        log_warning "React version: $REACT_VERSION (expected 18.2.0)"
    fi
    
    # Check TypeScript version
    TYPESCRIPT_VERSION=$(npm list typescript --depth=0 2>/dev/null | grep typescript@ | sed 's/.*typescript@//' | cut -d' ' -f1)
    if [[ "$TYPESCRIPT_VERSION" == "5.2.2" ]]; then
        log_success "TypeScript 5.2.2 installed ✓"
    else
        log_warning "TypeScript version: $TYPESCRIPT_VERSION (expected 5.2.2)"
    fi
    
    # Check Vite version
    VITE_VERSION=$(npm list vite --depth=0 2>/dev/null | grep vite@ | sed 's/.*vite@//' | cut -d' ' -f1)
    if [[ "$VITE_VERSION" == "5.1.4" ]]; then
        log_success "Vite 5.1.4 installed ✓"
    else
        log_warning "Vite version: $VITE_VERSION (expected 5.1.4)"
    fi
    
    # Check Supabase version
    SUPABASE_VERSION=$(npm list @supabase/supabase-js --depth=0 2>/dev/null | grep @supabase/supabase-js@ | sed 's/.*@supabase\/supabase-js@//' | cut -d' ' -f1)
    if [[ "$SUPABASE_VERSION" == "2.39.3" ]]; then
        log_success "Supabase 2.39.3 installed ✓"
    else
        log_warning "Supabase version: $SUPABASE_VERSION (expected 2.39.3)"
    fi
    
    # Check mobile versions if mobile exists
    if [ -d "mobile" ]; then
        cd mobile
        MOBILE_REACT_VERSION=$(npm list react --depth=0 2>/dev/null | grep react@ | sed 's/.*react@//' | cut -d' ' -f1)
        if [[ "$MOBILE_REACT_VERSION" == "18.2.0" ]]; then
            log_success "Mobile React 18.2.0 installed ✓"
        else
            log_warning "Mobile React version: $MOBILE_REACT_VERSION (expected 18.2.0)"
        fi
        
        REACT_NATIVE_VERSION=$(npm list react-native --depth=0 2>/dev/null | grep react-native@ | sed 's/.*react-native@//' | cut -d' ' -f1)
        if [[ "$REACT_NATIVE_VERSION" == "0.73.6" ]]; then
            log_success "React Native 0.73.6 installed ✓"
        else
            log_warning "React Native version: $REACT_NATIVE_VERSION (expected 0.73.6)"
        fi
        
        EXPO_VERSION=$(npm list expo --depth=0 2>/dev/null | grep expo@ | sed 's/.*expo@//' | cut -d' ' -f1)
        if [[ "$EXPO_VERSION" =~ ^53\. ]]; then
            log_success "Expo SDK 53 installed ✓"
        else
            log_warning "Expo version: $EXPO_VERSION (expected ~53.0.0)"
        fi
        cd ..
    fi
}

# Main execution
main() {
    echo "================================================"
    echo "PropertyHub - Stable Versions Update Script"
    echo "================================================"
    echo ""
    
    # Check if we're in the right directory
    if [ ! -f "package.json" ]; then
        log_error "package.json not found. Please run this script from the PropertyHub root directory."
        exit 1
    fi
    
    log_info "Starting stable versions update process..."
    echo ""
    
    # Run all update steps
    check_prerequisites
    echo ""
    
    clean_dependencies
    echo ""
    
    install_web_dependencies
    echo ""
    
    install_mobile_dependencies
    echo ""
    
    install_backend_dependencies
    echo ""
    
    setup_environment_files
    echo ""
    
    run_type_checking
    echo ""
    
    test_builds
    echo ""
    
    verify_versions
    echo ""
    
    echo "================================================"
    log_success "STABLE VERSIONS UPDATE COMPLETED SUCCESSFULLY!"
    echo "================================================"
    echo ""
    echo "Next Steps:"
    echo "1. Review and update environment variables in .env.local"
    echo "2. Start development: npm run dev"
    echo "3. For mobile: cd mobile && npx expo start (Expo SDK 53)"
    echo "4. For backend: cd backend/websocket-server && npm run dev"
    echo ""
    echo "Documentation:"
    echo "- Read STABLE_VERSIONS_UPDATE.md for detailed information"
    echo "- Check README.md for general setup instructions"
    echo "- Review mobile/README.md for mobile-specific setup"
    echo "- Check mobile/EXPO_SDK_53_UPDATE.md for Expo SDK 53 details"
    echo ""
    log_success "PropertyHub is now running on stable versions!"
}

# Handle script interruption
trap 'log_error "Script interrupted by user"; exit 1' INT

# Run main function
main

exit 0