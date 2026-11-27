# Contributing

For a bug, include the browser, selected hardware, fan settings and steps to reproduce it. For a new part profile, link its specification sheet and label review or forum measurements with the exact variant and test conditions.

Edit the modules under `app/`, run `node --test`, and regenerate `TempFlow-PC.html` with `node scripts/build.mjs`. Check the change in the portable file and keep the generated file in the same pull request. If a change affects the model, describe how you verified it and update the method page where relevant.
