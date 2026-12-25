// rules taken from:
// * https://git-scm.com/docs/gitignore#_pattern_format
// * https://linuxize.com/post/gitignore-ignoring-files-in-git/
// * https://github.com/git/git/blob/master/wildmatch.c

const NAMED_CHARACTER_CLASSES = [
  "alnum",
  "alpha",
  "blank",
  "cntrl",
  "digit",
  "graph",
  "lower",
  "print",
  "punct",
  "space",
  "upper",
  "xdigit",
].map((name) => seq("[:", field("name", name), ":]"));

module.exports = grammar({
  name: "gitignore",
  extras: ($) => [],
  // Both need to see past the next character.
  externals: ($) => [$._space, $._trailing_dash],
  rules: {
    // The last line may lack a newline.
    document: ($) => seq(repeat(seq(optional($._content), $._newline)), optional($._content)),

    // A `#` is a comment only at the start of a line; anywhere else it is an
    // ordinary pattern character.
    _content: ($) => choice($.comment, $.pattern),

    comment: ($) => /#[^\n]*/,

    pattern: ($) =>
      seq(
        optional(alias("!", $.negation)),
        choice(
          seq(
            optional(field("relative_flag", $._directory_separator)),
            $._pattern,
            repeat(seq(field("relative_flag", $._directory_separator), $._pattern)),
            optional(field("directory_flag", $._directory_separator)),
          ),
          // A lone separator matches nothing, but files carry it.
          field("relative_flag", $._directory_separator),
        ),
      ),

    _directory_separator: ($) => choice($.directory_separator, $.directory_separator_escaped),
    directory_separator: ($) => "/",
    directory_separator_escaped: ($) => "\\/",

    _pattern: ($) =>
      repeat1(
        choice($.pattern_char, alias($._space, $.pattern_char), $.pattern_char_escaped, $._wildcard, $.bracket_expr),
      ),

    pattern_char: ($) => /[^\n/*?]/,

    // An escaped space outranks the newline token, which starts with spaces.
    pattern_char_escaped: ($) => seq("\\", token.immediate(prec(1, /[^\n/]/))),

    _wildcard: ($) =>
      choice(
        alias("?", $.wildcard_char_single),
        alias("*", $.wildcard_chars),
        alias("**", $.wildcard_chars_allow_slash),
      ),

    bracket_expr: ($) =>
      seq(
        "[",
        optional(alias(choice("!", "^"), $.bracket_negation)),
        choice(seq($._bracket_pattern_closing_bracket, repeat($._bracket_pattern)), repeat1($._bracket_pattern)),
        // A `-` before the closing bracket stands for itself.
        optional(alias($._trailing_dash, $.bracket_char)),
        "]",
      ),

    _bracket_pattern: ($) => choice($._bracket_char, $.bracket_range, $.bracket_char_class),

    _bracket_pattern_closing_bracket: ($) =>
      choice($._bracket_char_closing_bracket, alias($._bracket_range_closing_bracket, $.bracket_range)),
    _bracket_char_closing_bracket: ($) => alias("]", $.bracket_char),
    _bracket_range_closing_bracket: ($) => seq($._bracket_char_closing_bracket, "-", $._bracket_char),

    _bracket_char: ($) => choice($.bracket_char, $.bracket_char_escaped),
    bracket_char: ($) => /[^\n/\]]/,
    bracket_char_escaped: ($) => seq("\\", token.immediate(prec(1, /[^\n/]/))),

    bracket_range: ($) => seq($._bracket_char, "-", $._bracket_char),

    bracket_char_class: ($) => choice(...NAMED_CHARACTER_CLASSES),

    // Unescaped trailing spaces are not part of the pattern, so they belong to
    // the line ending. The longer match wins over `pattern_char`.
    _newline: ($) => / *\r?\n/,
  },
});
