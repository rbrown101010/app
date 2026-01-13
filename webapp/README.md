# iOS Screenshot Converter

A tool that converts your screenshots to the exact dimensions required for the iOS App Store.

## Features

- **All iOS Device Sizes**: Supports iPhone 6.9", 6.7", 6.5", 6.1", 5.5" and iPad 13", 12.9", 11"
- **Portrait & Landscape**: Toggle between orientations
- **Scaling Modes**:
  - Contain: Shows entire image with padding
  - Cover: Fills frame (may crop edges)
  - Stretch: Stretches to fill exactly
- **Custom Background Color**: Pick any color for padding areas
- **Batch Processing**: Upload multiple screenshots at once
- **Instant Download**: Download individual images or all at once

## App Store Requirements (2025)

Per Apple's latest guidelines:
- **Required**: iPhone 6.9" (1320 × 2868) and iPad 13" (2064 × 2752)
- **Format**: PNG, RGB, 72 DPI, no transparency
- Apple auto-scales from these sizes to smaller devices

## How to Use

1. Select target device size (iPhone 6.9" is pre-selected as required)
2. Choose portrait or landscape orientation
3. Select scaling mode (Contain recommended)
4. Pick background color for padding
5. Drop or upload your screenshots
6. Click "Convert" to process
7. Download your App Store-ready screenshots

## Tech Stack

- React + TypeScript
- Tailwind CSS
- Canvas API for image processing
