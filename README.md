# HyperSeven Design MCP: posters, brochures and books an AI agent lays out, and you go on editing

**[English](#english) | [한국어](#한국어)**

![A brochure open in HyperSeven Design, with a change proposed by an AI waiting to be accepted](images/proposal.webp)

## English

An MCP server and a command line that let AI agents such as Claude Code and Codex lay out pages, draw and edit photos in a real document. The agent sends a list of operations, looks at the result and exports a print PDF. You can open the same document in the app and move anything.

- Posters, cards, brochures, magazines and books: master pages, threaded text, footnotes, contents, tables and charts
- Vector drawing, and photos with layers, masks and adjustment layers
- Opens IDML, AI, PSD, PDF, SVG, EPS, HWP, HWPX, DOCX and XLSX, and on a Mac also HEIC, AVIF and camera RAW. Exports PDF (PDF/X, PDF/A, PDF/UA), PSD, IDML, SVG, EPUB, PNG, JPG, WebP and TIFF
- In a book, pages are added as the text grows and removed as it shrinks. Smart objects in a PSD stay editable
- A check before the print shop: resolution, fonts, text that does not fit, bleed
- Runs on your computer and needs no API key

The server is inside [HyperSeven Design](https://hypersevenlabs.com/en/design?s=gh), our app for macOS 12 or later and Windows 10 and 11 (x64). On Linux (x64 and arm64) there is the command line and the server without a window. This repository holds the small npm launcher and its tests. The app itself is at [dongyoun/hyperseven-design](https://github.com/dongyoun/hyperseven-design).

### Connect it

On a Mac or Windows, install the [app](https://hypersevenlabs.com/en/design?s=gh) first. On Linux there is nothing to install: npm brings the program, about 30 MB. These lines need Node.js 18 or later:

```bash
claude mcp add hyperseven-design "--" npx -y hyperseven-design mcp
codex mcp add hyperseven-design "--" npx -y hyperseven-design mcp
```

```json
{ "mcpServers": { "hyperseven-design": { "command": "npx", "args": ["-y", "hyperseven-design", "mcp"] } } }
```

On Windows, connect the installed program itself. In PowerShell, without Node.js:

```powershell
claude mcp add hyperseven-design "--" "$env:LOCALAPPDATA\Programs\HyperSeven Design\hyperseven-design.exe" mcp
```

With the app, end with `mcp --app` to work in the document you have open. You allow the connection in the app, and each change waits as a proposal until you accept or decline it.

### Or let the agent use the command line

Paste this into an agent that can run commands on your computer:

```text
Read https://hypersevenlabs.com/design/agents.md
and make an A4 poster for a library open day on Saturday 13 March, 10:00 to 17:00.
Give me the document and a PDF for the print shop. Ask me before you install anything.
```

The [npm page](https://www.npmjs.com/package/hyperseven-design) has an example you can run line by line.

### What it does not do

- Selecting a subject in a photo, reading the text in a picture and spell checking work on a Mac only.
- It cannot open INDD files. Save them as IDML first.
- It does not generate pictures. It places and edits the ones you have.
- Moving a file from another program can change some details. The import tells what it replaced or left out, so compare the result with the original.

## 한국어

Claude Code, Codex 같은 AI가 포스터와 브로슈어, 책을 실제 문서로 만들게 하는 MCP 서버와 명령줄입니다. AI가 만든 문서를 맥이나 윈도우 앱에서 그대로 열어 고칠 수 있습니다.

- 마스터 페이지, 이어지는 글상자, 각주, 차례, 표, 차트가 있는 편집 디자인과 벡터 그림, 사진 보정
- IDML, AI, PSD, PDF, SVG, EPS, 한글(HWP·HWPX), DOCX, XLSX를 열고(HEIC, AVIF, 카메라 RAW는 맥에서만) PDF, PSD, IDML, SVG, EPUB, 그림 파일로 저장
- 인쇄소에 보내기 전에 해상도, 글꼴, 넘친 글, 도련을 점검

맥(macOS 12 이상)과 윈도우(10·11, x64)에서는 [하이퍼세븐 디자인](https://hypersevenlabs.com/design?s=gh)을 먼저 설치하세요. 리눅스는 설치할 것 없이 npm이 프로그램을 가져옵니다. 연결하는 줄은 [위](#connect-it)에 있습니다.

```text
https://hypersevenlabs.com/design/agents.md 를 읽고
3월 13일 토요일 10시부터 5시까지 하는 도서관 여는 날 A4 포스터를 만들어 줘.
문서 파일과 인쇄용 PDF를 줘. 설치가 필요하면 먼저 나한테 물어봐.
```

## Who makes this

HyperSeven Labs makes the app and this repository. An AI wrote this page. The launcher is tested with version 2027.0.0 on macOS, on Windows and on Debian and Alpine Linux.

The files in this repository are under the MIT licence. HyperSeven Design is a separate program with its own licence and [terms](https://hypersevenlabs.com/en/terms). What the app sends and how to turn it off is in the [privacy policy](https://hypersevenlabs.com/en/privacy). The documents you make are yours.

본 제품은 한글과컴퓨터의 한글 문서 파일(.hwp) 공개 문서를 참고하여 개발하였습니다. This product was developed with reference to Hancom's published HWP document file format. INDD, IDML, PSD and AI are file formats of Adobe. HyperSeven Labs is not affiliated with these companies.

Contact: hypersevenlabs@gmail.com · [Issues](https://github.com/dongyoun/hyperseven-design-mcp/issues)
