# Figures for the chapters on the trade gap, products and tariffs.

# HS headings that lead US imports from Vietnam in 2017 or 2025, with the rest folded into each group.
hs_group <- function(code) {
  ch <- as.integer(substr(code, 1, 2))
  case_when(ch %in% c(84, 85, 90) ~ "Electronics and machinery", ch %in% c(42, 50:67) ~ "Clothing, shoes and bags",
            ch %in% c(94, 95) ~ "Furniture and toys", .default = "Food and other goods")
}

# Unclassified goods (HS 9999) count in the last group's "Other", so shares are of all US imports from Vietnam.
product_tree <- function(d, labels, floor = 1e9) {
  one <- d |> filter(set == "us_imports_hs4", partner == 704) |>
    select(year, code, value) |> pivot_wider(names_from = year, values_from = value, names_prefix = "y", values_fill = 0) |>
    left_join(labels, by = "code") |> mutate(group = hs_group(code))
  big <- one |> filter(!is.na(label), pmax(y2017, y2025) >= floor)
  rest <- one |> filter(!code %in% big$code) |> group_by(group) |>
    summarise(across(c(y2017, y2025), sum), .groups = "drop") |> mutate(code = paste0("rest-", group), label = "Other")
  bind_rows(big, rest) |> mutate(across(c(y2017, y2025), \(x) x / 1e9)) |> arrange(group, desc(y2025))
}

# Split 2025 US imports from Vietnam by how the additional country duty treats them.
# A six-digit code counts as exempt when the notice lists any part of it in full, so the exempt share is an upper estimate.
# Goods under Section 232 are approximated by HS code: metals, vehicles, upholstered wooden seats and kitchen cabinets.
tariff_cover <- function(d, exempt) {
  free <- unique(gsub("\\.", "", substr(exempt$code[exempt$scope == "Full"], 1, 7)))
  d |> filter(set == "us_imports_vn_hs6", year == 2025) |>
    mutate(ch = as.integer(substr(code, 1, 2)), h4 = substr(code, 1, 4),
           status = case_when(code %in% free ~ "exempt",
                              ch %in% c(72:74, 76) | h4 %in% c("8701", "8702", "8703", "8704", "8705", "8706", "8707", "8708") | code %in% c("940161", "940340") ~ "section232",
                              .default = "covered"),
           product = case_when(h4 %in% c("8471", "8473") ~ "Computers and parts", h4 == "8517" ~ "Phones and network gear",
                               ch %in% c(84, 85, 90) ~ "Other electronics and machinery", ch == 94 ~ "Furniture and lighting", ch == 64 ~ "Footwear",
                               ch %in% 50:63 ~ "Clothing and textiles", ch == 95 ~ "Toys, games and sports", ch <= 24 ~ "Food and farm goods",
                               .default = "All other goods")) |>
    group_by(product, status) |> summarise(value = sum(value) / 1e9, .groups = "drop")
}
