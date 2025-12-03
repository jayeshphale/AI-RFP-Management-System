#!/bin/bash

# AI-Powered RFP Management System - Startup Script
# This script helps with initial setup and running the system

set -e

echo "================================"
echo "AI RFP Management System Startup"
echo "================================"
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}✓${NC} $1"
}

print_error() {
    echo -e "${RED}✗${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}!${NC} $1"
}

# Check prerequisites
echo "Checking prerequisites..."
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed"
    echo "Please install Node.js from https://nodejs.org/"
    exit 1
fi
print_status "Node.js found: $(node --version)"

# Check npm
if ! command -v npm &> /dev/null; then
    print_error "npm is not installed"
    exit 1
fi
print_status "npm found: $(npm --version)"

# Check MongoDB
if command -v mongod &> /dev/null; then
    print_status "MongoDB found: $(mongod --version | head -n 1)"
else
    print_warning "MongoDB not found - using MongoDB Atlas assumed"
fi

echo ""
echo "================================"
echo "Setting up Backend..."
echo "================================"
echo ""

# Backend setup
cd backend

# Check if .env exists
if [ ! -f .env ]; then
    if [ -f .env.example ]; then
        print_warning "Creating .env from .env.example"
        cp .env.example .env
        print_warning "Please edit backend/.env with your credentials:"
        echo "  - MONGODB_URI"
        echo "  - OPENAI_API_KEY"
        echo "  - EMAIL_USER, EMAIL_PASSWORD, etc."
        echo ""
    else
        print_error ".env file not found and no .env.example to copy"
        exit 1
    fi
fi

# Install dependencies
if [ ! -d "node_modules" ]; then
    print_status "Installing backend dependencies..."
    npm install
    print_status "Backend dependencies installed"
else
    print_status "Backend dependencies already installed"
fi

echo ""
echo "================================"
echo "Setting up Frontend..."
echo "================================"
echo ""

# Frontend setup
cd ../frontend/vite-project

# Check if .env exists
if [ ! -f .env ]; then
    if [ -f .env.example ]; then
        print_warning "Creating .env from .env.example"
        cp .env.example .env
        print_status "Frontend .env created"
    fi
fi

# Install dependencies
if [ ! -d "node_modules" ]; then
    print_status "Installing frontend dependencies..."
    npm install
    print_status "Frontend dependencies installed"
else
    print_status "Frontend dependencies already installed"
fi

cd ../..

echo ""
echo "================================"
echo "Setup Complete!"
echo "================================"
echo ""
echo "Next steps:"
echo ""
echo "1. Edit your .env files with credentials:"
echo "   backend/.env - MongoDB URI, OpenAI API key, Gmail credentials"
echo ""
echo "2. Make sure MongoDB is running:"
echo "   mongod"
echo ""
echo "3. Start the backend (Terminal 1):"
echo "   cd backend && npm run dev"
echo ""
echo "4. Start the frontend (Terminal 2):"
echo "   cd frontend/vite-project && npm run dev"
echo ""
echo "5. Open browser:"
echo "   http://localhost:5173"
echo ""
echo "6. (Optional) Seed sample data:"
echo "   cd backend && npm run seed"
echo ""
echo "For more help, see:"
echo "  - QUICKSTART.md (5-minute setup)"
echo "  - SETUP.md (detailed setup)"
echo "  - README.md (complete documentation)"
echo ""
