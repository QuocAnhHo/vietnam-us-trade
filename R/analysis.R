# Turn the raw trade records into the figures the China-shift chapter shows.
library(dplyr)
library(tidyr)

US <- 842; CHINA <- 156; VIETNAM <- 704; WORLD <- 0

yearly_flows <- function(d) {
  us <- d |> filter(set == "us_imports_total", partner %in% c(CHINA, VIETNAM)) |>
    transmute(year, flow = if_else(partner == CHINA, "china_us", "vietnam_us"), value)
  cn <- d |> filter(set == "cn_exports_vn_hs2", code == "TOTAL") |>
    transmute(year, flow = "china_vietnam", value)
  bind_rows(us, cn) |> pivot_wider(names_from = flow, values_from = value) |> arrange(year)
}

# The same four flows as each side reports them, in billion dollars. "partner" is UN Comtrade (reported by the US or China),
# "census" is the US Census customs basis, and "vietnam" is Vietnam's statistics office.
reported_by <- function(d, flows, census, vietnam) {
  one <- function(set_name, name) d |> filter(set == set_name) |> transmute(year, flow = name, source = "partner", value = value / 1e9)
  bind_rows(
    flows |> transmute(year, flow = "vietnam_us", source = "partner", value = vietnam_us / 1e9),
    flows |> transmute(year, flow = "china_vietnam", source = "partner", value = china_vietnam / 1e9),
    one("us_exports_vn", "us_vietnam"), one("cn_imports_vn", "vietnam_china"),
    census |> transmute(year, flow = "vietnam_us", source = "census", value = imports / 1e3),
    census |> transmute(year, flow = "us_vietnam", source = "census", value = exports / 1e3),
    vietnam |> filter(group %in% c("US", "China")) |>
      transmute(year, flow = case_when(group == "US" & flow == "exports" ~ "vietnam_us", group == "US" ~ "us_vietnam", flow == "exports" ~ "vietnam_china", TRUE ~ "china_vietnam"),
                source = "vietnam", value = value / 1e3)
  ) |> filter(year >= 2015) |> arrange(flow, source, year)
}

# Shares of US imports by HS4 product. HS 9999 ("not specified") is excluded.
product_shares <- function(d) {
  who <- c(`0` = "world", `156` = "china", `704` = "vietnam")
  d |> filter(set == "us_imports_hs4", code != "9999") |>
    transmute(code, key = paste(who[as.character(partner)], year, sep = "_"), value) |>
    pivot_wider(names_from = key, values_from = value, values_fill = 0) |>
    filter(world_2017 > 0, world_2025 > 0) |>
    mutate(cs17 = china_2017 / world_2017, cs25 = china_2025 / world_2025,
           vs17 = vietnam_2017 / world_2017, vs25 = vietnam_2025 / world_2025)
}

# Of the n products the US bought most from China in 2017, how many saw China's
# share fall while Vietnam's rose? Ranking on 2017 China sales avoids picking winners.
shift_count <- function(p, n = 100) {
  top <- p |> slice_max(china_2017, n = n)
  sum(top$cs25 < top$cs17 & top$vs25 > top$vs17)
}

# Yearly supplier shares for the featured products plus all goods together ("ALL").
# `cnvn` is what China sold Vietnam in the same product, in billion dollars.
product_history <- function(d, flows, labels) {
  who <- c(`0` = "world", `156` = "china", `704` = "vietnam")
  one <- d |> filter(set == "us_imports_featured") |>
    transmute(year, code, key = who[as.character(partner)], value) |>
    pivot_wider(names_from = key, values_from = value, values_fill = 0) |>
    left_join(d |> filter(set == "cn_exports_vn_featured") |> transmute(year, code, cnvn = value),
              by = c("year", "code"))
  all <- d |> filter(set == "us_imports_total", partner == WORLD) |> transmute(year, world = value) |>
    left_join(flows, by = "year") |>
    transmute(year, code = "ALL", world, china = china_us, vietnam = vietnam_us, cnvn = china_vietnam)
  bind_rows(one, all) |>
    transmute(code, year, cs = china / world, vs = vietnam / world, v = vietnam / 1e9,
              cnvn = coalesce(cnvn, 0) / 1e9) |>
    arrange(code, year)
}

# One row per product, ordered by the year Vietnam moved ahead of China for good.
featured_products <- function(history, labels, names) {
  if (length(setdiff(history$code, c("ALL", labels$code)))) stop("A product has no label")
  history |> filter(code != "ALL") |> group_by(code) |>
    summarise(lead_year = { behind <- year[vs <= cs]; if (max(behind) == max(year)) NA else max(behind) + 1 },
              gap = last(vs - cs), v25 = last(v), .groups = "drop") |>
    left_join(labels, by = "code") |>
    left_join(names |> transmute(code, official = name), by = "code") |>
    arrange(desc(v25))
}

# HS chapters 84, 85 and 90 are the closest match to the "high-tech electronics and
# equipment" group that the FDI figures use.
electronics_growth <- function(d, from = 2017, to = 2025) {
  one <- function(rows, name) rows |> filter(year %in% c(from, to)) |>
    mutate(group = if_else(code %in% c("84", "85", "90"), "electronics", "other")) |>
    group_by(group, year) |> summarise(value = sum(value), .groups = "drop") |>
    group_by(group) |> summarise(value = (value[year == to] - value[year == from]) / 1e9) |>
    mutate(measure = name)
  bind_rows(
    one(d |> filter(set == "cn_exports_vn_hs2", code != "TOTAL"), "china_vietnam"),
    one(d |> filter(set == "us_imports_hs2", partner == VIETNAM), "vietnam_us"))
}
