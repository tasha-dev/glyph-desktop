import type { ThemeRegistration } from "shiki";

const redMonarchTheme: ThemeRegistration = {
  name: "red-monarch",
  type: "dark",
  colors: {
    "editor.background": "#191414",
    "editor.foreground": "#FFEAF2",
    "editorLineNumber.foreground": "#6F555F",
    "editorLineNumber.activeForeground": "#FF5F91",
    "editor.selectionBackground": "#3A1F29",
    "editor.lineHighlightBackground": "#21181D",
    "editorCursor.foreground": "#FF4D80",
    "editorWhitespace.foreground": "#3A1F29",
  },
  settings: [
    {
      settings: {
        foreground: "#FFEAF2",
        background: "#191414",
      },
    },

    // Comments
    {
      scope: ["comment", "punctuation.definition.comment"],
      settings: {
        foreground: "#6F555F",
        fontStyle: "italic",
      },
    },

    // Strings
    {
      scope: ["string", "string.quoted", "punctuation.definition.string"],
      settings: { foreground: "#F88AB0" },
    },

    // Numbers and constants
    {
      scope: [
        "constant.numeric",
        "constant.language",
        "constant.character",
        "constant.other",
      ],
      settings: { foreground: "#FFB3CA" },
    },

    // Keywords and storage
    {
      scope: [
        "keyword",
        "storage.type",
        "storage.modifier",
        "keyword.control",
        "keyword.operator",
      ],
      settings: {
        foreground: "#FF4D80",
      },
    },

    // Functions
    {
      scope: ["entity.name.function", "support.function", "meta.function-call"],
      settings: { foreground: "#FF6F9B" },
    },

    // Classes and types
    {
      scope: [
        "entity.name.type",
        "entity.name.class",
        "entity.name.namespace",
        "support.type",
        "support.class",
        "storage.type",
      ],
      settings: {
        foreground: "#F4618E",
      },
    },

    // Tags and attributes (HTML / JSX)
    {
      scope: ["entity.name.tag", "support.class.component"],
      settings: { foreground: "#FF6F9B" },
    },
    {
      scope: ["entity.other.attribute-name", "entity.other.attribute-name.jsx"],
      settings: { foreground: "#FFB3CA" },
    },

    // Variables and parameters
    {
      scope: ["variable", "variable.parameter", "meta.definition.variable"],
      settings: { foreground: "#FFEAF2" },
    },

    // Properties and object keys
    {
      scope: [
        "variable.other.property",
        "meta.object-literal.key",
        "support.type.property-name",
      ],
      settings: { foreground: "#F88AB0" },
    },

    // Operators and punctuation
    {
      scope: ["punctuation", "meta.brace", "keyword.operator"],
      settings: { foreground: "#B89AA7" },
    },

    // Operators
    {
      scope: ["keyword.operator"],
      settings: { foreground: "#FF5F91" },
    },

    // Regular expressions
    {
      scope: ["string.regexp"],
      settings: { foreground: "#FFD1DF" },
    },

    // Built-in constants and language variables
    {
      scope: [
        "constant.language.boolean",
        "constant.language.null",
        "constant.language.undefined",
      ],
      settings: { foreground: "#F4618E" },
    },

    // Invalid / errors
    {
      scope: ["invalid"],
      settings: {
        foreground: "#FFEAF2",
        background: "#D93665",
      },
    },

    // Markdown headings
    {
      scope: ["markup.heading"],
      settings: {
        foreground: "#FF4D80",
        fontStyle: "bold",
      },
    },
    {
      scope: ["markup.bold"],
      settings: {
        foreground: "#FFD1DF",
        fontStyle: "bold",
      },
    },
    {
      scope: ["markup.italic"],
      settings: {
        foreground: "#F88AB0",
        fontStyle: "italic",
      },
    },
  ],
};

export default redMonarchTheme;
