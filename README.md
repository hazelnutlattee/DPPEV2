
# Digital Privacy Permission Explorer (DPPE)

ITT588 Front End Technologies, Group 7, CS2514B.

DPPEV2 is a Digital Privacy Permission Explorer (DPPE) project where it is to simulate a fictional app for permission request. All of the apps permission are fictional and does not actually request for the actual permission. Nothing change in a real app or browser. There is no backend and no real camera, location, microphone and notification access.

## Technologies Used

- React and React DOM: v19.3.1
- Vite: v8.4.2
- Tailwind CSS: v4.3.5
- Language: JavaScript(JSX) and CSS

## Requirements

- Node.js 20.19 or newer, or 22.12 or newer
- npm 10 or newer
- A browser (Chrome, Edge or Brave)

## Getting Started

Run these commands inside the project folder.

Install dependencies:

```bash
npm ci
```

Run the development server, then open http://localhost:5173 :

```bash
npm run dev
```
## Data Storage

Read-only scenario data is stored in 'src/data/scenario.js'. Drafts, saved reviews and the theme are saved in the browser's localStorage. This data is specific to one browser on one device. It does not sync between browsers or devices, and it can be lost if the browser data is cleared or blocked.

## Reset the demo

Use "Reset All Data" button which in the home page in the footer and confirm. This clear the saved drafts and reviews.

## Pages

- Home
- Scenario Directory
- Scenario Details
- Permission Workbench
- My Review
- About and Help

## Team Members

1. AHMAD SYAQIR BIN SUHAIDIE (2026123829) - Project Manager & Frontend Logic Developer
2. KHIDIR BIN SUHAIZAD (2026124549) - Application Logic & Functionality Developer
3. NURIN KARMILA BINTI KAMARUDDIN (2026132507) - Frontend Developer & UI/UX Designer
4. NUR AIN ZULAIKHA BINTI SAZALI (2026122285) - Frontend Developer (Interactive Features & Functionality)

## Evidence

- Test checklist: ITT588_Group7_evidence_package.pdf
- Contribution log: ITT588_Group7_evidence_package.pdf