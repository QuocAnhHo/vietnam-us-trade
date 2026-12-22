# FDI projects in effect at year end and their registered capital (million dollars), by investor, from the National Statistics Office yearbooks.
# Run on its own when a new yearbook is released: Rscript R/projects.R
# Needs the pdftotext command. PDFs are large, so only the extracted table is kept.

UPLOADS <- "https://www.nso.gov.vn/wp-content/uploads/"
YEARBOOKS <- c(
  "2017" = "2019/10/Nien-giam-2017-pdf.pdf", "2018" = "2019/10/Nien-giam-2018-1.pdf",
  "2019" = "2020/09/Nien-giam-thong-ke-day-du-2019.pdf", "2020" = "2021/07/Sach-NGTK-2020Ban-quyen.pdf",
  "2021" = "2022/08/Sach-Nien-giam-TK-2021.pdf", "2022" = "2023/06/Sach-Nien-giam-TK-2022-final.pdf",
  "2023" = "2024/07/NG-TCTK-2023_Final.pdf", "2024" = "2026/01/NG-TONG-CUC-2024_OKIN_Final.pdf",
  "2025" = "2026/07/NG-TOAN-QUOC-2025-1.pdf"
)
INVESTORS <- c(Total = "- TOTAL", Korea = "Korea Rep", Singapore = "Xin-ga-po", Japan = "- Japan", Taiwan = "- Taiwan",
               `Hong Kong` = "Hong Kong SAR", China = "China, PR", US = "- United States ")

read_projects <- function(year, dir) {
  pdf <- file.path(dir, paste0(year, ".pdf")); txt <- sub("pdf$", "txt", pdf)
  if (!file.exists(pdf)) download.file(paste0(UPLOADS, YEARBOOKS[[year]]), pdf, mode = "wb", quiet = TRUE)
  if (system2("pdftotext", c("-layout", pdf, txt), stderr = FALSE) != 0) stop("pdftotext failed for ", year)
  lines <- readLines(txt, encoding = "UTF-8", warn = FALSE)
  # The table wanted is the inward one: its first country row is Korea, with a year-end date in the title.
  titles <- grep(paste0("Accumulation of projects having effect as of (31/12/|31st December )", year), lines)
  first <- vapply(titles, \(i) any(grepl("Korea Rep", lines[i + 0:16])), logical(1))
  if (!any(first)) stop("Investor table not found for ", year)
  table <- lines[titles[first][1] + 0:90]
  pattern <- "\\s(\\d+)\\s+([\\d.]+,\\d)\\s*$"
  rows <- vapply(INVESTORS, \(key) grep(paste0(key, ".*", pattern), table, value = TRUE, perl = TRUE)[1], character(1))
  part <- \(i) sub(paste0(".*", pattern), paste0("\\", i), rows, perl = TRUE)
  # Capital uses a decimal comma.
  capital <- as.numeric(sub(",", ".", gsub(".", "", part(2), fixed = TRUE), fixed = TRUE))
  data.frame(year = as.integer(year), investor = names(INVESTORS), projects = as.integer(part(1)), capital = capital, row.names = NULL)
}

dir <- Sys.getenv("YEARBOOK_DIR", tempdir())
options(timeout = 300)
out <- do.call(rbind, lapply(names(YEARBOOKS), read_projects, dir = dir))
if (anyNA(out)) stop("Some rows were not found")
write.csv(out, "data/external/fdi_projects.csv", row.names = FALSE, quote = FALSE)
