# ADR-001: Mobile App Strategy Decision

## Context
We need to decide on the mobile app strategy for targeting Android and iPad. The options are:
1. **PWA (Progressive Web App)**
2. **Capacitor**
3. **React Native / Expo**

## Decision
We choose **Capacitor** as the mobile app strategy.

## Rationale

### PWA
- **Pros**: Lowest effort, works on Android Chrome and iPad Safari, no app store distribution required.
- **Cons**: No app store distribution, limited native API access, not suitable for apps requiring deep native integration.

### Capacitor
- **Pros**: Wraps existing Next.js/web app in a native shell, produces real Android APK and iOS IPA, good middle ground, supports static export or hosted backend.
- **Cons**: Requires some setup and configuration, but minimal rewrite.

### React Native / Expo
- **Pros**: Most native feel.
- **Cons**: Full rewrite of frontend, significant development cost, longer time to market.

## Conclusion
Capacitor strikes the right balance between effort, native capabilities, and time to market. It allows us to leverage our existing Next.js codebase while providing the ability to distribute through app stores and access native APIs.

## Next Steps
- Implement Capacitor integration
- Test on Android and iOS devices
- Prepare for app store submission