# Download UN Comtrade annual data and cache every raw response as a dated file.
# Uses the keyless preview endpoint (max 500 rows, 1 period per call).

library(httr2)
library(jsonlite)
library(dplyr)
library(tidyr)

PREVIEW <- "https://comtradeapi.un.org/public/v1/preview/C/A/"
YEARS <- 2010:2025

fetch_comtrade <- function(name, reporter, period, flow, cmd, partner = NULL,
                           class = "HS", dir = "data/raw") {
  path <- file.path(dir, paste0(name, ".json"))
  if (!file.exists(path)) {
    req <- request(paste0(PREVIEW, class)) |>
      req_url_query(
        reporterCode = paste(reporter, collapse = ","),
        period = period, flowCode = flow,
        cmdCode = if (is.null(cmd)) NULL else paste(cmd, collapse = ","),
        motCode = 0, partner2Code = 0, customsCode = "C00"
      ) |>
      req_timeout(60) |>
      req_retry(max_tries = 6, is_transient = \(r) resp_status(r) %in% c(429, 500, 502, 503),
                backoff = \(i) 5 * i)
    if (!is.null(partner)) {
      req <- req_url_query(req, partnerCode = paste(partner, collapse = ","))
    }
    body <- resp_body_string(req_perform(req))
    n <- fromJSON(body, simplifyVector = FALSE)$count
    if (n >= 500) stop(name, ": hit the 500-row cap, so the result may be truncated")
    writeLines(body, path)
    Sys.sleep(1)
  }
  read_raw(path)
}

read_raw <- function(path) {
  d <- fromJSON(path)$data
  if (!length(d)) return(tibble())
  as_tibble(d) |>
    transmute(year = as.integer(period), reporter = reporterCode, partner = partnerCode,
              flow = flowCode, code = cmdCode, value = primaryValue)
}

hs_codes <- function(dir = "data/raw") {
  path <- file.path(dir, "hs_reference.json")
  if (!file.exists(path)) {
    request("https://comtradeapi.un.org/files/v1/app/reference/HS.json") |>
      req_timeout(60) |> req_perform(path = path)
  }
  ref <- fromJSON(path)$results
  as_tibble(ref) |>
    transmute(code = id, name = sub("^[0-9]+ - ", "", text)) |>
    filter(nchar(code) %in% c(2, 4, 6), grepl("^[0-9]+$", code))
}

# Six-digit codes that existed in the 2017 edition of the Harmonized System.
hs2017_codes <- function(dir = "data/raw") {
  path <- file.path(dir, "hs2017_reference.json")
  if (!file.exists(path)) {
    request("https://comtradeapi.un.org/files/v1/app/reference/H5.json") |>
      req_timeout(60) |> req_perform(path = path)
  }
  ids <- fromJSON(path)$results$id
  ids[grepl("^[0-9]{6}$", ids)]
}

# Every request the report needs, as one table.
# `featured` holds the HS4 codes that need a value for every year.
request_plan <- function(codes, featured) {
  hs4 <- codes$code[nchar(codes$code) == 4]
  chunk <- function(x, n) split(x, ceiling(seq_along(x) / n))
  jobs <- list()
  add <- function(...) jobs[[length(jobs) + 1]] <<- list(...)
  for (y in YEARS) {
    add(name = paste0("us_imports_total_", y), reporter = 842, period = y, flow = "M", cmd = "TOTAL")
    add(name = paste0("us_exports_vn_", y), reporter = 842, period = y, flow = "X", cmd = "TOTAL", partner = 704)
    add(name = paste0("cn_imports_vn_", y), reporter = 156, period = y, flow = "M", cmd = "TOTAL", partner = 704)
    add(name = paste0("us_imports_hs2_", y), reporter = 842, period = y, flow = "M", cmd = "AG2", partner = c(0, 156, 704))
    add(name = paste0("cn_exports_vn_hs2_", y), reporter = 156, period = y, flow = "X", cmd = c("TOTAL", "AG2"), partner = 704)
  }
  for (y in YEARS) {
    add(name = paste0("us_imports_featured_", y), reporter = 842, period = y, flow = "M", cmd = featured, partner = c(0, 156, 704))
    add(name = paste0("cn_exports_vn_featured_", y), reporter = 156, period = y, flow = "X", cmd = featured, partner = 704)
  }
  for (y in c(2017, 2025)) {
    ch <- chunk(hs4, 160)
    for (i in seq_along(ch))
      add(name = sprintf("us_imports_hs4_%d_%02d", y, i), reporter = 842, period = y, flow = "M", cmd = ch[[i]], partner = c(0, 156, 704))
    ch <- chunk(hs4, 450)
    for (i in seq_along(ch))
      add(name = sprintf("cn_exports_vn_hs4_%d_%02d", y, i), reporter = 156, period = y, flow = "X", cmd = ch[[i]], partner = 704)
  }
  for (y in c(2017, 2025))
    add(name = paste0("us_exports_vn_hs2_", y), reporter = 842, period = y, flow = "X", cmd = "AG2", partner = 704)
  # Six-digit codes match products to the tariff exemption list and show the supply chain.
  ch <- chunk(codes$code[nchar(codes$code) == 6], 420)
  for (y in c(2017, 2025)) for (i in seq_along(ch)) {
    add(name = sprintf("us_imports_vn_hs6_%d_%02d", y, i), reporter = 842, period = y, flow = "M", cmd = ch[[i]], partner = 704)
    add(name = sprintf("cn_exports_vn_hs6_%d_%02d", y, i), reporter = 156, period = y, flow = "X", cmd = ch[[i]], partner = 704)
  }
  # Broad Economic Categories split trade into materials, parts, equipment and consumer goods.
  for (y in YEARS) {
    add(name = paste0("us_imports_vn_bec_", y), reporter = 842, period = y, flow = "M", cmd = NULL, partner = 704, class = "B4")
    add(name = paste0("cn_exports_vn_bec_", y), reporter = 156, period = y, flow = "X", cmd = NULL, partner = 704, class = "B4")
  }
  jobs
}

fetch_all <- function(jobs) {
  bind_rows(lapply(jobs, \(j) do.call(fetch_comtrade, j) |>
                     mutate(set = sub("_[0-9]{4}(_[0-9]{2})?$", "", j$name))))
}
