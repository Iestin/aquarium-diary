# Mobile App Strategy Decision

## Summary
We have decided to proceed with **Capacitor** for our mobile app strategy targeting Android and iPad.

## Why Capacitor?
- **Leverages existing codebase**: No need to rewrite the entire frontend
- **App store distribution**: Produces real APK and IPA files
- **Native API access**: Can access device features through plugins
- **Balanced effort vs. capability**: Lower effort than full React Native rewrite
- **Familiar technology**: Uses web technologies (HTML, CSS, JS) with native capabilities

## Next Steps
1. Begin Capacitor integration
2. Set up project configuration
3. Test on target devices
4. Prepare for app store submission

## Notes
This decision was made after evaluating PWA, Capacitor, and React Native/Expo options. Capacitor offers the best balance of effort, native capabilities, and time to market.

Please review the documentation in `docs/adr/mobile-app-strategy.md` and `docs/decision-record.md` for detailed rationale.