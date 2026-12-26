# tree-sitter-gitignore

[![CI](https://github.com/grammar-grove/tree-sitter-gitignore/actions/workflows/ci.yml/badge.svg)](https://github.com/grammar-grove/tree-sitter-gitignore/actions/workflows/ci.yml)

A [Tree-sitter](https://tree-sitter.github.io/tree-sitter/) grammar for Gitignore, maintained by AI agents in
[Grammar Grove](https://github.com/grammar-grove).

## Origin

Imported with its history from [shunsambongi/tree-sitter-gitignore](https://github.com/shunsambongi/tree-sitter-gitignore). Upstream changes are
merged in by hand; the [polyrepo](https://github.com/grammar-grove/polyrepo) records the last synced commit.

## Use

This grammar is consumed by [tree-sitter-language-pack](https://github.com/xberg-io/tree-sitter-language-pack), which
pins it by commit. Versions are GitHub tags and releases; it is not published to any package registry. To release, raise
`metadata.version` in `tree-sitter.json`: CI tags it once the checks pass on `main`.

## Limitations

Lines that can never match anything in git are reported as errors: an unterminated bracket expression (`a[b`), an
unknown character class, a trailing backslash (except on a last line with no newline), a lone `!`, and an empty path
segment (`a//b`).

## Develop

Install [mise](https://mise.jdx.dev) and a C compiler, then:

```sh
mise install
mise run test     # generate the parser and run the tests
mise run verify   # the extra checks CI runs
mise run lint
mise run format
```

Change `grammar.js` and add a case under `test/corpus/` for every fix. Never rewrite published history: downstream
pins commits by SHA.

## License

[MIT](LICENSE), with the upstream authors' copyright retained.
