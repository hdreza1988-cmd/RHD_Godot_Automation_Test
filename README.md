# RHD Godot Automation Test

This repository is an isolated feasibility test for an AI-assisted Godot 4 development workflow.

## Goals

- Verify that project files can be created and updated through the connected development workflow.
- Verify headless Godot project import and startup through CI.
- Establish a shared Android/iOS project structure from the beginning.

## Scope and limitations

This is an automation test repository, not the production RHD game repository. A successful headless startup does not prove visual correctness, gameplay quality, Android APK export, or iOS export. iOS export requires macOS, Xcode, and valid Apple signing configuration.

## Security

Never commit API keys, passwords, signing certificates, provisioning profiles, or other secrets. Use repository or CI secrets for credentials.
