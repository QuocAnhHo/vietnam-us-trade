# Vietnam's goods exports and imports by partner in 2025, from the statistics office yearbook.
# Run on its own when a new yearbook is released: Rscript R/trade_partners.R
# Uses the 2025 yearbook PDF. Set YEARBOOK_DIR to keep and reuse it.

URL <- "https://www.nso.gov.vn/wp-content/uploads/2026/07/NG-TOAN-QUOC-2025-1.pdf"
# Names as printed in the yearbook, by region. A new name in the yearbook stops the script.
REGIONS <- list(
  US = "United States",
  China = "China, PR",
  `Rest of Asia` = c("Brunei", "Cambodia", "Indonesia", "Lao PDR", "Malaysia", "Myanmar", "The Philippines", "Singapore", "Thailand", "Taiwan (China)",
    "Korea, Rep.", "Hong Kong SAR (China)", "Hong Kong, SAR (China)", "Japan", "India", "Bangladesh", "Pakistan", "Sri Lanka", "Saudi Arabia",
    "United Arab Emirates", "Kuwait", "Israel", "Qatar", "T\u00fcrkiye"),
  Europe = c("Cyprus", "Poland", "Belarus", "Bulgaria", "Hungary", "Russian Fed.", "Romania", "Czech Rep.", "Slovakia", "Ukraine", "Denmark", "Ireland",
    "United Kingdom", "Norway", "Finland", "Sweden", "Portugal", "Greece", "Italy", "Spain", "Austria", "FR. Germany", "Belgium", "Netherlands", "France", "Switzerland"),
  `Rest of the world` = c("Canada", "Argentina", "Brazil", "Chile", "Mexico", "Panama", "Peru", "Egypt", "Algeria", "Angola", "Ghana", "South Africa", "Nigeria",
    "Tanzania, Rep.", "Senegal", "Tunisia", "C\u00f4te d'Ivoire", "New Zealand", "Australia")
)
SHORT <- c("United States" = "US", "China, PR" = "China", "Lao PDR" = "Laos", "The Philippines" = "Philippines", "Taiwan (China)" = "Taiwan", "Korea, Rep." = "Korea",
  "Hong Kong SAR (China)" = "Hong Kong", "Hong Kong, SAR (China)" = "Hong Kong", "United Arab Emirates" = "UAE", "Russian Fed." = "Russia", "Czech Rep." = "Czechia",
  "United Kingdom" = "UK", "FR. Germany" = "Germany", "Tanzania, Rep." = "Tanzania")

dir <- Sys.getenv("YEARBOOK_DIR", tempdir())
pdf <- file.path(dir, "2025.pdf"); txt <- file.path(dir, "2025.txt")
options(timeout = 300)
if (!file.exists(pdf)) download.file(URL, pdf, mode = "wb", quiet = TRUE)
if (system2("pdftotext", c("-layout", pdf, txt), stderr = FALSE) != 0) stop("pdftotext failed")
lines <- readLines(txt, encoding = "UTF-8", warn = FALSE)

read_table <- function(flow, heading, last) {
  start <- tail(grep(paste0("^\\s+", heading, " of goods by country group, by country and territory\\s*$"), lines), 1)
  end <- start + grep(last, lines[start:length(lines)])[1]
  row <- "^\\s*(.*?)\\s{2,}(\\d+,\\d\\s+){4}(\\d+,\\d)\\s*$"
  rows <- grep(row, lines[start:end], value = TRUE, perl = TRUE)
  name <- trimws(sub("^.* - ", "", sub(row, "\\1", rows, perl = TRUE)))
  d <- data.frame(name, value = as.numeric(sub(",", ".", sub(row, "\\3", rows, perl = TRUE))))
  total <- d$value[d$name == "TOTAL"]
  d <- d[!d$name %in% c("TOTAL", "ASEAN", "EU"), ]
  new <- setdiff(d$name, unlist(REGIONS))
  if (length(new) || length(total) != 1) stop(flow, ": check the table, unknown names: ", toString(new))
  # Partners that the yearbook does not list make up the rest of the total.
  d <- rbind(d, data.frame(name = "Not listed", value = total - sum(d$value)))
  d$partner <- ifelse(d$name %in% names(SHORT), SHORT[d$name], d$name)
  d$region <- c(rep(names(REGIONS), lengths(REGIONS)), "Rest of the world")[match(d$name, c(unlist(REGIONS), "Not listed"))]
  setNames(d[c("partner", "region", "value")], c("partner", "region", flow))
}
exports <- read_table("exports", "Exports", "^\\s*[^0-9]* - Australia")
imports <- read_table("imports", "Imports", "^\\s*[^0-9]* - Australia")
d <- merge(exports, imports, all = TRUE)
d[is.na(d)] <- 0  # Listed for one direction only. The missing side is part of "Not listed".
d <- d[order(match(d$region, names(REGIONS)), -d$exports), ]
write.csv(d, "data/external/trade_partners.csv", row.names = FALSE, quote = FALSE)
