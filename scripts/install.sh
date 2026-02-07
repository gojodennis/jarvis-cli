#!/bin/bash

# Install script for Jarvis CLI

set -e

echo "Installing Jarvis CLI..."

# Build the project
npm run build

# Link globally
npm link

echo ""
echo "✓ Jarvis installed successfully!"
echo ""
echo "Usage:"
echo "  jarvis              - Start interactive mode"
echo "  jarvis \"command\"    - One-shot mode"
echo "  jarvis --greet      - Show greeting"
echo ""
echo "Optional: Add to ~/.bashrc for login greeting:"
echo "  echo 'jarvis --greet' >> ~/.bashrc"
echo ""
