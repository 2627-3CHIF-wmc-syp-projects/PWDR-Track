// Points Gradle at a newer SDK CMake on Windows.
// The default CMake 3.22.1 ships Ninja 1.10.2, which ignores LongPathsEnabled and fails
// to build react-native-worklets in deep project paths (MAX_PATH). Newer SDK CMake
// releases ship a long-path-aware Ninja. Requires LongPathsEnabled=1 in the registry.
const { withDangerousMod } = require('expo/config-plugins');
const fs = require('fs');
const path = require('path');

module.exports = function withWindowsCmake(config) {
  return withDangerousMod(config, [
    'android',
    (cfg) => {
      if (process.platform !== 'win32') return cfg;

      const sdkDir =
        process.env.ANDROID_HOME ||
        process.env.ANDROID_SDK_ROOT ||
        path.join(process.env.LOCALAPPDATA || '', 'Android', 'Sdk');
      const cmakeRoot = path.join(sdkDir, 'cmake');
      if (!fs.existsSync(cmakeRoot)) return cfg;

      const newest = fs
        .readdirSync(cmakeRoot)
        .filter((v) => /^\d+\.\d+\.\d+$/.test(v) && Number(v.split('.')[0]) >= 4)
        .sort((a, b) => b.localeCompare(a, undefined, { numeric: true }))[0];
      if (!newest) return cfg;

      const toProp = (p) => p.replace(/\\/g, '/');
      const file = path.join(cfg.modRequest.platformProjectRoot, 'local.properties');
      const lines = fs.existsSync(file)
        ? fs.readFileSync(file, 'utf8').split(/\r?\n/).filter((l) => l && !/^(sdk|cmake)\.dir=/.test(l))
        : [];
      lines.push(`sdk.dir=${toProp(sdkDir)}`, `cmake.dir=${toProp(path.join(cmakeRoot, newest))}`);
      fs.writeFileSync(file, lines.join('\n') + '\n');
      return cfg;
    },
  ]);
};
