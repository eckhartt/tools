/** @type {import('knip').KnipConfig} */
export default {
  ignoreExportsUsedInFile: { interface: true, type: true },
  // An ignore that no longer matches anything fails, so that the list cannot go stale.
  treatConfigHintsAsErrors: true,
};
