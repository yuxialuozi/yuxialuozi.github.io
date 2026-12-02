---
title: Building a CLI Tool with Go
description: Notes on designing a small, predictable command-line tool with Go and the standard library.
date: 2026-11-26
category: Backend
tags:
  - Go
  - CLI
  - Tooling
draft: false
---

## Start with the command surface

好的 CLI 不是把函数名直接暴露成子命令。It should have a small vocabulary, predictable defaults, and output that behaves well in a pipeline.

For this example, the tool has one job: read a list of paths and print a compact summary.

```bash
tl scan ./notes --format=json
```

Before writing code, I define the contract:

- Exit `0` when every input was processed.
- Exit `1` for expected runtime failures.
- Write machine-readable data to stdout.
- Write diagnostics to stderr.
- Never require a configuration file for the common case.

## Keep parsing boring

The standard library `flag` package is enough for a first version. A hand-rolled parser is only worth the cost when the command grammar is genuinely unusual.

```go
package main

import (
	"flag"
	"fmt"
	"os"
)

func main() {
	format := flag.String("format", "text", "output format: text or json")
	verbose := flag.Bool("verbose", false, "print progress to stderr")
	flag.Parse()

	if flag.NArg() == 0 {
		fmt.Fprintln(os.Stderr, "usage: tl scan [flags] <path>...")
		os.Exit(2)
	}

	if *verbose {
		fmt.Fprintf(os.Stderr, "scanning %d path(s)\n", flag.NArg())
	}

	if err := run(flag.Args(), *format); err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
}
```

The important part is not the parser. It is the explicit exit code and the separation between stdout and stderr.

## Separate commands from rendering

A useful shape is:

1. Parse input.
2. Perform the operation.
3. Return a typed result.
4. Render the result at the edge.

This makes the core testable without capturing terminal output. It also makes a future `--format=json` option a rendering concern instead of a second implementation of the command.

```go
type ScanResult struct {
	Files int      `json:"files"`
	Bytes int64    `json:"bytes"`
	Roots []string `json:"roots"`
}

func writeResult(w io.Writer, result ScanResult, format string) error {
	switch format {
	case "json":
		encoder := json.NewEncoder(w)
		encoder.SetIndent("", "  ")
		return encoder.Encode(result)
	case "text":
		_, err := fmt.Fprintf(w, "%d files, %d bytes\n", result.Files, result.Bytes)
		return err
	default:
		return fmt.Errorf("unknown format %q", format)
	}
}
```

## Test the contract

For command-line tools, the most valuable tests call the finished binary or a thin command function. They should assert the observable contract: arguments, stdout, stderr, and exit code.

| Test | What it protects |
| --- | --- |
| `--help` | Discoverability and stable usage text |
| Missing arguments | Correct exit code and diagnostics |
| Empty directory | Empty result without a crash |
| JSON output | Machine-readable compatibility |

The implementation can change freely as long as these properties remain true.

## Ship a small manual

A README is part of the interface. I keep four sections:

1. One-sentence purpose.
2. Install command.
3. Three common examples.
4. Exit codes and environment variables.

Anything longer belongs in a manual page or a dedicated document.

## Closing thought

Go makes it easy to build a CLI quickly. The harder work is deciding what the tool should refuse to do. A narrow tool with a clear contract stays useful much longer than a broad tool with an ambiguous one.
