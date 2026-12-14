# Future Explorer | 未来志

![Future Explorer - Product Showcase](docs/screenshots/product-showcase.png)

*Illustrative product showcase based on the internal beta UI, with anonymized content.*


[中文](README.md) | **ENGLISH** | [日本語](README.ja.md)

### Education & Career Intelligence Platform

> Connecting education, career paths and labor market information.

## Why Future Explorer?

Future Explorer began as a personal project for my niece.

Throughout her school years, she has excelled academically within a relatively clear system of evaluation.

Beyond school, however, whether navigating the changes brought by AI or entering the workforce, she will encounter a world shaped by people with different values, interests and motivations.

People are perhaps the greatest variable in that world.

Learning to assess oneself objectively, understand how society works, and recognize one's abilities, interests and circumstances is a more complex and enduring challenge than achieving high grades.

Across the next thirty or forty years of her life, what will school entrance examinations really mean? How are universities, academic disciplines and careers connected?

By organizing this information, I hope to clear away some of the uncertainty and help her understand the opportunities, constraints and trade-offs behind each choice.

I do not expect her life to follow a straight path, nor do I regard a detour as a failure.

Rather than choosing the supposedly correct path for her, I hope she can understand the realities before her, make her own decisions and take responsibility for their consequences.

No one can live another person's life on their behalf.

Future Explorer is simply an attempt to put a map in her hands as she takes her first step into society.

## Overview

Future Explorer connects universities, academic majors, occupations and employers.

Starting with a selected city, the platform combines historical university admission data with a framework for employment outcomes and recruitment salary information.

It provides structured information rather than personalized admission recommendations.

## Project Status

| Item | Status |
|---|---|
| Mini Program | V1.0.1 Beta |
| CMS | V0.4 |
| Development stage | Internal testing |
| Initial coverage | 9 synthetic universities |
| Database | 19 relational tables |
| Academic major catalog | 883 records |
| Internal database snapshot | 3,331 records |

Employment and salary data collection remains in progress.

## Core Features

- Keyword and historical admission score range search
- University, major, occupation and company browsing
- Historical admission scores and ranking visualization
- Employment distribution charts
- Campus and experienced-hire salary visualization
- Local favorites without mandatory login
- CMS editing, review and audit workflow

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | WeChat Mini Program / JavaScript / WXML / WXSS |
| Backend | Node.js / Tencent CloudBase |
| Database | PostgreSQL 17 |
| CMS | HTML / CSS / JavaScript |
| Visualization | Canvas 2D |
| Authentication | CloudBase Authentication |
| Data Engineering | SQL / Python / JSON / CSV |
| Development | VS Code / Git / AI-assisted Development |

## Engineering Highlights

- Relational data modeling
- Historical and versioned academic data
- Source-oriented employment and salary structures
- Server-side identity and role verification
- Change requests and transactional review workflow
- SQL-based backup and Python data validation

## My Role

Independent product planning and AI-assisted full-stack implementation, including product requirements, information architecture, database modeling, frontend and backend development, CMS design, visualization, data import and migration planning.

## Repository Structure

- miniprogram/ — Mini Program frontend
- cms/ — Browser-based CMS
- cloudfunctions/ — Backend services
- database/ — Database definitions
- sample-data/ — Synthetic demonstration data
- docs/ — Technical documentation

## Data Principles

Traceable sources, informed decisions and clear separation between historical observations and future outcomes.

## Public Portfolio Edition

Production credentials, private records, embedded fonts and environment-specific configuration are excluded.

Independent deployment requires configuration and functional verification.

This is not a live production service.

## Technical Documentation

- [System Architecture](docs/architecture.md)
- [Database Architecture & ER Diagram](docs/database.md)
- [Data Dictionary](docs/data-dictionary.md)
- [Security & Data Governance](docs/security.md)
- [Deployment Guide](docs/deployment.md)
- [Data Engineering Pipeline](docs/data-pipeline.md)
