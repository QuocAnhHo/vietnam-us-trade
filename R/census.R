# US goods trade by country and month from the US Census Bureau (customs basis, million dollars).
CENSUS <- "https://www.census.gov/foreign-trade/balance/country.xlsx"
MONTHS <- c("JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC")

census_trade <- function(path = "data/raw/census_country.xlsx") {
  if (!file.exists(path)) request(CENSUS) |> req_timeout(120) |> req_perform(path = path)
  readxl::read_excel(path, col_types = "text") |> mutate(across(-c(CTY_CODE, CTYNAME), as.numeric), year = as.integer(year))
}

# Codes under 1000 are regional totals, not countries.
us_monthly <- function(x, who = c("Vietnam", "China"), from = 2010) {
  x |> filter(CTYNAME %in% who, year >= from) |>
    select(year, country = CTYNAME, all_of(c(paste0("I", MONTHS), paste0("E", MONTHS)))) |>
    pivot_longer(-c(year, country), names_to = "key", values_to = "value") |>
    mutate(month = match(substr(key, 2, 4), MONTHS), flow = if_else(substr(key, 1, 1) == "I", "imports", "exports")) |>
    select(country, year, month, flow, value) |> filter(value > 0) |>
    pivot_wider(names_from = flow, values_from = value) |> arrange(country, year, month)
}

us_deficits <- function(x, years = 2010:2025) {
  x |> filter(year %in% years, as.numeric(CTY_CODE) >= 1000) |>
    transmute(year, country = CTYNAME, imports = IYR, exports = EYR, deficit = IYR - EYR) |>
    group_by(year) |> mutate(rank = rank(-deficit)) |> ungroup()
}
