# Home Inventory PWA - Architecture & Implementation Plan

## Background & Motivation
The goal is to develop an offline-capable, responsive Progressive Web Application (PWA) to track household items. The system will track item types, locations, descriptions, values, models, serial numbers, and age. It features AI-powered value estimation, offline capabilities with encrypted local caching, barcode/RFID scanning, and role-based access control (Admin/User). The application will be backed by Appwrite.

## Architecture Overview

### Tech Stack
- **Frontend Framework:** Angular (Latest), following strict guidelines (Standalone components, Signals, Native Control Flow).
- **UI Library:** Angular Material 3.
- **PWA Capabilities:** `@angular/service-worker` for caching assets and providing offline shell capabilities.
- **Backend/BaaS:** Appwrite (Authentication, Database, Storage).
- **Local Storage & Sync:** RxDB with encrypted local collections and custom replication plugins to synchronize with Appwrite.
- **AI Integration:** Google Gemini API (or similar) integrated via a backend function or direct API call (with secure key management) for value estimation.
- **Scanner:** `html5-qrcode` or a standard Web Barcode Detection API.
- **Unit Testing:** Vitest.
- **E2E Testing:** Playwright.

## Core Features & Implementation Details

### 1. Data Models
- **User:** ID, Name, Role (Admin, User).
- **Location:** ID, Name (e.g., Office, Kitchen), Description.
- **Item:** 
  - ID, Name, Description.
  - LocationID (Reference).
  - Type/Category.
  - Model Number, Serial Number.
  - Acquisition Date (Age), Current Value, Garage Sale Value.
  - IsGarageSaleItem (Boolean).
  - Images (Array of Appwrite Storage URLs).
  - RFID/Barcode Identifier.
  - OwnerID (User Reference).

### 2. Offline-First & Data Sync (RxDB + Appwrite)
- **Local Database:** Initialize RxDB on application start. Define schema matching the Appwrite collections.
- **Encryption:** Use RxDB's encryption plugin (AES) with a securely derived key (e.g., derived from user authentication token or a local secure vault) to encrypt local data.
- **Sync Mechanism:** Implement an RxDB replication state that:
  1.  Listens to local RxDB changes and pushes to Appwrite API.
  2.  Polls or subscribes (via Appwrite Realtime) to Appwrite changes to pull updates into RxDB.
  3.  Handles conflict resolution (typically server wins or timestamp-based).
- **UI State:** The Angular UI will *only* read from RxDB via Signals (`rxdb.collection.find().$.pipe(...)` converted to Signals using `toSignal`).

### 3. User Interface (Angular Material 3)
- **Mobile-First Design:** Use CSS grid/flexbox to ensure the app works flawlessly on mobile devices before scaling to desktop.
- **Dashboard:** Display total estimated household value, quick actions (Add Item, Scan Item).
- **Item List/Grid:** Virtual scrolling or pagination, filters for location, type, and garage sale items.
- **Forms:** Reactive Forms for adding/editing items. Integration with device camera for adding multiple pictures.

### 4. AI Value Estimation
- Create an `AiEstimationService`.
- **Workflow:** User provides text description and/or pictures -> Service sends data to AI API -> AI returns a JSON structure containing `estimatedCurrentValue`, `estimatedGarageSaleValue`, and `confidenceScore` -> Form is auto-filled.

### 5. Barcode & RFID Scanning
- Implement a `ScannerComponent` using `html5-qrcode`.
- Allows quick lookup of items by scanning their barcode or QR code.
- Provide a UI flow to assign a newly scanned barcode to an existing item.

### 6. Security and Roles
- **Appwrite Auth:** Handle user login/registration.
- **Role-Based Access:** 
  - Admins can manage all items and users.
  - Users can manage their own items or view shared household items.
- **Route Guards:** Implement Angular Route Guards to protect admin sections.

### 7. Testing Strategy
- **Unit Tests:** Use Vitest. Mock RxDB and Appwrite services to test component logic and state management.
- **E2E Tests:** Playwright. Cover critical user flows (Login, Add Item offline, Sync, View Dashboard).
- **Accessibility:** Ensure Playwright tests include `@axe-core/playwright` checks to enforce WCAG AA minimums.

## Phased Development Plan

**Phase 1: Project Setup & Foundation**
- Scaffold Angular project, install Material 3, Vitest, Playwright.
- Configure Appwrite project, collections, and storage buckets.
- Setup RxDB schema, local encryption, and basic synchronization boilerplate.

**Phase 2: Core Entity Management**
- Implement Authentication flows (Login/Register).
- Build the Location and Item management pages (CRUD operations).
- Integrate camera for image uploads.

**Phase 3: Scanning & AI Integration**
- Integrate barcode/RFID scanner component.
- Implement `AiEstimationService` and integrate it into the Item form.

**Phase 4: Refinement & PWA**
- Implement PWA Service Worker for offline asset caching.
- Refine the offline sync experience (Sync status indicators).
- Comprehensive UI/UX review for Lighthouse scoring and AXE checks.

## Code Standards (per GEMINI.md)
- All components will be Standalone.
- State will be managed strictly using Angular Signals (`signal`, `computed`).
- Native control flow (`@if`, `@for`) will be used exclusively.
- `NgOptimizedImage` will be used for displaying item pictures.
- Strict TypeScript (`noImplicitAny`, etc.).
\ No newline at end of file