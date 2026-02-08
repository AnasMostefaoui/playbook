/**
 * dependency-cruiser configuration
 *
 * Enforces module boundaries for feature-based modular architecture.
 * See: docs/architecture/module-boundaries.md
 * See: docs/architecture/dependency-rules.md
 *
 * Installation:
 *   npm install --save-dev dependency-cruiser
 *
 * Usage:
 *   npx depcruise src --config .dependency-cruiser.js
 *   npx depcruise src --include-only "^src" --output-type dot | dot -T svg > dependency-graph.svg
 */

module.exports = {
  forbidden: [
    // =================================================================
    // CIRCULAR DEPENDENCIES
    // =================================================================
    {
      name: "no-circular",
      comment: "Circular dependencies create tight coupling and initialization issues.",
      severity: "error",
      from: { pathNot: "^(node_modules)" },
      to: { circular: true }
    },

    // =================================================================
    // FEATURE BOUNDARIES
    // =================================================================
    {
      name: "no-feature-to-feature",
      comment: "Features should be independent. Use shared services in @core for cross-feature communication. See docs/architecture/module-boundaries.md#boundary-violations",
      severity: "error",
      from: { path: "^src/features/([^/]+)/" },
      to: {
        path: "^src/features/(?!\\1)[^/]+/"
      }
    },

    // =================================================================
    // LAYER BOUNDARIES
    // =================================================================
    {
      name: "no-shared-to-features",
      comment: "Shared components must be feature-agnostic. Move feature-specific logic to the feature module.",
      severity: "error",
      from: { path: "^src/shared/" },
      to: { path: "^src/features/" }
    },

    {
      name: "no-core-to-higher-layers",
      comment: "Core abstractions must be independent. Core provides infrastructure that features and shared depend on.",
      severity: "error",
      from: { path: "^src/core/" },
      to: { path: "^src/(features|shared)/" }
    },

    // =================================================================
    // PUBLIC API ENFORCEMENT
    // =================================================================
    {
      name: "respect-feature-public-api",
      comment: "Import from feature's index.ts, not internal files. This ensures encapsulation and enables safe refactoring.",
      severity: "warn",
      from: { pathNot: "^src/features/([^/]+)/" },
      to: {
        path: "^src/features/([^/]+)/(?!index)",
        pathNot: "\\.(test|spec)\\."
      }
    },

    // =================================================================
    // NODE_MODULES HYGIENE
    // =================================================================
    {
      name: "no-orphans",
      comment: "Files that are not reachable from entry points should be removed or properly imported.",
      severity: "warn",
      from: {
        orphan: true,
        pathNot: [
          "\\.d\\.ts$",
          "(^|/)\\.",
          "node_modules",
          "^src/types/",
          "\\.stories\\.",
          "\\.test\\.",
          "\\.spec\\."
        ]
      },
      to: {}
    },

    {
      name: "no-deprecated-core",
      comment: "Do not use deprecated Node.js core modules.",
      severity: "warn",
      from: {},
      to: {
        dependencyTypes: ["core"],
        path: [
          "^assert$",
          "^buffer$",
          "^child_process$",
          "^cluster$",
          "^crypto$",
          "^dgram$",
          "^dns$",
          "^domain$",
          "^events$",
          "^freelist$",
          "^fs$",
          "^http$",
          "^https$",
          "^module$",
          "^net$",
          "^os$",
          "^path$",
          "^process$",
          "^punycode$",
          "^querystring$",
          "^readline$",
          "^repl$",
          "^stream$",
          "^string_decoder$",
          "^sys$",
          "^timers$",
          "^tls$",
          "^tty$",
          "^url$",
          "^util$",
          "^v8$",
          "^vm$",
          "^zlib$"
        ]
      }
    }
  ],

  options: {
    // Do not follow into node_modules
    doNotFollow: {
      path: "node_modules"
    },

    // TypeScript configuration
    tsConfig: {
      fileName: "tsconfig.json"
    },

    // Precompile TypeScript before analysis
    tsPreCompilationDeps: true,

    // Include type-only imports in analysis
    exoticRequireStrings: [],

    // Reporter options
    reporterOptions: {
      text: {
        highlightFocused: true
      },
      dot: {
        collapsePattern: "node_modules/(@[^/]+/[^/]+|[^/]+)"
      },
      archi: {
        collapsePattern: "^(node_modules|packages|src|lib)/[^/]+|^[^/]+"
      }
    }
  }
};
