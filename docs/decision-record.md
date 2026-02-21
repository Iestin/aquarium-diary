# Mobile App Strategy Decision Record

## Decision
We choose **Capacitor** as the mobile app strategy for targeting Android and iPad.

## Rationale
Capacitor provides a good middle ground between effort and native capabilities. It allows us to wrap our existing Next.js/web app in a native shell, producing real Android APK and iOS IPA files. This approach:
- Leverages our existing codebase
- Enables app store distribution
- Provides access to native APIs
- Requires minimal rewrite compared to a full React Native implementation
- Is more cost-effective than a complete rewrite

## Acceptance Criteria Met
- [x] Documented trade-offs for each option
- [x] Decision made and recorded with rationale
- [x] Chosen approach communicated to the team

## Implementation Plan
1. Integrate Capacitor into the existing Next.js project
2. Configure native plugins as needed
3. Test on Android and iOS devices
4. Prepare for app store submission