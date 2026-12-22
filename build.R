# Rebuild everything: Rscript build.R
# Raw responses are cached in data/raw, so only missing files are downloaded.
for (f in c("fetch", "analysis", "census", "value_added", "chapters", "supply_chain")) source(file.path("R", paste0(f, ".R")))

dir.create("data/raw", showWarnings = FALSE)
dir.create("data/derived", showWarnings = FALSE)
labels <- readr::read_csv("data/product_names.csv", col_types = "cc")
codes <- hs_codes()
d <- fetch_all(request_plan(codes, labels$code))
flows <- yearly_flows(d)
shares <- product_shares(d)
history <- product_history(d, flows, labels)
featured <- featured_products(history, labels, codes)
top24 <- shares |> slice_max(vietnam_2025, n = nrow(labels))
if (!setequal(top24$code, labels$code)) stop("data/product_names.csv no longer lists the largest products")
coverage <- sum(top24$vietnam_2025) / flows$vietnam_us[flows$year == 2025]

readr::write_csv(flows, "data/derived/yearly_flows.csv")
readr::write_csv(shares, "data/derived/us_import_shares_hs4.csv")
readr::write_csv(electronics_growth(d), "data/derived/electronics_growth.csv")
readr::write_csv(history, "data/derived/product_history.csv")
readr::write_csv(featured, "data/derived/featured_products.csv")
jsonlite::write_json(list(shifted = shift_count(shares), coverage = coverage), "data/derived/facts.json", auto_unbox = TRUE)

census <- census_trade()
readr::write_csv(us_monthly(census), "data/derived/us_monthly.csv")
readr::write_csv(us_deficits(census), "data/derived/us_deficits.csv")
latest <- census |> filter(year == max(year), as.numeric(CTY_CODE) >= 1000) |>
  transmute(year, country = CTYNAME, imports = IYR, exports = EYR, deficit = IYR - EYR) |> arrange(desc(deficit))
readr::write_csv(latest, "data/derived/us_deficits_latest.csv")
census_vn <- census |> filter(CTYNAME == "Vietnam", year >= 1994, year <= 2025) |> transmute(year, imports = IYR, exports = EYR)
readr::write_csv(census_vn, "data/derived/us_vietnam_yearly.csv")
readr::write_csv(reported_by(d, flows, census_vn, readr::read_csv("data/external/vietnam_trade.csv", show_col_types = FALSE)), "data/derived/reported_by.csv")
readr::write_csv(export_content(), "data/derived/export_content.csv")
names4 <- bind_rows(labels, readr::read_csv("data/hs4_short_names.csv", col_types = "cc"))
readr::write_csv(product_tree(d, names4), "data/derived/product_tree.csv")
exempt <- readr::read_csv("data/external/tariff_exempt_codes.csv", col_types = "cc")
readr::write_csv(tariff_cover(d, exempt), "data/derived/tariff_cover.csv")

readr::write_csv(bec_stages(d), "data/derived/stages.csv")
two <- two_way(d)
readr::write_csv(two |> left_join(codes, by = "code"), "data/derived/two_way_hs6.csv")
readr::write_csv(chain_nodes(two, readr::read_csv("data/supply_chains.csv", col_types = "cccc"), readr::read_csv("data/hs6_names.csv", col_types = "cc"), hs2017_codes()),
                 "data/derived/chain_nodes.csv")

testthat::test_dir("tests", stop_on_failure = TRUE, reporter = "summary")
if (system2("quarto", c("render", "site")) != 0) stop("Quarto render failed")

# The CSV behind each chart, served next to the page. FILES in site/chart.js names them.
dir.create("docs/data", showWarnings = FALSE)
js <- readLines("site/chart.js"); at <- grep("^const FILES", js)
served <- unique(c("product_history", unlist(regmatches(js[at:(at + 6)], gregexpr('(?<=")[a-z0-9_]+(?=")', js[at:(at + 6)], perl = TRUE)))))
from <- file.path(rep(c("data/derived", "data/external"), each = length(served)), paste0(served, ".csv"))
from <- from[file.exists(from)]
if (!setequal(tools::file_path_sans_ext(basename(from)), served)) stop("A chart names a data file that does not exist")
invisible(file.copy(from, "docs/data", overwrite = TRUE))
