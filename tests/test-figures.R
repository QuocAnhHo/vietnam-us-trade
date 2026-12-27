root <- if (dir.exists("data")) "." else ".."
flows <- readr::read_csv(file.path(root, "data/derived/yearly_flows.csv"), show_col_types = FALSE)
shares <- readr::read_csv(file.path(root, "data/derived/us_import_shares_hs4.csv"), show_col_types = FALSE)

test_that("every year from 2010 to 2025 has all three flows", {
  expect_equal(flows$year, 2010:2025)
  expect_false(anyNA(flows))
})

test_that("US imports from Vietnam match the Census release once freight is allowed for", {
  # Census FT-900, customs basis, 2025: $193.8bn. Comtrade adds freight and insurance.
  ratio <- flows$vietnam_us[flows$year == 2025] / 193.8e9
  expect_gt(ratio, 1); expect_lt(ratio, 1.07)
})

test_that("product values add back to the country totals", {
  # Differences are HS 9999 (unspecified goods), which the shares leave out.
  t25 <- flows[flows$year == 2025, ]
  expect_gt(sum(shares$vietnam_2025) / t25$vietnam_us, 0.97)
  expect_gt(sum(shares$china_2025) / t25$china_us, 0.93)
  expect_lte(sum(shares$vietnam_2025), t25$vietnam_us)
})

test_that("shares are valid proportions", {
  s <- as.matrix(shares[c("cs17", "cs25", "vs17", "vs25")])
  expect_true(all(s >= 0 & s <= 1))
})

test_that("the yearly product series agrees with the 2017 and 2025 snapshots", {
  h <- readr::read_csv(file.path(root, "data/derived/product_history.csv"), show_col_types = FALSE)
  expect_equal(nrow(h), 25 * 16)
  j <- merge(h[h$year == 2025, ], shares, by = "code")
  expect_equal(nrow(j), 24)
  expect_equal(j$cs, j$cs25); expect_equal(j$vs, j$vs25)
  expect_true(all(h$cs + h$vs <= 1))
  all_goods <- h[h$code == "ALL", ]
  expect_equal(all_goods$c, flows$china_us / 1e9); expect_equal(all_goods$v, flows$vietnam_us / 1e9)
  expect_equal(j$c, j$china_2025 / 1e9)
})

test_that("published ownership shares add to 100%", {
  e <- readr::read_csv(file.path(root, "data/external/chinese_firms.csv"), show_col_types = FALSE)
  s <- e[e$measure %in% c("exports_us", "imports_cn"), ]
  totals <- tapply(s$value, paste(s$measure, s$period), sum)
  expect_true(all(abs(totals - 100) < 0.2))
})

test_that("sector growth adds back to total growth", {
  g <- readr::read_csv(file.path(root, "data/derived/electronics_growth.csv"), show_col_types = FALSE)
  t <- tapply(g$value, g$measure, sum)
  for (k in names(t)) expect_equal(t[[k]], diff(flows[[k]][flows$year %in% c(2017, 2025)]) / 1e9, tolerance = 1e-3)
})

test_that("FDI project counts are complete and fit within the total", {
  p <- readr::read_csv(file.path(root, "data/external/fdi_projects.csv"), show_col_types = FALSE)
  expect_equal(nrow(p), 9 * 8)
  expect_true(all(p$projects > 0))
  parts <- tapply(p$projects[p$investor != "Total"], p$year[p$investor != "Total"], sum)
  total <- p$projects[p$investor == "Total"]
  expect_true(all(parts / total > .7 & parts / total < .8))
  # The office's online table for the end of 2025 gives the same counts.
  last <- p[p$year == 2025, ]
  expect_equal(last$projects[match(c("Total", "Korea", "China", "US"), last$investor)], c(45416, 10379, 6318, 1515))
})

test_that("Census trade figures match the published 2025 deficit and the 2026 ranking", {
  u <- readr::read_csv(file.path(root, "data/derived/us_vietnam_yearly.csv"), show_col_types = FALSE)
  expect_equal(u$year, 1994:2025)
  expect_equal(with(u[u$year == 2025, ], imports - exports), 178276, tolerance = 1e-3)
  l <- readr::read_csv(file.path(root, "data/derived/us_deficits_latest.csv"), show_col_types = FALSE)
  expect_equal(l$country[1:3], c("Vietnam", "Mexico", "Taiwan"))
  m <- readr::read_csv(file.path(root, "data/derived/us_monthly.csv"), show_col_types = FALSE)
  m <- m[m$country == "Vietnam" & m$year == 2026, ]
  expect_equal(sum(m$imports), l$imports[1], tolerance = 1e-3)
})

