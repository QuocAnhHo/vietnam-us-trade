# Extract the products exempt from the proposed 35% duty on Vietnam, from the annex of the USTR notice.
# Run on its own when a new notice is published: Rscript R/tariffs.R (needs the pdftotext command).
NOTICE <- "https://ustr.gov/sites/default/files/files/Press/Releases/2026/Vietnam%20FRN%20Final%20Signed.pdf"

pdf <- Sys.getenv("NOTICE_PDF", tempfile(fileext = ".pdf")); txt <- tempfile(fileext = ".txt")
if (!file.exists(pdf)) download.file(NOTICE, pdf, mode = "wb", quiet = TRUE)
if (system2("pdftotext", c("-layout", pdf, txt)) != 0) stop("pdftotext failed")
lines <- readLines(txt, encoding = "UTF-8", warn = FALSE)
lines <- lines[min(grep("^\\s+Goods of Vietnam\\s*$", lines)):length(lines)]
row <- grep("^\\s*\\d{4}\\.\\d{2}\\.\\d{2}(\\s|$)", lines, value = TRUE, perl = TRUE)
scope <- ifelse(grepl("\\s(Aircraft|Pharma|Ex)\\s*$", row), sub(".*\\s(Aircraft|Pharma|Ex)\\s*$", "\\1", row), "Full")
out <- unique(data.frame(code = sub("^\\s*(\\d{4}\\.\\d{2}\\.\\d{2}).*", "\\1", row, perl = TRUE), scope = scope))
if (nrow(out) < 2000 || anyDuplicated(out$code)) stop("The annex was not read correctly")
write.csv(out, "data/external/tariff_exempt_codes.csv", row.names = FALSE, quote = FALSE)
