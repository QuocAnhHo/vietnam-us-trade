# Vietnam's goods trade by partner and by type of firm, 2015 to 2025, from the statistics office yearbooks.
# Run on its own when a new yearbook is released: Rscript R/yearbook_trade.R
# Uses the PDFs that R/projects.R downloads. Set YEARBOOK_DIR to keep and reuse them.

UPLOADS <- "https://www.nso.gov.vn/wp-content/uploads/"
# Each yearbook shows five years. Later books come last, so that revised figures replace earlier ones.
BOOKS <- list(
  list(year = "2018", file = "2019/10/Nien-giam-2018-1.pdf", cols = c(2010, 2015, 2016, 2017, 2018)),
  list(year = "2019", file = "2020/09/Nien-giam-thong-ke-day-du-2019.pdf", cols = 2015:2019),
  list(year = "2021", file = "2022/08/Sach-Nien-giam-TK-2021.pdf", cols = c(2015, 2018:2021)),
  list(year = "2023", file = "2024/07/NG-TCTK-2023_Final.pdf", cols = 2019:2023),
  list(year = "2025", file = "2026/07/NG-TOAN-QUOC-2025-1.pdf", cols = c(2020, 2022:2025))
)
ROWS <- c(US = "Hoa K\\S+ - United States", China = "- China, PR", EU = "^\\s+EU ", UK = "- United Kingdom", ASEAN = "^\\s+ASEAN ",
          Korea = "- Korea, Rep\\.\\s", Japan = "- Japan", Taiwan = "- Taiwan", `Hong Kong` = "Hong Kong,? SAR",
          Domestic = "- Domestic economic sector", `Foreign-invested` = "Foreign direct invested sector")

read_book <- function(book, dir) {
  pdf <- file.path(dir, paste0(book$year, ".pdf")); txt <- sub("pdf$", "txt", pdf)
  if (!file.exists(pdf)) download.file(paste0(UPLOADS, book$file), pdf, mode = "wb", quiet = TRUE)
  if (system2("pdftotext", c("-layout", pdf, txt), stderr = FALSE) != 0) stop("pdftotext failed for ", book$year)
  lines <- readLines(txt, encoding = "UTF-8", warn = FALSE)
  figures <- function(rows) lapply(regmatches(rows, gregexpr("\\d+,\\d(?=\\s|$)", rows, perl = TRUE)), \(x) as.numeric(sub(",", ".", tail(x, 5))))
  five <- "(\\s+\\d+,\\d){5}\\s*$"
  # The partner tables start just above their ASEAN rows. Exports are printed before imports.
  asean <- grep(paste0(ROWS[["ASEAN"]], ".*?", five), lines, perl = TRUE)
  asean <- asean[vapply(figures(lines[asean]), max, 1) > 10000]
  if (length(asean) != 2) stop(book$year, ": partner tables not found")
  one <- function(key) {
    sector <- key %in% c("Domestic", "Foreign-invested")
    val <- lapply(asean, \(i) {
      part <- if (sector) lines[i - 140:1] else lines[i + 0:330]
      v <- figures(grep(paste0(ROWS[[key]], ".*?", five), part, value = TRUE, perl = TRUE))
      v <- Filter(\(x) max(x) > 500, v)
      # A row broken over two lines is skipped here, because a neighbouring book has the same years.
      if (length(v)) v[[1]] else rep(NA_real_, 5)
    })
    data.frame(year = rep(book$cols, 2), flow = rep(c("exports", "imports"), each = 5), group = key, value = unlist(val))
  }
  do.call(rbind, lapply(names(ROWS), one))
}

dir <- Sys.getenv("YEARBOOK_DIR", tempdir())
options(timeout = 300)
d <- do.call(rbind, lapply(BOOKS, read_book, dir = dir))
d <- d[!is.na(d$value), ]
d <- d[!duplicated(d[c("year", "flow", "group")], fromLast = TRUE) & d$year >= 2015, ]
if (nrow(d) != 11 * 2 * length(ROWS)) stop("Some years are missing")
# The office moved the UK out of its EU total from 2020, so take it out of the earlier years too.
uk <- d[d$group == "UK", ]
old <- d$group == "EU" & d$year < 2020
d$value[old] <- d$value[old] - uk$value[match(paste(d$year, d$flow)[old], paste(uk$year, uk$flow))]
d <- d[order(d$flow, d$group, d$year), ]
write.csv(d, "data/external/vietnam_trade.csv", row.names = FALSE, quote = FALSE)
