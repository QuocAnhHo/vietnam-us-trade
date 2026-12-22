# Vietnam's inward FDI stock from all investors, million dollars, from UNCTADstat, the database behind the World Investment Report.
# Run on its own when a new report is released: Rscript R/fdi_stock.R (needs the bsdtar command to open the .7z file).
URL <- "https://unctadstat-api.unctad.org/bulkdownload/US.FdiFlowsStock/US_FdiFlowsStock"

dir <- tempfile(); dir.create(dir); zip <- file.path(dir, "fdi.7z")
download.file(URL, zip, mode = "wb", quiet = TRUE)
if (system2("bsdtar", c("-xf", zip, "-C", dir)) != 0) stop("bsdtar failed")
d <- read.csv(file.path(dir, "US_FdiFlowsStock.csv"), check.names = FALSE)
d <- d[d[["Economy Label"]] == "Viet Nam" & d[["Flow Label"]] == "Stock" & d[["Direction Label"]] == "Inward" & d$Year >= 2017, ]
out <- data.frame(year = d$Year, stock = d[["Millions of US$ at current prices"]])
out <- out[order(out$year), ]
if (nrow(out) < 9 || anyNA(out)) stop("The series is incomplete")
write.csv(out, "data/external/fdi_stock.csv", row.names = FALSE, quote = FALSE)
