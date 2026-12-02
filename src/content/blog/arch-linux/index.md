---
title: Exploring Arch Linux
description: A practical tour of the Arch Linux installation mindset, from the live environment to a maintainable desktop.
date: 2026-11-20
category: Linux
tags:
  - Arch Linux
  - Desktop
  - KDE
draft: false
---

## Why Arch

Arch Linux 吸引我的不是“从零安装”的仪式感，而是系统的可解释性。 The package manager is small, the defaults are visible, and the wiki documents the machinery rather than hiding it.

That does not make Arch universally better. It makes it a good learning environment when I want to understand the layers between the kernel and the desktop.

## The install is a sequence of decisions

An Arch installation is less about memorizing commands and more about making explicit choices:

- UEFI or legacy boot.
- A single filesystem or separate `/home`.
- `systemd-boot` or GRUB.
- NetworkManager or `systemd-networkd`.
- A minimal window manager or a full desktop environment.

My current desktop is deliberately conservative: `systemd-boot`, ext4 on a small laptop, NetworkManager, and KDE Plasma. The interesting part is not the combination. It is knowing why each piece is there.

## Packages and the package manager

Pacman is fast, but the useful skill is reading package state.

```bash
pacman -Qqe | wc -l
pacman -Qdt
pacman -Qo /usr/bin/qv
```

The first command counts explicitly installed packages. The second finds orphaned dependencies. The third answers which package owns a file.

```bash
sudo pacman -Syu
sudo pacman -Rns package-name
```

The removal flags matter: `-Rns` removes dependencies that are no longer needed and avoids leaving configuration files behind. I still inspect the transaction before confirming it.

## Keep the configuration legible

Dotfiles are not valuable because they are extensive. They are valuable because they are understandable six months later.

```text
~/.config/
├── kwin/
│   └── kwinrc
├── alacritty/
│   └── alacritty.toml
├── nvim/
│   └── init.lua
└── systemd/
    └── user/
```

I prefer small files with comments over one generated configuration blob. A new machine should be reproducible without requiring me to remember a hidden bootstrap step.

## Maintenance is part of the design

Arch expects active maintenance. That is a tradeoff, not a bug. A simple monthly routine keeps the system predictable:

1. Read the Arch news before a large upgrade.
2. Update mirrors when downloads become slow.
3. Reboot after kernel and graphics stack updates.
4. Check failed services and the journal after rebooting.
5. Remove orphaned packages and old cached packages.

```bash
checkupdates
journalctl -b -p err --no-pager
systemctl --failed
```

## What I would tell a new user

Learn the package manager, the boot process, and how to read logs before customizing the appearance. A desktop that looks perfect but cannot recover from a failed update is not a good desktop.

Arch is a sharp tool. Sharp is useful when the hand holding it knows the direction.
