`chinese_firms.csv` holds published figures typed in from two studies. Firm-level trade data for Vietnam is not public.

- `fed`: Avalos, Hoang and Van Leemput, "Vietnam's Export Boom to the U.S.: The Role of Chinese Firms", FEDS Notes, 17 July 2026, accessible data page. FDI is announced greenfield projects in manufacturing and IT, from fDi Markets, and China includes Hong Kong.

`fdi_projects.csv` is written by `R/projects.R` from the National Statistics Office yearbooks for 2017 to 2025. It counts FDI projects still in effect at 31 December, by investor, with their total registered capital in million dollars. China is mainland China, and Hong Kong is listed separately.

`vietnam_trade.csv` is written by `R/yearbook_trade.R`: Vietnam's goods exports and imports by partner and by type of firm, 2015 to 2025, in million dollars. In the 2025 yearbook, trade by type of firm is in tables 260 (exports) and 266 (imports). The EU leaves out the UK in all years, and 2025 is preliminary.

`trade_partners.csv` is written by `R/trade_partners.R`: Vietnam's goods exports and imports in 2025 (preliminary) for every partner the yearbook lists, in million dollars. "Not listed" is the total less the listed partners. A zero means the partner is listed for the other direction only.

`tariff_exempt_codes.csv` is written by `R/tariffs.R` from the annex of the USTR notice on Vietnam (Federal Register, 3 December 2026). `Full` means exempt without conditions; the other values limit the exemption to aircraft parts, pharmaceuticals or part of the code. This is the proposed list. It was compared with the list in force since 24 July 2026 (annex II, part A of the final action): 856 full exemptions appear in both, and the exempt share of 2025 imports is the same with either: 42.8% of all US imports from Vietnam, unclassified goods included.

`tariff_timeline.csv` and `proposed_rates.csv` are typed in, as of 22 December 2026, with the one day (9 April 2025) on which Vietnam's 46% rate applied, from USTR notices, Vietnam Briefing and EY's summary. The proposed rates are maximums and are not in force. Check both files before updating the page: an agreement or a final decision will change them.

`announced_deals.csv` is typed in from the White House fact sheet of 14 December 2026. The last row is the difference between the itemised values and the announced total of nearly $20bn.
