# Mobile Data Layer Selection

## Summary
We have decided to use SQLite via OPFS (Object Storage File System) for our mobile data layer solution targeting Android and iPad. This decision aligns with our offline-first approach, ensuring that all existing CRUD operations work correctly on mobile devices.

## Why SQLite via OPFS?
- **Persistence**: Ensures data persists between app launches.
- **Performance**: Provides efficient read/write operations suitable for mobile applications.
- **Compatibility**: Works seamlessly with Capacitor, allowing native access and performance optimizations.
- **Familiarity**: Leverages existing knowledge of SQLite, making it easier to integrate with the existing codebase.

## Implementation Details
- **wa-sqlite**: A WebAssembly-based SQLite implementation that can run in a web environment with access to OPFS.
- **IndexedDB (Dexie.js)**: As an alternative, IndexedDB is also a viable option for storing data locally. However, it requires more abstraction and configuration compared to SQLite.

## Migration Path from Existing Desktop Database
1. **Schema Conversion**: Convert the existing Prisma/SQLite schema to a format compatible with OPFS.
2. **Data Export**: Export all data from the current server-side SQLite database.
3. **Data Import**: Import the exported data into the new local SQLite database using OPFS.

## Steps for Implementation
1. **Install Required Packages**: