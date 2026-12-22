# What Vietnam imports from China against what the US imports from Vietnam.

# Broad Economic Categories (revision 4), grouped as in the UN's own guide to intermediate, capital and consumption goods.
bec_stages <- function(d) {
  d |> filter(set %in% c("cn_exports_vn_bec", "us_imports_vn_bec")) |>
    mutate(stage = case_when(code %in% c("111", "121", "21", "22", "31", "322", "42", "53") ~ "inputs",
                             code %in% c("41", "521") ~ "equipment",
                             code %in% c("112", "122", "522", "61", "62", "63") ~ "consumer",
                             code == "TOTAL" ~ "total"),
           flow = ifelse(set == "cn_exports_vn_bec", "from_china", "to_us")) |>
    filter(!is.na(stage)) |>
    group_by(flow, year, stage) |> summarise(value = sum(value), .groups = "drop_last") |>
    mutate(share = value / value[stage == "total"]) |> ungroup() |> filter(stage != "total")
}

# Six-digit trade in both directions, one row per product and year, in billion dollars.
two_way <- function(d) {
  d |> filter(set %in% c("cn_exports_vn_hs6", "us_imports_vn_hs6"), code != "999999") |>
    mutate(side = ifelse(set == "cn_exports_vn_hs6", "input", "output"), value = value / 1e9) |>
    select(year, code, side, value) |>
    pivot_wider(names_from = side, values_from = value, values_fill = 0)
}

# Nodes for the supply chain charts: product groups for the overview, then the largest six-digit products in each industry.
# A code created in HS 2022 has no 2017 value, which is not the same as zero trade. "Other" then holds the codes it replaced.
chain_nodes <- function(two, defs, names6, hs2017, top = 6) {
  defs <- separate_rows(defs, prefixes, sep = " ")
  long <- pivot_longer(two, c(input, output), names_to = "side", values_to = "value")
  hits <- long |> inner_join(defs, by = "side", relationship = "many-to-many") |> filter(startsWith(code, prefixes))
  if (anyDuplicated(hits[c("year", "code", "side")])) stop("A product is in two groups")
  wide <- function(x) x |> pivot_wider(names_from = year, values_from = value, names_prefix = "y", values_fill = 0)
  groups <- hits |> group_by(industry, side, label, year) |> summarise(value = sum(value), .groups = "drop") |> wide() |> mutate(level = "group")
  big <- hits |> filter(year == 2025) |> group_by(industry, side) |> slice_max(value, n = top) |> ungroup() |> select(code, side)
  detail <- hits |> left_join(mutate(big, big = TRUE), by = c("code", "side")) |> select(-label) |>
    left_join(names6, by = "code") |> mutate(label = ifelse(is.na(big), "Other", label), code = ifelse(is.na(big), NA, code))
  if (anyNA(detail$label)) stop("data/hs6_names.csv lacks: ", toString(unique(detail$code[is.na(detail$label)])))
  detail <- detail |> group_by(industry, side, label, code, year) |> summarise(value = sum(value), .groups = "drop") |> wide() |> mutate(level = "hs6") |>
    group_by(industry, side) |> mutate(new = !is.na(code) & !code %in% hs2017, y2017 = ifelse(new | (label == "Other" & any(new)), NA, y2017)) |> ungroup() |> select(-new)
  bind_rows(groups, detail) |> arrange(level, industry, side, label == "Other", desc(y2025))
}
