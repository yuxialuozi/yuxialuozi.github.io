---
title: Understanding Linux
description: A record of my Linux learning journey, from the kernel boundary to the command line.
date: 2026-12-02
category: Linux
tags:
  - Linux
  - Arch Linux
  - Systems
draft: false
---

## Introduction

Linux 是一个开源操作系统内核，也是一个由无数开发者共同维护的工程协作体。Its influence reaches far beyond servers: Android, embedded devices, cloud infrastructure, and the laptop I use every day all depend on it.

This note is not a complete Linux manual. It is a map of the concepts I return to whenever I need to understand what the system is actually doing.

![A minimal Vim-inspired terminal workspace with a file tree and source buffer](./images/terminal-workflow.svg)

> The command line is not a collection of tricks. It is a small language for composing programs.

## The shape of the system

At a high level, Linux separates user space from kernel space. Applications run in user space and request privileged operations through system calls. The kernel owns hardware access, memory management, process scheduling, and the network stack.

| Layer | Responsibility | Examples |
| --- | --- | --- |
| User space | Application logic and tooling | shell, editor, browser |
| System call interface | Controlled kernel entry points | `open`, `read`, `fork` |
| Kernel | Resources and isolation | scheduler, VFS, net |
| Hardware | CPU, memory, devices | disk, NIC, GPU |

This boundary matters because most performance and security questions eventually become questions about who has access to which resource, and through which interface.

### Processes are trees

Every process except the initial one is created by another process. That parent-child relationship makes process trees a useful debugging tool:

```bash
ps -eo pid,ppid,stat,comm --sort=pid | head
pstree -p | head -n 30
```

When a service behaves strangely, I first ask three questions:

1. Which process is running?
2. Who started it, and with which environment?
3. Which files and sockets does it hold open?

The answers usually narrow the search much faster than reading logs in isolation.

## Files, descriptors, and streams

Unix-like systems expose many resources as files. Regular files, directories, pipes, sockets, and devices all participate in the virtual file system. The same abstraction is why shell composition feels natural.

```bash
printf 'alpha\nbeta\ngamma\n' \
  | sort -r \
  | sed 's/^/[log] /'
```

File descriptors are the process-level handles behind those abstractions. Standard input, standard output, and standard error are descriptors `0`, `1`, and `2`. Redirection changes where those handles point without changing the program itself.

### A tiny diagnostic loop

When a disk is full, the useful question is not only “which directory is large?” The real question is “which process is still writing?” A quick loop looks like this:

```bash
df -h /
du -xhd1 /var 2>/dev/null | sort -h | tail
lsof +L1 2>/dev/null | head
```

The `+L1` option reveals deleted files that are still held open. This is a common reason why `du` and `df` disagree.

## Boot and services

The boot sequence is a handoff between firmware, the bootloader, the kernel, and an init system. On Arch Linux the path is usually UEFI → systemd-boot or GRUB → kernel → initramfs → systemd.

```bash
systemctl --failed
journalctl -b -p err --no-pager
systemd-analyze blame | head
```

These commands are a starting point, not a conclusion. I try to read the actual unit graph before changing a service:

```ini
[Unit]
Description=Example background worker
After=network-online.target
Wants=network-online.target

[Service]
ExecStart=/usr/local/bin/example-worker
Restart=on-failure
RestartSec=3

[Install]
WantedBy=multi-user.target
```

## What I keep learning

Linux rewards curiosity, but it punishes guesses. The most reliable workflow I have found is:

1. Observe the current state.
2. Form a small hypothesis.
3. Change one thing.
4. Verify the result.
5. Write down the useful part.

The last step is why this blog exists. A command that solved a problem today is easy to forget tomorrow. A short, concrete note makes the next encounter cheaper.

## References

- [The Linux Kernel documentation](https://docs.kernel.org/)
- [Arch Wiki: systemd](https://wiki.archlinux.org/title/systemd)
- [The Linux Programming Interface](https://man7.org/tlpi/)
