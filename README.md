# PWDR Track

_A social ski tracker_

[Project Proposal](docs/project-proposal/PROPOSAL.md)

[Project Pitch](https://markusharnusek.github.io/PWDR-Track-Hosting/)

## Table of Contents

> [!IMPORTANT]  
> `database/` and `mock/` are very bare drafts and still need review as planning carries on

```text
PWDR-Track/
├── AGENTS.md                  # Entry point for AI agents, points to CLAUDE.md
├── CLAUDE.md                  # Project instructions for Claude Code
├── README.md                  # This file
├── app/
│   ├── backend/               # Node.js and Express API with PostgreSQL
│   │   └── BACKEND.md
│   └── frontend/              # Expo app (React Native) for Android and web
│       └── FRONTEND.md
└── docs/
    ├── database/
    │   ├── CONVENTIONS.md           # Naming, types and ids for all tables
    │   ├── ENTITIES.md              # Overview of all entities
    │   ├── ERD.md                   # Entity relationship diagram
    │   ├── RESORT-INFORMATION.md
    │   ├── SEASON-STATISTICS.md
    │   ├── SHARING-PERMISSIONS.md   # Private, friends-only and public access rules
    │   └── entities/                # One document per table
    ├── design/
    │   ├── COLOR-PALETTE.md         # The only allowed colors
    │   ├── color-palette-mockup.pdf
    │   └── logo.png
    ├── features/
    │   ├── FEATURE_GROUPS.md
    │   └── SOCIAL_SYSTEM.md
    ├── mindmap/
    │   ├── mindmap.png
    │   └── mindmap.puml
    ├── mock/
    │   ├── desktop/                 # Desktop mock-ups, one image per frame
    │   └── mobile/                  # Mobile mock-ups and component boards
    ├── pitch/
    │   ├── .gitignore
    │   ├── Readme.md                # Guide to reveal.js presentations
    │   ├── SLIDES.md                # Pitch slides
    │   ├── index.html
    │   ├── package.json
    │   └── images/
    │       ├── project-triangle.png
    │       └── project-triangle.puml
    └── project-proposal/
        └── PROPOSAL.md              # Project proposal
```


