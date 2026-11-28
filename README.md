# TFPC TempFlow PC

**Compare PC cooling layouts before moving a single fan.**

TempFlow PC shows how air moves through a desktop case and estimates how fan placement, fan speed and ambient temperature affect cooling. Use it to compare layouts, inspect GPU and CPU temperature estimates, and explore gaming performance with different GPUs and DDR4 configurations.

[**Download ZIP**](https://github.com/santibaliounc/TFPC-TempFlow-PC/archive/refs/heads/main.zip) · [What you can change](#what-you-can-change) · [Model and limits](#model-and-limits) · [Development](#development)

![TempFlow PC project cover with a case airflow illustration](docs/cover.svg)

## Run it locally

1. Download the ZIP above and extract it.
2. Open **`TempFlow-PC.html`** in a current desktop browser.
3. Choose **AM4** or **AM5** and the intended use, then select hardware in **Components**. Use **AirFlow & Temps** to compare configurations.

The portable page works offline on Windows, macOS and Linux with a current browser that supports JavaScript modules and import maps. It needs no installer, account or local server. Your browser may keep settings for the local file. Moving the file or switching browsers may change where those settings are stored.

## What you can change

| Area | Controls and results |
| --- | --- |
| Case airflow | Intake and exhaust direction, fan speed, fan model, and front, rear, top and experimental lower positions. Compare mesh, sealed panels, side slits and side intake in scaled 2D and two rotatable 3D views. Configure floor grilles, shrouds and PSU obstruction. |
| Build guide | Choose AM4 or AM5, pick a use profile and compare estimated load against the selected PSU. The power breakdown distinguishes data-sheet figures from model estimates. |
| Compatibility | Check CPU socket, DDR generation, board form factor, cooler and radiator mounting, GPU/PSU size and SSD interfaces as you pick parts. |
| Cooling and heat | Ambient temperature, CPU load, one or two CPU cooler fans, liquid AIO cooling, GPU power and fan speed, PSU orientation and drive cage. Compare the estimated CPU package, GPU core, GPU hotspot and case air with the stock fan layout. |
| GPU | RX 6700 XT 12 GB, RTX 5050 8 GB, RTX 5060 8 GB, RTX 5060 Ti 8/16 GB and RX 9060 XT 16 GB. Calibrate each model with your own readings. |
| Gaming | Select DDR4 module count, capacity, transfer rate and CAS latency. Compare estimated average FPS at native 1080p and 1440p high settings. Record real before/after results in the browser. |

## Model and limits

The reference build is an **XPG Valor Mesh TG** with a **Ryzen 7 5700X**. The component catalog includes multiple cases, motherboards, CPUs, air and liquid coolers, GPUs, RAM kits, SSDs and power supplies. Compatibility checks cover socket, memory, board format, cooler and radiator mounts, GPU and PSU clearance, and drive interface. BIOS, cable routing and exact clearances may need a manual check. FPS estimates currently use the Ryzen 7 5700X and DDR4 reference. Part dimensions, PSU airflow and shroud restrictions are approximations. The detailed 3D view uses original drawings of the components.

Temperatures come from a simplified 2D model. The 3D views project that model, and the app does not read hardware sensors. Radeon profiles include an estimated hotspot. RTX profiles show it after you enter a measured core-to-hotspot difference. FPS values are estimates that depend on the game, scene and settings. Keep the workload and ambient temperature unchanged when comparing cooling layouts.

The current app interface is in Spanish. [Method and sources](docs/model.md) · [Review of 20 GitHub READMEs](docs/readme-review.md)

## Development

Node.js 20+ is needed only for the build and tests. To work on the browser modules directly, you can serve the source with Python 3.

```sh
git clone https://github.com/santibaliounc/TFPC-TempFlow-PC.git
cd TFPC-TempFlow-PC
node --test
node scripts/build.mjs
python -m http.server --bind 127.0.0.1 --directory app 8080
```

Open `http://127.0.0.1:8080` for the source preview. On Windows, use `py` if `python` is unavailable. For offline testing, open the rebuilt `TempFlow-PC.html` directly. Keep that file in sync when changing the application.

- [`app/`](app/) contains the simulator, hardware profiles, rendering and browser UI.
- [`scripts/build.mjs`](scripts/build.mjs) builds the portable HTML without runtime dependencies.
- [`test/`](test/) covers the model and the local build.
- [Contribution guide](CONTRIBUTING.md) · [MIT license](LICENSE)
