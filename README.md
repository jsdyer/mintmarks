# Mint Marks

[Open Mint Marks](https://coolcode.ca/mintmarks/) · By Jeffrey Dyer

<!-- coolcode:guide -->
Compare the 1991 quarter with 1990 and 1992, the first loonie in 1987 or the first toonie in 1996. The selected Mint circulation totals are independent of the live search quota. Type any year in the separate Numista search. Switch to other denominations in the same year, guess the smallest run or enter your own search for a live Numista catalogue match. Mintage alone cannot value a coin.
<!-- /coolcode:guide -->

## Expand or customize

Add selected, independently checked circulation counts to web/coins.mjs with the denomination and original Mint link. Keep missing years absent and explicit zeroes intact. Review the date and cite the source. Avoid wholesale copying. The shared coolcode-visitor-api Worker handles individual Numista searches. Set NUMISTA_API_KEY there as an encrypted secret. Keep results transient, visibly credited with an N# and excluded from exports, analytics and caches. No Numista catalogue data is bundled. The personal catalogue link carries only our independent year and denomination. To change quotas or serving behaviour review the current agreement and the Worker implementation before deployment.

## Check and publish

Run `python3 -m unittest discover -s tests`, `node --test tests/*.test.mjs` and `python3 scripts/build.py`. Install the browser requirements and Playwright Chromium, then run `python3 tests/browser_smoke.py`. Push reviewed changes to main. GitHub Actions tests and publishes dist to Pages. No scheduled data import is needed. The shared CoolCode counter records page visits. Keep private inputs out of issue reports.
