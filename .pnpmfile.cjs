const win32PkgByArch = {
  x64: "@esbuild/win32-x64",
  arm64: "@esbuild/win32-arm64",
  ia32: "@esbuild/win32-ia32",
};

const win32Pkg =
  process.platform === "win32" ? win32PkgByArch[process.arch] : null;

module.exports = {
  hooks: {
    readPackage(pkg) {
      if (win32Pkg && pkg.name === "esbuild") {
        pkg.dependencies = pkg.dependencies ?? {};
        if (!pkg.dependencies[win32Pkg]) {
          pkg.dependencies[win32Pkg] = pkg.version;
        }
      }
      return pkg;
    },
  },
};
