#include "tree_sitter/alloc.h"
#include "tree_sitter/parser.h"

#include <string.h>

enum TokenType { SPACE, TRAILING_DASH };

typedef struct {
  // Spaces left in a run that is already known to sit inside a pattern.
  uint32_t spaces;
} Scanner;

void *tree_sitter_gitignore_external_scanner_create(void) {
  return ts_calloc(1, sizeof(Scanner));
}

void tree_sitter_gitignore_external_scanner_destroy(void *payload) {
  ts_free(payload);
}

unsigned tree_sitter_gitignore_external_scanner_serialize(void *payload,
                                                          char *buffer) {
  Scanner *scanner = payload;
  memcpy(buffer, &scanner->spaces, sizeof(scanner->spaces));
  return sizeof(scanner->spaces);
}

void tree_sitter_gitignore_external_scanner_deserialize(void *payload,
                                                        const char *buffer,
                                                        unsigned length) {
  Scanner *scanner = payload;
  scanner->spaces = 0;
  if (length == sizeof(scanner->spaces)) {
    memcpy(&scanner->spaces, buffer, sizeof(scanner->spaces));
  }
}

// Emits one space of a pattern. Spaces that end a line are left to the line
// ending. The run is measured once, as looking past it at every space would be
// quadratic.
static bool scan_space(Scanner *scanner, TSLexer *lexer) {
  lexer->advance(lexer, false);
  lexer->mark_end(lexer);
  lexer->result_symbol = SPACE;
  if (scanner->spaces > 0) {
    scanner->spaces--;
    return true;
  }
  uint32_t rest = 0;
  while (lexer->lookahead == ' ') {
    lexer->advance(lexer, false);
    rest++;
  }
  if (lexer->lookahead == '\r') {
    lexer->advance(lexer, false);
  }
  if (lexer->lookahead == '\n') {
    return false;
  }
  scanner->spaces = rest;
  return true;
}

bool tree_sitter_gitignore_external_scanner_scan(void *payload, TSLexer *lexer,
                                                 const bool *valid_symbols) {
  // Error recovery accepts every symbol; the internal lexer serves it better.
  if (valid_symbols[SPACE] && valid_symbols[TRAILING_DASH]) {
    return false;
  }
  if (valid_symbols[SPACE] && lexer->lookahead == ' ') {
    return scan_space(payload, lexer);
  }
  if (valid_symbols[TRAILING_DASH] && lexer->lookahead == '-') {
    lexer->advance(lexer, false);
    lexer->mark_end(lexer);
    lexer->result_symbol = TRAILING_DASH;
    return lexer->lookahead == ']';
  }
  return false;
}
