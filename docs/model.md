# Model and references

| Output | How it is estimated |
| --- | --- |
| Case air and flow | A 2D grid models relative circulation and heat mixing. Fan RPM, free-air CFM and maximum static pressure set an approximate installed flow. The PSU and upper chamber have different paths. Fans on the lower cover move internal air. |
| CPU package | Approximate intake temperature, CPU power and cooler resistance. A second cooler fan acts in series and helps push air through the fins. With liquid cooling, the model moves CPU heat to the AIO radiator and estimates resistance using its size and the airflow through it. Intake adds heat to the case. Exhaust vents most of the radiator heat outside. The pump operates at a fixed assumed speed. |
| GPU core and hotspot | Intake temperature, board power and fan speed determine the core estimate. The model starts from a 24 °C GPU inlet and 65% fan reference. Labs inform the central estimate and community reports help characterize variation across boards and setups. |
| FPS | Per-title estimates at native high settings, limited by GPU performance and the Ryzen 7 5700X ceiling. DDR4 channel count, speed, CAS latency and capacity affect that ceiling or the memory penalty in certain games. |

These estimates are for comparison at the same load and ambient temperature. The model simplifies case geometry, cooler behavior and fan curves. A small estimated temperature change can fall within the model's uncertainty. Compare repeated in-game runs with the same settings to evaluate FPS changes.

## Component profiles

Each case has its own dimensions, fan layout and physical clearance limits. The board footprint and the selected GPU and PSU change airflow resistance. The model adds estimated heat from the board, storage and power supply and locates the drive according to its interface. Component power figures are modeling assumptions and may differ from a specific part's measured draw. The RAM type is checked for compatibility and the 3D view shows an approximate module height.

The compatibility panel uses published dimensions, sockets, radiator sizes and interfaces. It identifies combinations to check in the motherboard CPU support list, kit manufacturer fit guides or component manuals. FPS estimates are only shown with the Ryzen 7 5700X and DDR4 calibration.

## Power budget and use profiles

The power bar shows estimated DC component demand divided by the selected PSU's rated DC output. GPU board power comes from the card's specification. CPU design power uses the stock load ceiling in the model or a higher manual CPU setting. The CPU TDP is shown separately. Storage uses the published active or maximum value when available. Motherboard, RAM, fans and pumps may need estimates, which are labeled in the breakdown. Watts shown here are for PSU sizing.

The recommended target is the larger of 125% of modeled demand, rounded up, and the GPU maker's documented system PSU recommendation. The 25% reserve is an implementation choice within Seasonic's 20–30% guidance. The calculator checks rated output and listed connectors separately. Real transients, connector availability and cable routing depend on the exact parts.

Use profiles show planning targets for CPU core count, RAM, VRAM and storage. The examples for design use [Adobe Premiere requirements](https://helpx.adobe.com/premiere/desktop/get-started/technical-requirements/adobe-premiere-pro-technical-requirements.html). For local AI, check the model size, quantization, context length and [Ollama's GPU support](https://docs.ollama.com/gpu) or your engine's documentation.

## Sources

- [Seasonic PSU sizing guide](https://seasonic.com/insights/how-to-choose-the-right-psu/), [be quiet! PSU calculator](https://www.bequiet.com/en/psucalculator/inet) and [Intel ATX 3.0 power excursions](https://edc.intel.com/content/www/us/en/design/ipla/software-development-platforms/client/platforms/alder-lake-desktop/atx-version-3-0-multi-rail-desktop-platform-power-supply-design-guide/2.0/2.01/psu-power-excursion/).

- [XPG Valor Mesh specifications](https://webapi3.adata.com/storage/downloadfile/xpg_valor_mesh_datasheet.pdf) and [ID-Cooling FROZN A410 DK](https://idcooling.com/product/detail?id=445&name=FROZN+A410+DK). Other fan and cooler specs are linked in the catalog.
- [TechSpot RTX 5050 testing](https://www.techspot.com/review/3011-nvidia-geforce-rtx-5050/), [PC Gamer RTX 5050 comparison](https://www.pcgamer.com/hardware/graphics-cards/nvidia-rtx-5050-review-palit-dual-edition/) and [Igor’sLAB RTX 5060 Ti testing](https://www.igorslab.de/en/nvidia-geforce-rtx-5060-ti-16-gb-in-test-economical-consumption-surprisingly-fast-but-not-with-8gb/12/).
- [ComputerBase RX 6700 XT comparison](https://www.computerbase.de/artikel/grafikkarten/asus-msi-powercolor-sapphire-xfx-radeon-rx-6700-xt-test.75958/seite-2), [HWCooling RX 9060 XT testing](https://www.hwcooling.net/en/test-of-the-sapphire-pulse-amd-radeon-rx-9060-xt-16-gb-affordable-and-capable/15/) and [ComputerBase RX 9060 XT discussion](https://www.computerbase.de/forum/threads/temperaturen-der-sapphire-pulse-rx-9060-xt-16-gb.2253801/). More sources are linked per GPU in the application.
- [TechSpot DDR4 scaling on Ryzen 5000](https://www.techspot.com/article/2140-ryzen-5000-memory-performance/) and [FPSForecast Ryzen 7 5700X references](https://fpsforecast.com/cpu/ryzen-7-5700x/). The FPS section links its selected GPU reference.


## Vent and panel modeling

The solver keeps a pressure and heat grid, and adds a pair of pressure and mixing nodes for the upper and lower front plenum in the slotted-panel configuration. Panel loss grows with flow squared and scales with free area. Fan curves use shutoff pressure and free-air flow at the configured speed. The solver combines the fan pressure gain and the losses of the mounting path, then iterates flows to balance mass. The resulting flow drives advective heat mixing. A radiator's heat routing responds to the solved exhaust flow.

- Mesh admits air across the front through a distributed loss. A sealed panel removes that connection.
- Side slits feed the plenum before air reaches the front fans; their opening is relative to the generic profile. A dual-glass layout has an independent side grille whose inflow is projected onto the 2D grid.
- Bottom fans can cross a perforated shroud, be blocked by a solid shroud, or take outdoor air through a floor grille. The cross section over the PSU and drive cage is restricted. Moving the PSU to a separate chamber removes its obstruction and isolates its airflow from the main pressure grid.

The profiles are intended for relative comparisons and do not infer the vent shape, free area, fan P–Q curve or recirculation of a specific case. The 3D viewer illustrates the paths; it shares the same 2D thermal and pressure model. Benchmark tests informed which paths to represent without calibrating the losses numerically.

References: [OpenFOAM porous-baffle pressure](https://doc.openfoam.com/2306/tools/processing/boundary-conditions/rtm/derived/wall/porousBafflePressure/), [OpenFOAM fan jump](https://doc.openfoam.com/2306/tools/processing/boundary-conditions/rtm/derived/coupled/fan/), [SimScale fan curves](https://www.simscale.com/knowledge-base/how-do-i-model-a-fan-curve-in-simscale/), [NIST CONTAM airflow network documentation](https://nvlpubs.nist.gov/nistpubs/Legacy/IR/nistir7251.pdf), and [GamersNexus side-intake case tests](https://gamersnexus.net/hwreviews/3506-lian-li-o1-dynamic-xl-case-review-benchmarks).
