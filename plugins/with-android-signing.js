const { withAppBuildGradle } = require('expo/config-plugins');

const MARKER = 'UANGKU_RELEASE_SIGNING';

/**
 * Adds an optional release signing config to the generated Android project.
 *
 * When UANGKU_KEYSTORE_FILE is present at Gradle time, the release APK is
 * signed with that keystore. Otherwise Expo's debug keystore is used so the
 * GitHub Actions artifact remains installable for testing.
 */
module.exports = function withAndroidSigning(config) {
  return withAppBuildGradle(config, (gradleConfig) => {
    if (gradleConfig.modResults.language !== 'groovy') {
      throw new Error('with-android-signing only supports Groovy build.gradle files');
    }

    let contents = gradleConfig.modResults.contents;
    if (contents.includes(MARKER)) {
      return gradleConfig;
    }

    if (!/android\s*\{/.test(contents)) {
      throw new Error('Could not find the android block in build.gradle');
    }

    contents = contents.replace(
      /android\s*\{/,
      `android {
    // ${MARKER}
    def uangkuKeystoreFile = System.getenv("UANGKU_KEYSTORE_FILE")
    def uangkuHasReleaseKey = uangkuKeystoreFile != null && !uangkuKeystoreFile.trim().isEmpty()
`
    );

    contents = contents.replace(
      /signingConfigs\s*\{/,
      `signingConfigs {
        release {
            if (uangkuHasReleaseKey) {
                storeFile file(uangkuKeystoreFile)
                storePassword System.getenv("UANGKU_KEYSTORE_PASSWORD")
                keyAlias System.getenv("UANGKU_KEY_ALIAS")
                keyPassword System.getenv("UANGKU_KEY_PASSWORD")
            }
        }
`
    );

    const buildTypesIndex = contents.indexOf('buildTypes {');
    if (buildTypesIndex === -1) {
      throw new Error('Could not find buildTypes in build.gradle');
    }

    const releaseIndex = contents.indexOf('release {', buildTypesIndex);
    if (releaseIndex === -1) {
      throw new Error('Could not find the release build type in build.gradle');
    }

    const beforeRelease = contents.slice(0, releaseIndex);
    let releaseAndAfter = contents.slice(releaseIndex);

    if (!releaseAndAfter.includes('signingConfig signingConfigs.debug')) {
      throw new Error('Could not find the release signingConfig in build.gradle');
    }

    releaseAndAfter = releaseAndAfter.replace(
      'signingConfig signingConfigs.debug',
      'signingConfig uangkuHasReleaseKey ? signingConfigs.release : signingConfigs.debug'
    );

    gradleConfig.modResults.contents = beforeRelease + releaseAndAfter;
    return gradleConfig;
  });
};
