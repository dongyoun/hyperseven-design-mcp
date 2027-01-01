# hyperseven-design

The command line and MCP server of [HyperSeven Design](https://hypersevenlabs.com/en/design), a page layout, drawing and photo editing app. An AI agent can build a poster, a brochure or a book from a JSON list, look at it, and export a print PDF. The person can open the same document in the app for macOS or Windows and go on by hand.

## Linux

Save this as `poster.json`:

```json
[
  {"op": "add_rect", "x": "-3mm", "y": "-3mm", "w": "216mm", "h": "203mm", "fill": "cmyk(90,70,20,40)", "stroke": "none"},
  {"op": "add_text", "x": "20mm", "y": "104mm", "w": "170mm", "h": "84mm", "paras": ["Open", "library day"], "size": "88pt", "leading": "94pt", "weight": 800, "fill": "cmyk(0,0,0,0)"},
  {"op": "add_text", "x": "20mm", "y": "216mm", "w": "170mm", "h": "30mm", "paras": ["Saturday 13 March", "10:00 to 17:00"], "size": "15pt", "leading": "24pt"}
]
```

```bash
npx -y hyperseven-design new poster.ond --board A4
npx -y hyperseven-design apply poster.ond poster.json -o look.png
npx -y hyperseven-design preflight poster.ond
npx -y hyperseven-design export poster.ond -o poster.pdf --standard x4
```

There is no install step. npm brings the program for your processor (x64 or arm64, about 30 MB) as a package of its own, so it also works on machines that can reach the npm registry and nothing else. It is one static program that needs no fonts and no graphics driver. There is no app window on Linux.

`npx -y hyperseven-design install` puts the program into `~/.local/opt/hyperseven-design`, for scripts and MCP clients that need a fixed path.

## macOS and Windows

Install the app first: https://hypersevenlabs.com/en/design . It runs on macOS 12 or later and on Windows 10 and 11 (x64). This package then finds it, and the commands above work the same way. If PowerShell answers `running scripts is disabled on this system`, write `npx.cmd` in place of `npx`.

In Windows PowerShell give a list of operations as a file, as above. It drops the quotes inside JSON on the command line.

## Connect it to an AI app

```bash
claude mcp add hyperseven-design "--" npx -y hyperseven-design mcp
codex mcp add hyperseven-design "--" npx -y hyperseven-design mcp
```

For other MCP clients:

```json
{ "mcpServers": { "hyperseven-design": { "command": "npx", "args": ["-y", "hyperseven-design", "mcp"] } } }
```

On Windows, connect the installed program itself. In PowerShell:

```powershell
claude mcp add hyperseven-design "--" "$env:LOCALAPPDATA\Programs\HyperSeven Design\hyperseven-design.exe" mcp
```

With the app, end with `mcp --app` to work in the document that is open in the app. The person allows the connection there and accepts or declines every change.

## What it opens and saves

- Opens IDML, AI, PSD, PDF, SVG, EPS, HWP, HWPX, DOCX, XLSX and common picture files. HEIC, AVIF and camera RAW open on a Mac only. It cannot open INDD: ask for an IDML copy.
- Exports PDF (PDF/X-4, PDF/X-1a, PDF/A, PDF/UA), PSD, IDML, SVG, EPUB, PNG, JPG, WebP, TIFF and GIF.

## More

- Every operation: `npx -y hyperseven-design ops`. One of them with an example: `npx -y hyperseven-design help add_text`.
- Guide for agents: https://hypersevenlabs.com/design/agents.md
- `npx -y hyperseven-design where` prints the path of the program it found.
- What the app sends and how to turn it off: https://hypersevenlabs.com/en/privacy
- Contact: hypersevenlabs@gmail.com

The launcher downloads nothing by itself. Only `install` can, from hypersevenlabs.com and GitHub, and only when npm left the Linux package out. The launcher is under the MIT License. HyperSeven Design is a separate program with its own licence, which comes with the Linux package.

본 제품은 한글과컴퓨터의 한글 문서 파일(.hwp) 공개 문서를 참고하여 개발하였습니다. This product was developed with reference to Hancom's published HWP document file format. INDD, IDML, PSD and AI are file formats of Adobe. HyperSeven Labs is not affiliated with these companies.