test_that("product and tariff splits add back to US imports from Vietnam", {
  t <- readr::read_csv(file.path(root, "data/derived/product_tree.csv"), show_col_types = FALSE)
  k <- readr::read_csv(file.path(root, "data/derived/tariff_cover.csv"), show_col_types = FALSE)
  total <- flows$vietnam_us[flows$year == 2025] / 1e9
  expect_equal(sum(t$y2025), total, tolerance = 1e-6); expect_equal(sum(t$y2017), flows$vietnam_us[flows$year == 2017] / 1e9, tolerance = 1e-6)
  expect_equal(sum(k$value), total, tolerance = 0.01)
})

test_that("Vietnam's yearbook series is complete and partners fit within firm totals", {
  y <- readr::read_csv(file.path(root, "data/external/vietnam_trade.csv"), show_col_types = FALSE)
  expect_equal(nrow(y), 11 * 2 * 11); expect_true(all(y$value > 0))
  firm <- y$group %in% c("Domestic", "Foreign-invested"); key <- paste(y$year, y$flow)
  part <- tapply(y$value[!firm], key[!firm], sum) / tapply(y$value[firm], key[firm], sum)
  expect_true(all(part > .6 & part < 1))
})

test_that("supply chain data adds back to total trade", {
  s <- readr::read_csv(file.path(root, "data/derived/stages.csv"), show_col_types = FALSE)
  part <- tapply(s$share, paste(s$flow, s$year), sum)
  expect_equal(length(part), 32); expect_true(all(part > .9 & part <= 1.0001))
  w <- readr::read_csv(file.path(root, "data/derived/two_way_hs6.csv"), show_col_types = FALSE)
  w <- w[w$year == 2025, ]; f <- flows[flows$year == 2025, ]
  expect_equal(sum(w$input), f$china_vietnam / 1e9, tolerance = .03)
  expect_equal(sum(w$output), f$vietnam_us / 1e9, tolerance = .03)
  n <- readr::read_csv(file.path(root, "data/derived/chain_nodes.csv"), show_col_types = FALSE)
  k <- tapply(n$y2025, paste(n$industry, n$side, n$level), sum)
  expect_equal(unname(k[grepl("group", names(k))]), unname(k[grepl("hs6", names(k))]))
})

test_that("codes created in HS 2022 are missing in 2017, not zero", {
  n <- readr::read_csv(file.path(root, "data/derived/chain_nodes.csv"), col_types = readr::cols(code = "c"))
  expect_true(all(is.na(n$y2017[n$code %in% c("851713", "851779", "852491")])))
  expect_false(anyNA(n$y2017[n$level == "group"])); expect_false(anyNA(n$y2025))
})

test_that("registered FDI capital is complete and grows every year", {
  p <- readr::read_csv(file.path(root, "data/external/fdi_projects.csv"), show_col_types = FALSE)
  expect_true(all(p$capital > 0))
  total <- p[p$investor == "Total", ]
  expect_true(all(diff(total$capital) > 0))
  expect_equal(total$capital[total$year == 2025], 529625.2)
})

test_that("trade partners add up and match the partner time series", {
  p <- readr::read_csv(file.path(root, "data/external/trade_partners.csv"), show_col_types = FALSE)
  expect_equal(sum(p$exports), 474997.8, tolerance = 1e-6); expect_equal(sum(p$imports), 454926.4, tolerance = 1e-6)
  expect_true(all(p$exports >= 0 & p$imports >= 0)); expect_false(anyDuplicated(p$partner) > 0)
  v <- readr::read_csv(file.path(root, "data/external/vietnam_trade.csv"), show_col_types = FALSE)
  for (who in c("US", "China", "Korea", "Japan", "Taiwan")) for (f in c("exports", "imports"))
    expect_equal(p[[f]][p$partner == who], v$value[v$year == 2025 & v$flow == f & v$group == who])
})

test_that("both sides' reports of each flow are complete and never far apart", {
  q <- readr::read_csv(file.path(root, "data/derived/reported_by.csv"), show_col_types = FALSE)
  expect_equal(nrow(q), 11 * (4 + 2 + 4 + 2)); expect_false(anyNA(q$value))
  one <- function(f, s, y) q$value[q$flow == f & q$source == s & q$year == y]
  expect_equal(one("vietnam_us", "vietnam", 2025), 153.1346); expect_equal(one("vietnam_us", "census", 2025), 193.8793, tolerance = 1e-4)
  w <- tidyr::pivot_wider(q, names_from = source, values_from = value)
  gap <- ifelse(w$flow == "china_us", w$us / w$china, w$partner / w$vietnam)
  expect_true(all(gap > .6 & gap < 2))
})
