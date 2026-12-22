# Where the value in Vietnam's exports is created, from the OECD Trade in Value Added database.
TIVA <- "https://sdmx.oecd.org/sti-public/rest/data/OECD.STI.PIE,DSD_TIVA_EXGRVA@DF_EXGRVA,1.2/"

# `activity` is the exporting industry: _T is all of them, C26 is computers and electronics.
fetch_tiva <- function(activity, path = sprintf("data/raw/oecd_tiva_vnm_%s.csv", activity)) {
  if (!file.exists(path))
    request(paste0(TIVA, ".CHN+VNM+W+KOR+JPN+USA+TWN._T.VNM.", activity, "..A?startPeriod=2010")) |>
      req_headers(Accept = "application/vnd.sdmx.data+csv; charset=utf-8") |> req_timeout(90) |> req_perform(path = path)
  readr::read_csv(path, show_col_types = FALSE)
}

export_content <- function() {
  bind_rows(lapply(c("_T", "C26"), \(a) fetch_tiva(a) |>
    transmute(activity = a, year = TIME_PERIOD, source = VALUE_ADDED_SOURCE_AREA, value = OBS_VALUE))) |>
    group_by(activity, year) |> mutate(share = value / value[source == "W"]) |> ungroup() |>
    filter(source != "W") |> arrange(activity, source, year)
}
