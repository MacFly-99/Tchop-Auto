# Third-Party Licenses — Tchop Auto

This document lists the main third-party open source dependencies used by
the Tchop Auto platform, along with their respective licenses.

Tchop Auto itself is proprietary software — see the [LICENSE](./LICENSE)
file at the root of this repository. The proprietary license of Tchop Auto
does not affect the licenses of the dependencies listed below.

---

## Backend (Python)

Direct dependencies declared in `apps/backend/pyproject.toml`:

| Package                   | Version    | License      | Repository                                         |
| ------------------------- | ---------- | ------------ | -------------------------------------------------- |
| FastAPI                   | >= 0.166.0 | MIT          | https://github.com/fastapi/fastapi                 |
| SQLAlchemy                | >= 2.1.10  | MIT          | https://github.com/sqlalchemy/sqlalchemy           |
| Alembic                   | >= 1.20.1  | MIT          | https://github.com/sqlalchemy/alembic              |
| Pydantic                  | >= 2.x     | MIT          | https://github.com/pydantic/pydantic               |
| pydantic-settings         | >= 2.16.4  | MIT          | https://github.com/pydantic/pydantic-settings      |
| Uvicorn                   | >= 0.56.0  | BSD-3-Clause | https://github.com/encode/uvicorn                  |
| python-jose[cryptography] | >= 3.5.0   | MIT          | https://github.com/mpdavis/python-jose             |
| passlib[bcrypt]           | >= 1.9.6   | BSD-3-Clause | https://github.com/glic3rinu/passlib               |
| Pillow                    | >= 13.0.0  | HPND         | https://github.com/python-pillow/Pillow            |
| SlowAPI                   | >= 0.1.10  | MIT          | https://github.com/laurentS/slowapi                |
| APScheduler               | >= 3.11.3  | MIT          | https://github.com/agronholm/apscheduler           |
| python-multipart          | >= 0.0.34  | Apache-2.0   | https://github.com/Kludex/python-multipart         |
| email-validator           | >= 2.4.0   | CC0-1.0      | https://github.com/JoshData/python-email-validator |

---

## Frontend (Node.js / TypeScript)

Direct dependencies declared in `apps/frontend/package.json`:

| Package      | Version | License    | Repository                                  |
| ------------ | ------- | ---------- | ------------------------------------------- |
| Next.js      | 16.x    | MIT        | https://github.com/vercel/next.js           |
| React        | 19.x    | MIT        | https://github.com/facebook/react           |
| React DOM    | 19.x    | MIT        | https://github.com/facebook/react           |
| Tailwind CSS | 4.x     | MIT        | https://github.com/tailwindlabs/tailwindcss |
| Recharts     | 3.x     | MIT        | https://github.com/recharts/recharts        |
| lucide-react | 0.x     | ISC        | https://github.com/lucide-icons/lucide      |
| TypeScript   | 5.x     | Apache-2.0 | https://github.com/microsoft/TypeScript     |

---

## Transitive dependencies

The dependencies listed above may bring in their own transitive
dependencies. For a complete, machine-readable list with versions and
licenses, run:

- **Backend**: `cd apps/backend && uv tree` (or inspect `uv.lock`)
- **Frontend**: `pnpm licenses list` at the repository root

A full audit can also be run with:

```bash
# Backend
cd apps/backend
uv pip list

# Frontend
pnpm licenses list
```

---

## License summaries

### MIT License
Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to
deal in the Software without restriction, including without limitation the
rights to use, copy, modify, merge, publish, distribute, sublicense, and/or
sell copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND.

### BSD-3-Clause License

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are met:

- Redistributions of source code must retain the above copyright notice,
  this list of conditions and the following disclaimer.

- Redistributions in binary form must reproduce the above copyright notice,
  this list of conditions and the following disclaimer in the documentation
  and/or other materials provided with the distribution.

- Neither the name of the copyright holder nor the names of its contributors
  may be used to endorse or promote products derived from this software
  without specific prior written permission.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND.

### ISC License

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES.

### Apache License 2.0

Licensed under the Apache License, Version 2.0 (the "License"); you may not
use this software except in compliance with the License. You may obtain a
copy of the License at:

<http://www.apache.org/licenses/LICENSE-2.0>

Unless required by applicable law or agreed to in writing, software
distributed under the License is distributed on an "AS IS" BASIS, WITHOUT
WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.

### HPND License (Pillow)

Permission to use, copy, modify, and distribute this software and its
documentation for any purpose and without fee is hereby granted, provided
that the above copyright notice appear in all copies and that both that
copyright notice and this permission notice appear in supporting
documentation.

### CC0-1.0 (Public Domain Dedication)

The person who associated a work with this deed has dedicated the work to
the public domain by waiving all of his or her rights to the work worldwide
under copyright law, including all related and neighboring rights, to the
extent allowed by law.

---

## Notes

All listed dependencies use permissive licenses (MIT, BSD, ISC,
Apache-2.0, HPND, CC0). None of them use strong copyleft licenses (GPL,
AGPL) that would contaminate the proprietary code of Tchop Auto.

The license texts above are summaries. The authoritative, full text of
each license is available in the corresponding repository and/or in the
`node_modules/<package>/LICENSE` (frontend) or `.venv/lib/.../dist-info/LICENSE`
(backend) directories after installation.

For any question regarding third-party licensing, contact:
contact.matteo.devweb@gmail.com

---

*Last updated: December 26, 2026*
