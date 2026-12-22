`chinese_firms.csv` holds published figures typed in from two studies. Firm-level trade data for Vietnam is not public.

- `fed`: Avalos, Hoang and Van Leemput, "Vietnam's Export Boom to the U.S.: The Role of Chinese Firms", FEDS Notes, 17 July 2026, accessible data page. FDI is announced greenfield projects in manufacturing and IT, from fDi Markets, and China includes Hong Kong.

`fdi_projects.csv` is written by `R/projects.R` from the National Statistics Office yearbooks for 2017 to 2025. It counts FDI projects still in effect at 31 December, by investor, with their total registered capital in million dollars. China is mainland China, and Hong Kong is listed separately.

`fdi_stock.csv` is written by `R/fdi_stock.R` from UNCTADstat, the database behind the World Investment Report: Vietnam's inward FDI stock from all investors, in million dollars. The report marks these as estimates. UNCTAD does not split them by investor.

`vietnam_trade.csv` is written by `R/yearbook_trade.R`: Vietnam's goods exports and imports by partner and by type of firm, 2015 to 2025, in million dollars. The EU leaves out the UK in all years, and 2025 is preliminary.

`tariff_exempt_codes.csv` is written by `R/tariffs.R` from the annex of the USTR notice on Vietnam (Federal Register, 3 December 2026). `Full` means exempt without conditions; the other values limit the exemption to aircraft parts, pharmaceuticals or part of the code. This is the proposed list. It was compared with the list in force since 24 July 2026 (annex II, part A of the final action): 856 full exemptions appear in both, and the exempt share of 2025 imports is 43.3% with either.

`tariff_timeline.csv` and `proposed_rates.csv` are typed in, as of 22 December 2026, from USTR notices, Vietnam Briefing and EY's summary. The proposed rates are maximums and are not in force. Check both files before updating the page: an agreement or a final decision will change them.

`announced_deals.csv` is typed in from the White House fact sheet of 14 December 2026. The last row is the difference between the itemised values and the announced total of nearly $20bn.
