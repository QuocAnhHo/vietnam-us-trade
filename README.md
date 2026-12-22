# Vietnam–US trade

**Live page:** https://quocanhho.github.io/vietnam-us-trade/

A scroll-driven data story. R collects and analyses the data, Quarto builds the page, and D3 draws the charts.

Rebuild with `Rscript build.R` (needs R, Quarto and the packages httr2, jsonlite, dplyr, tidyr, readr, readxl, testthat, knitr and rmarkdown).

- `R/fetch.R` downloads UN Comtrade data. Responses are cached in `data/raw`; delete a file to refresh it. The folder is not in this repository, so the first build downloads everything again and takes longer.
- `R/projects.R` extracts FDI project counts and registered capital from the National Statistics Office yearbooks, and `R/fdi_stock.R` downloads UNCTAD's FDI stock. Run them on their own once a year.
- `R/census.R` reads monthly US trade from the Census Bureau, and `R/value_added.R` reads OECD value-added data. Both cache in `data/raw`; delete `census_country.xlsx` to get newer months.
- `R/yearbook_trade.R` and `R/tariffs.R` extract tables from the Vietnamese yearbooks and the USTR notice. Run them on their own when a new document is published (they need `pdftotext`).
- `R/supply_chain.R` compares what Vietnam imports from China with what it exports to the US, by use of goods, industry and six-digit product. Industry groups are in `data/supply_chains.csv`.
- `R/chapters.R` groups products and splits imports by tariff treatment.
- `R/analysis.R` calculates the figures. Results go to `data/derived`.
- `tests/` checks totals, including against the US Census release.
- `site/` holds the page, styles and charts. The finished page is `docs/index.html`.
- On touch screens the page is a deck: one swipe moves one slide. `site/chart.js` marks the slides and `site/style.css` (last block) sets the stops.
- `docs/data` holds the CSV file behind each chart. `build.R` copies them there, and `FILES` in `site/chart.js` links them.
- GitHub Pages serves the `docs` folder of the `main` branch.

Data sources: UN Comtrade, US Census Bureau, National Statistics Office of Vietnam, UNCTAD, OECD, USTR and the Federal Reserve Board. Notes on typed-in figures are in `data/external/README.md`.
